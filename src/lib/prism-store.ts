// Estado compartido de los prismas: el switch para apagarlos, el botón "Más triángulos" y la escena.
// Tope: como máximo MAX_ALIVE triángulos tirados a la vez en escena (PER_CLICK por click). Los tirados
// se van solos al rato; entonces el botón vuelve a estar disponible.

export const MAX_ALIVE = 12;
export const PER_CLICK = 3;

export type PrismState = { enabled: boolean; alive: number };

const SERVER: PrismState = { enabled: true, alive: 0 };
let state: PrismState = { enabled: true, alive: 0 };
let loaded = false;
const subs = new Set<() => void>();
let throwFn: ((n: number) => number) | null = null;

const emit = () => {
  state = { ...state };
  subs.forEach((f) => f());
};

export const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
export const getSnapshot = () => state;
export const getServerSnapshot = () => SERVER;

// Lee la preferencia guardada (se llama una vez, desde un efecto en el cliente).
export function loadPrefs() {
  if (loaded) return;
  loaded = true;
  try {
    if (localStorage.getItem("prisms") === "off") {
      state = { ...state, enabled: false };
      emit();
    }
  } catch {
    /* sin almacenamiento: queda el valor por defecto */
  }
}

export function setEnabled(enabled: boolean) {
  state = { ...state, enabled, alive: enabled ? state.alive : 0 };
  try {
    localStorage.setItem("prisms", enabled ? "on" : "off");
  } catch {
    /* ignorado */
  }
  emit();
}

// La escena se registra acá para poder recibir los triángulos que tira el botón.
export function registerThrow(fn: ((n: number) => number) | null) {
  throwFn = fn;
  if (!fn && state.alive !== 0) {
    state = { ...state, alive: 0 };
    emit();
  }
}

export function requestThrow() {
  if (!state.enabled || !throwFn || state.alive >= MAX_ALIVE) return;
  const n = Math.min(PER_CLICK, MAX_ALIVE - state.alive);
  const done = throwFn(n);
  if (done > 0) {
    state = { ...state, alive: state.alive + done };
    emit();
  }
}

export function noteRemoved() {
  if (state.alive > 0) {
    state = { ...state, alive: state.alive - 1 };
    emit();
  }
}
