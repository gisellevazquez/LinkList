// Efectos estilo "sakuga" (animé) con la librería Sakuga VFX (MIT, github.com/finktheartist/sakuga-vfx).
// Los archivos de la librería están sin tocar en public/vendor/sakuga/ (núcleo + botón, campo, casilla, aviso y barra).
// Acá: el cargador, los colores de Golmática, las palabras en castellano (la librería trae onomatopeyas japonesas:
// cambiamos su función sfx antes de que carguen los componentes, que la toman del núcleo), el rebote de los botones
// que no son de la librería, el toque de vibración de los botones principales y las reacciones al acertar y al errar.
// Si la librería no cargó, o el equipo tiene "reducir movimiento", no se dibuja nada: el juego sigue igual.

type Punto = { x: number; y: number; w: number; h: number };
type Dibujo = (k: number, t: number, dt: number) => void;
type Efecto = { dead?: boolean };
type OpcionesSfx = { size?: number; rot?: number; life?: number; dots?: boolean };
interface Sakuga {
  P: Record<string, unknown>;
  calm: boolean;
  g: CanvasRenderingContext2D;
  Spring: new (x: number, k: number, d: number) => { x: number; v: number; to: number; step(dt: number): number };
  persist(draw: Dibujo): Efecto;
  later(ms: number, f: () => void): void;
  at(el: Element, fx?: number, fy?: number): Punto;
  burst(x: number, y: number, o?: object): void;
  ticks(x: number, y: number, o?: object): void;
  kira(x: number, y: number, o?: object): void;
  lines(x: number, y: number, o?: object): void;
  puff(x: number, y: number, o?: object): void;
  wob(x: number, y: number, o?: object): void;
  sfx(name: string, x: number, y: number, o?: OpcionesSfx): void;
}

import { vibrar } from "./sonidos";
import { BASE } from "./arte";

const fx = (): Sakuga | null => {
  if (typeof window === "undefined") return null;
  return (window as unknown as { SakugaFX?: Sakuga }).SakugaFX ?? null;
};

/** Las seis onomatopeyas de la librería, en castellano. */
const PALABRAS: Record<string, string> = { don: "¡PUM!", kachi: "¡CLIC!", shu: "¡FIUM!", pon: "¡PLOP!", zuza: "¡ZAS!", gogo: "¡VAMOS!" };

const cargado = new Map<string, Promise<void>>();
function script(src: string) {
  let p = cargado.get(src);
  if (!p) {
    p = new Promise<void>((ok, mal) => {
      const s = Object.assign(document.createElement("script"), { src, async: false });
      s.onload = () => ok();
      s.onerror = () => mal(new Error(`No cargó ${src}`));
      document.head.append(s);
    });
    cargado.set(src, p);
  }
  return p;
}

/** Carga el núcleo (una vez), le pone los colores y las palabras, y después los componentes pedidos. */
export async function cargarSakuga(componentes: string[]) {
  if (typeof window === "undefined") return;
  await script(`${BASE}/vendor/sakuga/core.js`);
  const s = fx();
  if (s && !s.P.golmatica) {
    Object.assign(s.P, { golmatica: true, fill: "#f6fff6", shade: "#6cc4f0", line: "#0b2414", accent: "#ffc531", ink: "#0b2414" });
    // el tamaño de la librería es el ancho de la palabra; acá se pasa a tamaño de letra (Press Start 2P es cuadrada)
    s.sfx = (name, x, y, { size = 64, rot = -0.12, life = 0.95, dots = false } = {}) => {
      const txt = PALABRAS[name] ?? name;
      palabra(s, txt, x, y, { size: Math.max(14, Math.min(30, (size * 0.62) / txt.length)), rot, life, col: dots ? "#f6fff6" : "#ffc531" });
    };
  }
  await Promise.all(componentes.map((c) => script(`${BASE}/vendor/sakuga/${c}.js`)));
}

/** Muestra el aviso de abajo (sakuga-toast) con un mensaje corto. */
export function avisar(texto: string) {
  const t = document.getElementById("aviso-sk") as (HTMLElement & { show?: (m: string) => void }) | null;
  t?.show?.(texto);
}

/** Una palabra en castellano con la letra pixel de la app: tiza amarilla, sombra celeste y borde oscuro.
 *  Cae un poco más grande, se acomoda con un resorte y se va achicando (nunca se desvanece). */
function palabra(s: Sakuga, txt: string, x: number, y: number, { size = 26, rot = -0.12, life = 0.95, col = "#ffc531" } = {}) {
  const r = new s.Spring(0.2, 520, 17);
  r.to = 1;
  let antes = 0;
  const e = s.persist((_, t) => {
    const k = t / life;
    if (k >= 1) { e.dead = true; return; }
    const sc = r.step(t - antes) * (k > 0.82 ? 1 - ((k - 0.82) / 0.18) ** 3 : 1);
    antes = t;
    if (sc <= 0.01) return;
    const g = s.g;
    g.translate(x, y);
    g.rotate(rot + Math.sin(t * 6) * 0.03);
    g.scale(sc, sc);
    g.font = `${size}px "Press Start 2P", monospace`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.lineWidth = size * 0.42;
    g.strokeStyle = "#0b2414";
    g.strokeText(txt, 0, 0);
    g.fillStyle = "#3f9fd0";
    g.fillText(txt, size * 0.08, size * 0.1);
    g.fillStyle = col;
    g.fillText(txt, 0, 0);
  });
}

/** Borde de arriba del cuadro del mensaje: las palabras van ahí, en el hueco de arriba, para no tapar el texto. */
const borde = (s: Sakuga, sprite: Element) => s.at(sprite.closest(".fb") ?? sprite, 0, 0);

/** Al acertar: estrella de impacto en el pie del jugador, destellos y la palabra arriba del mensaje. */
export function festejo(sprite: Element | null, txt: string) {
  const s = fx();
  if (!s || s.calm || !sprite) return;
  const c = s.at(sprite, 0.5, 0.8);
  s.burst(c.x, c.y, { r: 34 });
  s.ticks(c.x, c.y, { n: 7, r: 36, len: 14, fan: 0.55, dir: -Math.PI / 2, life: 0.5 });
  s.later(110, () => s.kira(c.x + 34, c.y - 46, { r: 10 }));
  const b = borde(s, sprite);
  palabra(s, txt, b.x + 44 + txt.length * 9, b.y - 24);
}

/** Al errar: algo chico, una nubecita y marcas de mareo junto al hincha. */
export function lamento(sprite: Element | null) {
  const s = fx();
  if (!s || s.calm || !sprite) return;
  const c = s.at(sprite, 0.5, 0.3);
  s.puff(c.x, c.y - 10, { n: 4, size: 9, vy: -24, life: 0.7 });
  s.wob(c.x + 30, c.y, { r: 12 });
  const b = borde(s, sprite);
  palabra(s, "¡UFA!", b.x + 62, b.y - 18, { size: 18, col: "#ff8a93", rot: 0.08, life: 0.8 });
}

const TOCABLES = ".btn, .opt, .chip, .tick";

/** Rebote al tocar: el botón se aplasta mientras lo apretás (y se ensancha, conservando el volumen)
 *  y al soltarlo se pasa un poquito y vuelve. Un solo listener para toda la página. */
export function instalarRebote(): () => void {
  const vivos = new Map<HTMLElement, { s: InstanceType<Sakuga["Spring"]>; e: Efecto | null }>();
  const mover = (el: HTMLElement, to: number) => {
    const s = fx();
    if (!s || s.calm) return;
    let m = vivos.get(el);
    if (!m) { m = { s: new s.Spring(1, 520, 15), e: null }; vivos.set(el, m); }
    m.s.to = to;
    if (m.e) return;
    const mm = m;
    mm.e = s.persist((_, __, dt) => {
      const y = mm.s.step(dt);
      const quieto = Math.abs(y - 1) < 0.002 && Math.abs(mm.s.v) < 0.02 && mm.s.to === 1;
      if (quieto || !el.isConnected) {
        el.style.transform = "";
        el.style.transformOrigin = "";
        mm.e!.dead = true;
        vivos.delete(el);
        return;
      }
      el.style.transformOrigin = "50% 100%";
      el.style.transform = `scale(${1 + (1 - y) * 0.45}, ${y})`;
    });
  };
  const abajo = (ev: PointerEvent) => {
    // los botones principales (de la librería) dan un toque de vibración al apretarlos
    const sk = (ev.target as Element | null)?.closest<HTMLElement & { disabled?: boolean }>("sakuga-button");
    if (sk && !sk.disabled) vibrar("boton");
    const el = (ev.target as Element | null)?.closest<HTMLElement>(TOCABLES);
    if (el && !(el as HTMLButtonElement).disabled) mover(el, 0.84);
  };
  const arriba = () => { for (const el of vivos.keys()) mover(el, 1); };
  document.addEventListener("pointerdown", abajo);
  for (const t of ["pointerup", "pointercancel"] as const) document.addEventListener(t, arriba);
  return () => {
    document.removeEventListener("pointerdown", abajo);
    for (const t of ["pointerup", "pointercancel"] as const) document.removeEventListener(t, arriba);
  };
}
