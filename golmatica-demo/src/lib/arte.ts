export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
// ============================================================
// ARTE DE LA APP: acá se conectan las imágenes de public/img/
// ============================================================
// Lo que no esté anotado usa el dibujo de reemplazo hecho en código
// (src/components/pixel/placeholders.ts).
// Guía completa para preparar los archivos: arte/LEEME.md
// Para ver y probar cualquier spritesheet: http://localhost:3000/arte

/** Un spritesheet ya procesado (npm run arte). */
export interface HojaDeSprites {
  /** ej. `${BASE}/img/sprites/messi_40x64.png` */
  src: string;
  /** tamaño de cada cuadro en píxeles [ancho, alto] */
  cuadro: [number, number];
}

export const HOJAS = {
  messi: { src: `${BASE}/img/sprites/messi_40x64.png`, cuadro: [40, 64] },
  maradona: { src: `${BASE}/img/sprites/maradona_58x63.png`, cuadro: [58, 63] },
  mbappe: { src: `${BASE}/img/sprites/mbappe_58x71.png`, cuadro: [58, 71] },
  messiJueguito: { src: `${BASE}/img/sprites/messi-jueguito_64x62.png`, cuadro: [64, 62] },
  dibu: { src: `${BASE}/img/sprites/dibu-ataja_118x65.png`, cuadro: [118, 65] },
  haaland: { src: `${BASE}/img/sprites/haland-llorando_32x64.png`, cuadro: [32, 64] },
} satisfies Record<string, HojaDeSprites>;
export type NombreHoja = keyof typeof HOJAS;

/** Una versión de una animación: un tramo de una fila de un spritesheet. */
export interface Version {
  hoja: NombreHoja;
  /** fila del spritesheet (la de arriba es la 0) */
  fila: number;
  /** columna donde empieza (0 si se omite) */
  desde?: number;
  /** cuántos cuadros tiene */
  cuadros: number;
  /** duración de una vuelta completa, en milisegundos */
  ms: number;
  /** si la animación sigue en otras filas: los tramos en orden (en ese caso fila/desde/cuadros no se usan) */
  tramos?: { fila: number; desde?: number; cuadros: number }[];
}

export type Personaje = "jugador" | "hincha" | "bienvenida";
export type Accion = "quieto" | "correr" | "patear" | "festejar" | "triste";

/** ~180 ms por cuadro: ritmo parejo entre versiones con distinta cantidad de cuadros. */
/** Animación que recorre filas enteras seguidas (ej.: las 4 filas de la atajada del Dibu). */
const seguidas = (hoja: NombreHoja, filas: number[], cuadrosPorFila: number, msPorCuadro = 150): Version => ({
  hoja, fila: filas[0], cuadros: filas.length * cuadrosPorFila, ms: filas.length * cuadrosPorFila * msPorCuadro,
  tramos: filas.map((fila) => ({ fila, cuadros: cuadrosPorFila })),
});
const v = (hoja: NombreHoja, fila: number, cuadros: number, desde = 0, msPorCuadro = 180): Version => ({ hoja, fila, desde, cuadros, ms: cuadros * msPorCuadro });

/**
 * Cada vez que aparece una animación se elige una de sus versiones al azar.
 * Todas se repiten sin parar (loop).
 */
export const PERSONAJES: Record<Personaje, Partial<Record<Accion, Version[]>>> = {
  jugador: {
    quieto: [v("messi", 0, 1)],
    // cuando acertás
    patear: [v("messi", 0, 5, 1), v("maradona", 0, 4), v("maradona", 2, 4)],
    // fin de la fecha y ascenso
    festejar: [v("messi", 1, 6), v("messi", 2, 6), v("maradona", 1, 4), v("maradona", 3, 4)],
  },
  // El que sufre cuando errás: Haaland llorando.
  // Fila 0: baja la cabeza, se tapa la cara, se agarra la cabeza. Fila 1: lamentos y de rodillas.
  hincha: {
    quieto: [v("haaland", 0, 1)],
    triste: [v("haaland", 0, 7, 0, 220), v("haaland", 1, 7, 0, 220)],
  },
  // Pantallas de entrar y crear cuenta: Messi haciendo jueguito o el Dibu atajando (se sortea).
  bienvenida: {
    quieto: [seguidas("messiJueguito", [0, 1, 2, 3], 4, 160), seguidas("dibu", [0, 1, 2, 3], 4, 140)],
  },
};

/** Dónde aparece cada animación en la app (para saber qué hace falta dibujar). */
export const USOS: { personaje: Personaje; accion: Accion; donde: string }[] = [
  { personaje: "jugador", accion: "quieto", donde: "Cancha: el tema que estás jugando" },
  { personaje: "jugador", accion: "patear", donde: "Lección: cuando acertás" },
  { personaje: "jugador", accion: "festejar", donde: "Fin de la fecha y ascenso" },
  { personaje: "hincha", accion: "triste", donde: "Lección: cuando errás" },
  { personaje: "bienvenida", accion: "quieto", donde: "Entrar y crear cuenta (arriba del recuadro)" },
];

export type NombreIcono = "pelota" | "arco" | "copa" | "corazon" | "fuego" | "estrella" | "candado";

/** Íconos (PNG 32×32 sin fondo, los arma npm run arte). Los que falten usan el dibujo de reemplazo. */
export const ICONOS: Partial<Record<NombreIcono, string>> = {
  pelota: `${BASE}/img/iconos/pelota.png`,
  corazon: `${BASE}/img/iconos/corazon.png`,
  fuego: `${BASE}/img/iconos/fuego.png`,
  estrella: `${BASE}/img/iconos/estrella.png`,
  copa: `${BASE}/img/iconos/copa.png`,
  candado: `${BASE}/img/iconos/candado.png`,
  // arco: el original es blanco sobre un damero blanco y gris: no se puede separar del fondo.
  //       Hace falta uno sobre fondo de color liso (por ejemplo verde).
};

/** Avatares para elegir al crear la cuenta y en el perfil. */
export const AVATARES: { id: string; src: string; nombre: string }[] = [
  { id: "messi", src: `${BASE}/img/avatares/messi.webp`, nombre: "Messi" },
  { id: "maradona", src: `${BASE}/img/avatares/maradona.webp`, nombre: "Maradona" },
  { id: "dibu", src: `${BASE}/img/avatares/dibu.webp`, nombre: "Dibu" },
  { id: "dimaria", src: `${BASE}/img/avatares/dimaria.webp`, nombre: "Di María" },
  { id: "otamendi", src: `${BASE}/img/avatares/otamendi.webp`, nombre: "Otamendi" },
  { id: "riquelme", src: `${BASE}/img/avatares/riquelme.webp`, nombre: "Riquelme" },
  { id: "tevez", src: `${BASE}/img/avatares/tevez.webp`, nombre: "Tevez" },
  { id: "pele", src: `${BASE}/img/avatares/pele.webp`, nombre: "Pelé" },
  { id: "cruyff", src: `${BASE}/img/avatares/cruyff.webp`, nombre: "Cruyff" },
  { id: "ronaldo", src: `${BASE}/img/avatares/ronaldo.webp`, nombre: "Ronaldo" },
  { id: "mbappe", src: `${BASE}/img/avatares/mbappe.webp`, nombre: "Mbappé" },
  { id: "haaland", src: `${BASE}/img/avatares/haaland.webp`, nombre: "Haaland" },
  { id: "bellingham", src: `${BASE}/img/avatares/bellingham.webp`, nombre: "Bellingham" },
  { id: "carvajal", src: `${BASE}/img/avatares/carvajal.webp`, nombre: "Carvajal" },
  { id: "kolo-muani", src: `${BASE}/img/avatares/kolo-muani.webp`, nombre: "Kolo Muani" },
];
/** El avatar guardado en la base es el id; si no existe, el primero. */
export const avatarPorId = (id: string | null | undefined) => AVATARES.find((a) => a.id === id) ?? AVATARES[0];

/** Fondos. Si falta uno, queda el color de siempre. */
export const FONDOS: { pasto?: string; pizarron?: string; estadio?: string; tribuna?: string } = {
  pasto: `${BASE}/img/fondos/pasto.webp`, // césped de la cancha (se repite)
  pizarron: `${BASE}/img/fondos/pizarron.webp`, // pizarra de cada problema (se repite)
  estadio: `${BASE}/img/fondos/estadio-noche.webp`, // detrás de todo, oscurecido
  tribuna: `${BASE}/img/fondos/tribuna-festejo.webp`, // arriba de "¡Ganamos la fecha!" y "¡Ascendimos!"
};

/** Los fondos pasan al CSS como variables (--fondo-pasto, etc.; ver globals.css). */
export function variablesDeFondo(): Record<string, string> {
  return Object.fromEntries(Object.entries(FONDOS).filter(([, v]) => v).map(([k, v]) => [`--fondo-${k}`, `url("${v}")`]));
}

/** Imágenes sueltas para momentos puntuales. Si falta una, se usa el dibujo de reemplazo. */
export const ESCENAS: { enLaB?: string; ultimoCorazon?: string } = {
  // "¡Nooo! ¡Estamos en la B!" (te quedaste sin corazones)
  enLaB: `${BASE}/img/otros/pixel-art-character-shouting-402bd006.webp`,
  // aviso cuando un error te deja con 1 corazón (la Selección mirando al cielo)
  ultimoCorazon: `${BASE}/img/otros/wtf-sin-logo.webp`,
};

/** Sonidos. Si uno tiene archivo (ej. "/sonidos/gol.mp3", en public/sonidos/), se usa ese; si no, el hecho en código (src/lib/sonidos.ts). */
export type NombreSonido = "tocar" | "acierto" | "error" | "pitazoInicio" | "finDeFecha" | "ascenso" | "ultimoCorazon" | "enLaB";
export const SONIDOS: Partial<Record<NombreSonido, string>> = {};
