// Reglas compartidas entre el navegador y el servidor (sin nada de la base ni del DOM).
export const LESSON_SIZE = 6;
export const MAX_HEARTS = 5;
export const LESSONS_PER_TOPIC = 3;
/** un corazón nuevo cada 30 minutos (como Lenguazo) */
export const RECARGA_CORAZON_MS = 30 * 60 * 1000;
export const MAX_PROTECTORES = 2;

/** XP de una fecha terminada: 10 (+5 si no hubo errores); la revancha da 5. */
export const xpDeFecha = (practica: boolean, errores: number) => (practica ? 5 : 10 + (errores === 0 ? 5 : 0));

/** Lo que el navegador necesita saber del jugador (lo arma el servidor). */
export interface EstadoJugador {
  apodo: string;
  avatar: string;
  esDemo: boolean;
  xp: number;
  xpSemana: number;
  corazones: number;
  /** ISO; null si están todos */
  proximoCorazon: string | null;
  racha: number;
  /** ya jugó hoy (la racha está asegurada por hoy) */
  jugoHoy: boolean;
  protectores: number;
  progreso: Record<string, number>;
  vistos: string[];
  pendientes: unknown[];
}

export interface FilaTabla {
  id: string;
  apodo: string;
  avatar: string;
  xp: number;
  soyYo: boolean;
  esDemo: boolean;
}
