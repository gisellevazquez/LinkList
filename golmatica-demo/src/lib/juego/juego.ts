// Estado y reglas del juego en el navegador. Los problemas se generan y se corrigen acá (al instante);
// el servidor guarda todo en la base y lleva la cuenta de lo que vale para la tabla (XP, corazones, racha,
// progreso). Cada jugada se manda a /api/jugada, en orden, y la respuesta del servidor manda.
import { R, TEMPLATES, TOPICS, buildMix, gcd, fracVal, type Problema, type TemaId } from "@/lib/motor/gen";
import { sonar } from "@/lib/sonidos";
import { demoEstado, demoJugada } from "@/lib/demo-servidor";
import { LESSONS_PER_TOPIC, LESSON_SIZE, MAX_HEARTS, xpDeFecha, type EstadoJugador } from "./reglas";

export { LESSONS_PER_TOPIC, LESSON_SIZE, MAX_HEARTS };

export interface ProblemaEnJuego extends Problema {
  retry?: boolean;
  lo?: number[];
  ro?: number[];
  shuffled?: number[];
}

export interface Item {
  answered: { ok: boolean; note: string } | null;
  picked: number | boolean | null;
  typed: { num: string; den: string };
  order: number[];
  match: { l: number | null; r: number | null; done: number[]; bad: { l: number; r: number } | null; mistakes: number };
}

export interface Leccion extends Item {
  queue: ProblemaEnJuego[];
  pos: number;
  correct: number;
  wrong: number;
  combo: number;
  requeued: Set<string>;
  topic: TemaId | null;
  practice?: boolean;
  xp?: number;
  /** qué ruta la creó: id del tema, "mixto" o "revancha" */
  ruta: string;
}

export interface Resultado {
  topic: TemaId | null;
  practice: boolean;
  fecha?: number;
  ascenso?: boolean;
  next?: (typeof TOPICS)[number];
}

export type Pantalla = "jugando" | "resultado" | "enlab";

export const topicOf = (id: string | null | undefined) => TOPICS.find((t) => t.id === id);

const freshItem = (): Item => ({
  answered: null,
  picked: null,
  typed: { num: "", den: "" },
  order: [],
  match: { l: null, r: null, done: [], bad: null, mistakes: 0 },
});

function prepare(p: ProblemaEnJuego): ProblemaEnJuego {
  // Mezclas que dependen de cada partida.
  if (p.format === "match" && p.pairs) {
    p.lo = R.shuffle(p.pairs.map((_, i) => i));
    p.ro = R.shuffle(p.pairs.map((_, i) => i));
  }
  if (p.format === "order" && p.steps) {
    let o: number[];
    do o = R.shuffle(p.steps.map((_, i) => i));
    while (o.every((v, i) => v === i));
    p.shuffled = o;
  }
  return p;
}

const parseNum = (v: string) => Number(String(v).trim().replace(/\$/g, "").replace(/\./g, "").replace(",", "."));

export function canCheck(p: ProblemaEnJuego, L: Item): boolean {
  switch (p.format) {
    case "choice": case "tf": case "error": case "line": return L.picked !== null;
    case "input": return L.typed.num.trim() !== "";
    case "order": return L.order.length === (p.steps?.length ?? 0);
    case "match": return L.match.done.length === (p.pairs?.length ?? 0);
  }
}

type Oyente = () => void;

/** Store mutable + suscripción (para useSyncExternalStore). Sigue la lógica del prototipo v2. */
export class Juego {
  xp = 0;
  xpSemana = 0;
  hearts = MAX_HEARTS;
  proximoCorazon: string | null = null;
  racha = 0;
  jugoHoy = false;
  apodo = "";
  /** id de AVATARES (src/lib/arte.ts) */
  avatar = "messi";
  esDemo = false;
  /** si falló la conexión con el servidor (se muestra un aviso) */
  sinConexion = false;
  progress: Partial<Record<TemaId, number>> = {};
  seen = new Set<string>();
  mistakes: ProblemaEnJuego[] = [];
  lesson: Leccion | null = null;
  result: Resultado | null = null;
  pantalla: Pantalla = "jugando";
  hojaAbierta = false;
  listo = false;
  version = 0;

  private oyentes = new Set<Oyente>();
  suscribir = (fn: Oyente) => { this.oyentes.add(fn); return () => this.oyentes.delete(fn); };
  leerVersion = () => this.version;
  avisar() { this.version++; this.oyentes.forEach((f) => f()); }

  // ---------- Servidor ----------
  /** Aplica lo que manda el servidor (manda él: corazones, XP, racha, progreso). */
  private aplicar(e: EstadoJugador, todo = false) {
    this.xp = e.xp; this.xpSemana = e.xpSemana;
    this.hearts = e.corazones; this.proximoCorazon = e.proximoCorazon;
    this.racha = e.racha; this.jugoHoy = e.jugoHoy;
    this.apodo = e.apodo; this.avatar = e.avatar; this.esDemo = e.esDemo;
    this.progress = e.progreso as Partial<Record<TemaId, number>>;
    if (todo) { // vistos y pendientes los maneja el navegador mientras juega: solo se toman al cargar
      this.seen = new Set(e.vistos);
      this.mistakes = e.pendientes as ProblemaEnJuego[];
    }
  }

  /** Sin sesión: a /ingresar, salvo en las páginas que se ven sin cuenta (si no, se recargaría sin fin). */
  private sinSesion() {
    if (typeof window === "undefined") return;
    if (/^\/(ingresar|registro|arte|como-se-generan)(\/|$)/.test(window.location.pathname)) return;
    window.location.href = "/ingresar";
  }

  async cargar() {
    if (this.listo || this.cargando) return;
    this.cargando = true;
    try {
      this.aplicar(demoEstado(), true); // DEMO: el "servidor" vive en el navegador
      this.listo = true;
      this.sinConexion = false;
    } catch {
      this.sinConexion = true;
    } finally {
      this.cargando = false;
      this.avisar();
    }
  }
  private cargando = false;

  /** Cola de jugadas: se mandan de a una y en orden. */
  private cola: Promise<unknown> = Promise.resolve();
  private pedidos = 0;
  /** Promesa de la última jugada (las pruebas la esperan). */
  enviando: Promise<unknown> = Promise.resolve();
  private enviar(jugada: Record<string, unknown>, conProblemas = false) {
    const numero = ++this.pedidos;
    const cuerpo = conProblemas ? { ...jugada, vistos: [...this.seen].slice(-800), pendientes: this.mistakes.slice(-40) } : jugada;
    this.cola = this.cola.then(async () => {
      try {
        const e = demoJugada(cuerpo as Parameters<typeof demoJugada>[0]) as EstadoJugador & { xpGanado: number }; // DEMO
        if (jugada.tipo === "fin" && this.lesson && this.result) this.lesson.xp = e.xpGanado;
        // Si atrás viene otra jugada, esta respuesta ya es vieja (el navegador ya descontó/sumó lo nuevo).
        if (numero === this.pedidos) this.aplicar(e);
        this.sinConexion = false;
      } catch {
        this.sinConexion = true;
      }
      this.avisar();
    });
    this.enviando = this.cola;
  }

  /** Se cerró la sesión (o se está por entrar con otra cuenta): todo vuelve a cero. */
  olvidar() {
    if (!this.listo && !this.apodo) return;
    Object.assign(this, {
      listo: false, xp: 0, xpSemana: 0, hearts: MAX_HEARTS, proximoCorazon: null, racha: 0, jugoHoy: false,
      apodo: "", avatar: "messi", esDemo: false, progress: {}, seen: new Set(), mistakes: [], lesson: null, result: null,
      pantalla: "jugando", hojaAbierta: false,
    });
    this.avisar();
  }

  elegirAvatar(id: string) { this.avatar = id; this.avisar(); this.enviar({ tipo: "avatar", avatar: id }); }

  // ---------- Camino ----------
  temaActual() { return TOPICS.find((t) => (this.progress[t.id] ?? 0) < LESSONS_PER_TOPIC); }
  fechasGanadas() { return TOPICS.reduce((a, t) => a + Math.min(this.progress[t.id] ?? 0, LESSONS_PER_TOPIC), 0); }

  // ---------- Lección ----------
  private nuevaLeccion(queue: ProblemaEnJuego[], extra: Partial<Leccion> & { ruta: string }): Leccion {
    return { queue: queue.map(prepare), pos: 0, correct: 0, wrong: 0, combo: 0, requeued: new Set(), topic: null, ...extra, ...freshItem() };
  }

  private armarLeccion(topicId: TemaId | null, ruta: string): Leccion {
    const tpls = topicId ? TEMPLATES.filter((t) => t.topic === topicId) : TEMPLATES;
    const pending = this.mistakes.filter((m) => !topicId || m.topic === topicId).slice(0, 2).map((m) => ({ ...m, retry: true }));
    const mix: ProblemaEnJuego[] = buildMix(tpls, LESSON_SIZE - pending.length, this.seen);
    mix.forEach((p) => this.seen.add(p.id));
    // Las revanchas pendientes van al final; si el último problema tiene su mismo formato, se intercambia.
    if (pending.length && mix.length > 1 && mix[mix.length - 1].format === pending[0].format) {
      const j = mix.findIndex((q, k) => k < mix.length - 1 && q.format !== pending[0].format && (k === 0 || mix[k - 1].format !== mix[mix.length - 1].format));
      if (j >= 0) [mix[j], mix[mix.length - 1]] = [mix[mix.length - 1], mix[j]];
    }
    return this.nuevaLeccion([...mix, ...pending], { topic: topicId, ruta });
  }

  /** ruta: id de tema, "mixto" o "revancha" */
  empezar(ruta: string) {
    const practice = ruta === "revancha";
    this.result = null;
    this.hojaAbierta = false;
    if (!practice && this.hearts <= 0) {
      this.lesson = null;
      this.pantalla = "enlab";
      sonar("enLaB");
      return this.avisar();
    }
    if (practice) {
      const items = this.mistakes.length
        ? this.mistakes.slice(0, LESSON_SIZE).map((m) => ({ ...m, retry: true }))
        : buildMix(TEMPLATES, LESSON_SIZE, this.seen);
      this.lesson = this.nuevaLeccion(items, { topic: null, practice: true, ruta });
    } else {
      const tema = topicOf(ruta)?.id ?? null;
      this.lesson = this.armarLeccion(tema, ruta);
    }
    this.pantalla = "jugando";
    sonar("pitazoInicio");
    this.enviar({ tipo: "empezar", ruta }, true);
    this.avisar();
  }

  actual() { return this.lesson ? this.lesson.queue[this.lesson.pos] : null; }

  elegir(v: number | boolean) {
    const L = this.lesson;
    if (!L || L.answered) return;
    L.picked = v;
    sonar("tocar");
    this.avisar();
  }
  escribir(campo: "num" | "den", v: string) {
    const L = this.lesson;
    if (!L || L.answered) return;
    L.typed[campo] = v;
    this.avisar();
  }
  ubicar(i: number) {
    const L = this.lesson;
    if (!L || L.answered) return;
    L.order.push(i);
    sonar("tocar");
    this.avisar();
  }
  sacar(slot: number) {
    const L = this.lesson;
    if (!L || L.answered) return;
    L.order.splice(slot, 1);
    this.avisar();
  }
  unir(side: "l" | "r", i: number) {
    const L = this.lesson;
    if (!L || L.answered) return;
    const m = L.match;
    if (m.bad) return;
    m[side] = i;
    if (m.l !== null && m.r !== null) {
      if (m.l === m.r) { m.done.push(m.l); m.l = m.r = null; sonar("acierto"); }
      else {
        sonar("error");
        m.mistakes++;
        m.bad = { l: m.l, r: m.r };
        setTimeout(() => { m.bad = null; m.l = m.r = null; this.avisar(); }, 450);
      }
    }
    this.avisar();
  }

  patear() {
    const L = this.lesson, p = this.actual();
    if (!L || !p || L.answered || !canCheck(p, L)) return;
    let ok = false, note = "";
    switch (p.format) {
      case "choice": ok = String(p.options![L.picked as number]) === String(p.answer); break;
      case "tf": ok = L.picked === p.answer; break;
      case "error": ok = L.picked === p.wrongIndex; break;
      case "line": ok = L.picked === p.answer; break;
      case "order": ok = L.order.every((v, i) => v === i); break;
      case "match":
        ok = L.match.mistakes === 0;
        if (!ok) note = `Uniste todo, pero con ${L.match.mistakes} ${L.match.mistakes === 1 ? "error" : "errores"} en el camino.`;
        break;
      case "input":
        if (p.kind === "frac") {
          const n = parseNum(L.typed.num), d = L.typed.den.trim() === "" ? 1 : parseNum(L.typed.den);
          if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return;
          const [an, ad] = String(p.answer).split("/").map(Number);
          ok = Math.abs(n / d - an / (ad || 1)) < 1e-9;
          if (ok && gcd(n, d) !== 1) note = `Está bien, pero simplificala: ${p.answer}.`;
          if (!ok && p.wrongHint && Math.abs(n / d - fracVal(p.wrongHint)) < 1e-9) note = "Resolviste de izquierda a derecha. Primero separá en términos.";
        } else {
          const v = parseNum(L.typed.num);
          if (!Number.isFinite(v)) return;
          ok = v === Number(p.inputAnswer ?? p.answer);
        }
    }
    L.answered = { ok, note };
    if (ok) {
      L.correct++;
      L.combo++;
      this.mistakes = this.mistakes.filter((m) => m.id !== p.id);
    } else {
      L.wrong++;
      L.combo = 0;
      if (!L.practice) this.hearts = Math.max(0, this.hearts - 1);
      if (!this.mistakes.some((m) => m.id === p.id)) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { retry, lo, ro, shuffled, ...clean } = p;
        this.mistakes.push(clean);
      }
      if (!L.requeued.has(p.id) && !p.retry) { L.requeued.add(p.id); L.queue.push(prepare({ ...p, retry: true })); }
    }
    if (p.format !== "match" || !ok) sonar(ok ? "acierto" : "error"); // en "unir" ya sonó cada par
    if (!ok && !L.practice && this.hearts === 1) setTimeout(() => sonar("ultimoCorazon"), 450);
    this.enviar({ tipo: "respuesta", ok }, true);
    this.avisar();
  }

  seguir() {
    const L = this.lesson;
    if (!L) return;
    if (!L.practice && this.hearts <= 0) { this.pantalla = "enlab"; this.hojaAbierta = false; sonar("enLaB"); return this.avisar(); }
    if (L.pos + 1 >= L.queue.length) {
      // Se muestra al toque lo mismo que calcula el servidor; cuando él contesta, manda su número.
      L.xp = xpDeFecha(!!L.practice, L.wrong);
      this.xp += L.xp;
      this.xpSemana += L.xp;
      const r: Resultado = { topic: L.topic, practice: !!L.practice };
      if (L.practice) this.hearts = Math.min(MAX_HEARTS, this.hearts + 1);
      else if (L.topic) {
        const before = this.progress[L.topic] ?? 0;
        this.progress[L.topic] = before + 1;
        r.fecha = Math.min(before + 1, 3);
        if (before + 1 === LESSONS_PER_TOPIC) { r.ascenso = true; r.next = TOPICS[TOPICS.findIndex((t) => t.id === L.topic) + 1]; }
      }
      this.result = r;
      sonar(r.ascenso ? "ascenso" : "finDeFecha");
      this.pantalla = "resultado";
      this.hojaAbierta = false;
      this.enviar({ tipo: "fin", ruta: L.ruta }, true);
      return this.avisar();
    }
    L.pos++;
    Object.assign(L, freshItem());
    this.avisar();
  }

  salir() { this.lesson = null; this.result = null; this.hojaAbierta = false; this.avisar(); }
  alternarHoja(abrir?: boolean) { this.hojaAbierta = abrir ?? !this.hojaAbierta; this.avisar(); }

  /** Solo en la compu (el servidor lo rechaza en producción). */
  reiniciar() {
    this.xp = 0; this.xpSemana = 0; this.hearts = MAX_HEARTS; this.progress = {}; this.seen = new Set(); this.mistakes = [];
    this.lesson = null; this.result = null;
    this.enviar({ tipo: "reiniciar" });
    this.avisar();
  }
}
