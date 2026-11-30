// Servidor de la DEMO: hace en el navegador lo que en la app real hace /api/estado y /api/jugada.
// No hay cuentas, ni base de datos, ni red: el progreso queda en localStorage de cada dispositivo.
// Mismas reglas que src/lib/servidor/partida.ts (corazones, XP, racha, progreso), sin la tabla semanal.
import { TOPICS } from "@/lib/motor/gen";
import { LESSON_SIZE, MAX_HEARTS, MAX_PROTECTORES, RECARGA_CORAZON_MS, xpDeFecha, type EstadoJugador } from "@/lib/juego/reglas";

interface Guardado {
  xp: number;
  xpSemana: number;
  semana: string;
  corazones: number;
  corazonesDesde: number;
  racha: number;
  ultimoDia: string | null;
  protectores: number;
  progreso: Record<string, number>;
  vistos: string[];
  pendientes: unknown[];
  avatar: string;
  jugando: { ruta: string; respuestas: number; errores: number } | null;
}

const CLAVE = "golmatica-demo:v1";
const nuevo = (): Guardado => ({
  xp: 0, xpSemana: 0, semana: "", corazones: MAX_HEARTS, corazonesDesde: Date.now(), racha: 0, ultimoDia: null,
  protectores: 0, progreso: {}, vistos: [], pendientes: [], avatar: "messi", jugando: null,
});

const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const entre = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
// la semana arranca el lunes
const semanaDe = (d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dia(x); };

function leer(): Guardado {
  try {
    const t = localStorage.getItem(CLAVE);
    if (t) return { ...nuevo(), ...JSON.parse(t) };
  } catch { /* sin almacenamiento */ }
  return nuevo();
}
function guardar(g: Guardado) {
  try { localStorage.setItem(CLAVE, JSON.stringify(g)); } catch { /* modo privado */ }
}

function sincronizar(g: Guardado) {
  const ahora = Date.now();
  if (g.corazones < MAX_HEARTS) {
    const ganados = Math.floor((ahora - g.corazonesDesde) / RECARGA_CORAZON_MS);
    if (ganados > 0) {
      g.corazones = Math.min(MAX_HEARTS, g.corazones + ganados);
      g.corazonesDesde = g.corazones >= MAX_HEARTS ? ahora : g.corazonesDesde + ganados * RECARGA_CORAZON_MS;
    }
  } else g.corazonesDesde = ahora;
  const sem = semanaDe();
  if (g.semana !== sem) { g.semana = sem; g.xpSemana = 0; g.protectores = Math.min(MAX_PROTECTORES, g.protectores + 1); }
  if (g.ultimoDia && g.racha > 0 && entre(g.ultimoDia, dia()) - 1 > g.protectores) g.racha = 0;
  return g;
}

function estadoDe(g: Guardado): EstadoJugador {
  return {
    apodo: "Visitante", avatar: g.avatar, esDemo: false, xp: g.xp, xpSemana: g.xpSemana, corazones: g.corazones,
    proximoCorazon: g.corazones < MAX_HEARTS ? new Date(g.corazonesDesde + RECARGA_CORAZON_MS).toISOString() : null,
    racha: g.racha, jugoHoy: g.ultimoDia === dia(), protectores: g.protectores, progreso: g.progreso, vistos: g.vistos, pendientes: g.pendientes,
  };
}

export function demoEstado(): EstadoJugador {
  const g = sincronizar(leer());
  guardar(g);
  return estadoDe(g);
}

type Jugada = { tipo: "empezar" | "respuesta" | "fin" | "avatar" | "reiniciar"; ruta?: string; ok?: boolean; avatar?: string; vistos?: string[]; pendientes?: unknown[] };

export function demoJugada(j: Jugada): EstadoJugador & { xpGanado: number } {
  const g = sincronizar(leer());
  if (j.vistos) g.vistos = j.vistos.slice(-800);
  if (j.pendientes) g.pendientes = j.pendientes.slice(-40);
  let xpGanado = 0;
  switch (j.tipo) {
    case "empezar":
      g.jugando = { ruta: String(j.ruta), respuestas: 0, errores: 0 };
      break;
    case "respuesta":
      if (g.jugando) {
        g.jugando.respuestas++;
        if (!j.ok) {
          g.jugando.errores++;
          if (g.jugando.ruta !== "revancha" && g.corazones > 0) {
            if (g.corazones >= MAX_HEARTS) g.corazonesDesde = Date.now();
            g.corazones--;
          }
        }
      }
      break;
    case "fin": {
      const p = g.jugando;
      const practica = j.ruta === "revancha";
      if (p && p.ruta === j.ruta && p.respuestas >= (practica ? 1 : LESSON_SIZE) && (practica || g.corazones > 0)) {
        xpGanado = xpDeFecha(practica, p.errores);
        const hoy = dia();
        if (g.ultimoDia !== hoy) {
          let racha = 1, protectores = g.protectores;
          if (g.ultimoDia && g.racha > 0) {
            const sin = entre(g.ultimoDia, hoy) - 1;
            if (sin === 0) racha = g.racha + 1;
            else if (sin > 0 && sin <= protectores) { racha = g.racha + 1; protectores -= sin; }
          }
          g.racha = racha; g.protectores = protectores;
        }
        g.ultimoDia = hoy;
        if (practica) {
          g.corazones = Math.min(MAX_HEARTS, g.corazones + 1);
          if (g.corazones >= MAX_HEARTS) g.corazonesDesde = Date.now();
        } else if (TOPICS.some((t) => t.id === j.ruta)) g.progreso = { ...g.progreso, [String(j.ruta)]: (g.progreso[String(j.ruta)] ?? 0) + 1 };
        g.xp += xpGanado; g.xpSemana += xpGanado;
        g.jugando = null;
      }
      break;
    }
    case "avatar":
      if (j.avatar) g.avatar = j.avatar;
      break;
    case "reiniciar":
      Object.assign(g, nuevo());
      break;
  }
  guardar(g);
  return { ...estadoDe(g), xpGanado };
}
