"use client";
// Sonidos de la app con la librería uisfx (MIT, audio CC0): sintetiza cada sonido en el navegador, sin bajar archivos.
// Cada sonido del juego usa un "cue" de uisfx (QUE_SUENA); PAQUETE cambia el estilo de todos juntos
// (arcade, rubber, organic, soft, minimal…: se escuchan en https://uisfx.com).
// El silbato del réferi y la hinchada no existen en uisfx: siguen hechos acá y se suman al inicio, al final y en el ascenso.
// Para usar un sonido propio: dejá el archivo en public/sonidos/ y anotalo en SONIDOS (src/lib/arte.ts).
// Vibración (solo en celulares Android: Safari del iPhone no tiene la API y ahí no hace nada): patrones en VIBRA.
// Sonidos y vibración se apagan juntos (se guarda en este navegador): botón del parlante en la lección y casilla en el perfil.
import { createUISFX, type CueName, type PackName, type UISFXPlayer } from "uisfx";
import { SONIDOS, type NombreSonido } from "@/lib/arte";

const PAQUETE: PackName = "arcade";
const QUE_SUENA: Record<NombreSonido, CueName> = {
  tocar: "select",
  acierto: "success",
  error: "error",
  pitazoInicio: "start",
  finDeFecha: "complete",
  ascenso: "level-up",
  ultimoCorazon: "warning",
  enLaB: "error",
};
/** Patrones de vibración en milisegundos: [vibra, pausa, vibra, …]. Lo que no está, no vibra. */
const VIBRA: Partial<Record<NombreSonido | "boton", number[]>> = {
  boton: [12],                                  // toque cortito al apretar un botón principal
  acierto: [25],
  error: [70, 50, 70],
  ultimoCorazon: [150, 90, 150],
  finDeFecha: [40, 60, 40, 60, 180],            // como los tres pitazos del final
  ascenso: [60, 40, 60, 40, 60, 40, 350],
  enLaB: [450, 120, 450, 120, 900],             // largo y pesado, a propósito
};

/** Vibra con el patrón del evento, si el celular puede y los sonidos están prendidos. */
export function vibrar(evento: NombreSonido | "boton") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function" || !sonidoPrendido()) return;
  const patron = VIBRA[evento];
  if (!patron) return;
  try { navigator.vibrate(patron); } catch { /* el navegador no deja (por ejemplo, sin haber tocado la pantalla) */ }
}

let ui: UISFXPlayer | null = null;
function reproductor() {
  if (!ui) ui = createUISFX({ pack: PAQUETE, volume: 0.6 });
  return ui;
}

const CLAVE = "golmatica:sonido";
let ctx: AudioContext | null = null;

export function sonidoPrendido() {
  try { return localStorage.getItem(CLAVE) !== "no"; } catch { return true; }
}
export function prenderSonido(si: boolean) {
  try { localStorage.setItem(CLAVE, si ? "si" : "no"); } catch { /* modo privado */ }
}

function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Silbato de réferi: tono agudo con vibrato rápido. */
function silbato(desde: number, dur: number) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + desde;
  const o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lfoG = c.createGain();
  o.type = "sine";
  o.frequency.value = 2650;
  lfo.frequency.value = 38;
  lfoG.gain.value = 140;
  lfo.connect(lfoG).connect(o.frequency);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.06, t + 0.015);
  g.gain.setValueAtTime(0.06, t + dur - 0.04);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); lfo.start(t);
  o.stop(t + dur + 0.02); lfo.stop(t + dur + 0.02);
}

/** Hinchada: ruido filtrado que sube y baja (como un "¡uhhh!" de tribuna). */
function hinchada(desde: number, dur: number, vol = 0.12) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + desde;
  const largo = Math.ceil(c.sampleRate * dur);
  const buf = c.createBuffer(1, largo, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < largo; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf;
  f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 0.7;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.25);
  g.gain.linearRampToValueAtTime(vol * 0.7, t + dur * 0.7);
  g.gain.linearRampToValueAtTime(0, t + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + dur + 0.05);
}

/** Lo futbolero que se suma al sonido de uisfx. */
/** Chicharra desafinada: dos ondas cuadradas graves que casi coinciden y "baten" (molesta a propósito). */
function chicharra(desde: number, dur: number, vol = 0.05) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + desde, g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.setValueAtTime(vol, t + dur - 0.05);
  g.gain.linearRampToValueAtTime(0, t + dur);
  g.connect(c.destination);
  for (const f of [98, 104]) {
    const o = c.createOscillator();
    o.type = "square";
    o.frequency.value = f;
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
}

/** Trombón triste: "wah wah wah waaah", cuatro notas que bajan; la última tiembla y se cae. */
function trombonTriste(desde: number) {
  const c = ac();
  if (!c) return;
  const notas: [number, number, number][] = [[311, 0, 0.38], [294, 0.42, 0.38], [277, 0.84, 0.38], [262, 1.26, 1.1]];
  for (const [f, d, dur] of notas) {
    const t = c.currentTime + desde + d;
    const o = c.createOscillator(), g = c.createGain(), filtro = c.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f, t);
    filtro.type = "lowpass";
    filtro.frequency.setValueAtTime(500, t);
    filtro.frequency.linearRampToValueAtTime(1400, t + 0.12);   // el "wa" de la sordina
    filtro.frequency.linearRampToValueAtTime(600, t + dur);
    if (dur > 0.5) {   // la última: vibrato y se cae al final
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 6;
      lg.gain.value = 7;
      lfo.connect(lg).connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + dur + 0.02);
      o.frequency.setValueAtTime(f, t + dur * 0.6);
      o.frequency.exponentialRampToValueAtTime(f * 0.8, t + dur);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.04);
    g.gain.setValueAtTime(0.07, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(filtro).connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
}

/** La hinchada que se desinfla: un "uhhh" que arranca fuerte y se va apagando y poniendo grave. */
function desinfle(desde: number, dur: number, vol = 0.13) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + desde;
  const largo = Math.ceil(c.sampleRate * dur);
  const buf = c.createBuffer(1, largo, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < largo; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf;
  f.type = "bandpass"; f.Q.value = 1.2;
  f.frequency.setValueAtTime(1000, t);
  f.frequency.exponentialRampToValueAtTime(220, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.15);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + dur + 0.05);
}

/** Un cue de uisfx más tarde, opcionalmente más grave (playbackRate < 1). */
function cue(nombre: CueName, ms: number, rate = 1) {
  window.setTimeout(() => { const r = reproductor(); void r.unlock().then(() => r.play(nombre, { playbackRate: rate, retrigger: "overlap" })); }, ms);
}

const EXTRA: Partial<Record<NombreSonido, () => void>> = {
  // "¡Estamos en la B!": todo negativo y un poco molesto, a propósito (es un susto, pero sin festejo)
  enLaB: () => { chicharra(0, 0.6); desinfle(0.35, 2.4); trombonTriste(0.75); cue("disconnect", 600, 0.7); },
  pitazoInicio: () => silbato(0, 0.45),
  finDeFecha: () => { silbato(0.15, 0.22); silbato(0.45, 0.22); silbato(0.75, 0.6); hinchada(0.6, 1.6, 0.1); },
  ascenso: () => hinchada(0.3, 2.4, 0.14),
};

export function sonar(nombre: NombreSonido) {
  if (typeof window === "undefined" || !sonidoPrendido()) return;
  vibrar(nombre);
  const archivo = SONIDOS[nombre];
  if (archivo) {
    const a = new Audio(archivo);
    a.volume = 0.6;
    void a.play().catch(() => {});
    return;
  }
  try {
    const r = reproductor();
    void r.unlock().then(() => r.play(QUE_SUENA[nombre]));
    EXTRA[nombre]?.();
  } catch { /* sin audio */ }
}
