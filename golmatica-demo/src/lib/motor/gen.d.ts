// Tipos del generador (gen.js es JavaScript plano para que lo usen también verificar.js y el prototipo HTML).

export type Formato = "choice" | "input" | "tf" | "order" | "error" | "match" | "line";
export type TemaId = "divisibilidad" | "mcm-dcm" | "ecuaciones" | "planteo" | "fracciones" | "decimales" | "porcentaje";

export interface Problema {
  id: string;
  tpl: string;
  topic: TemaId;
  level: number;
  format: Formato;
  key: string;
  text: string;
  math?: string;
  answer: string | number | boolean;
  options?: (string | number)[];
  steps?: string[];
  wrongIndex?: number;
  pairs?: [string, string][];
  line?: { d: number; max: number };
  kind?: "int" | "frac";
  prefix?: string;
  suffix?: string;
  inputAnswer?: number;
  numeric?: number;
  wrongHint?: string;
  explain: string;
  winTitle: string;
  winLine: string;
  loseTitle: string;
  loseLine: string;
}

export interface Plantilla {
  id: string;
  topic: TemaId;
  level: number;
  format: Formato;
  inputable?: boolean;
  money?: boolean;
}

export interface Tema {
  id: TemaId;
  title: string;
  unit: 1 | 2;
  division: string;
}

export const R: {
  int(a: number, b: number): number;
  pick<T>(arr: T[]): T;
  shuffle<T>(arr: T[]): T[];
};
export const TEMPLATES: Plantilla[];
export const TOPICS: Tema[];
export const CLUBES: string[];
export function generate(tpl: Plantilla, seen?: Set<string>, tries?: number, wantFormat?: Formato): Problema | null;
export function buildMix(tpls: Plantilla[], size: number, seen: Set<string>): Problema[];
export function fracVal(s: string | number): number;
export function gcd(a: number, b: number): number;
export function lcm(a: number, b: number): number;
export function fmt(x: number, dec?: number): string;
export function sonRivales(a: string, b: string): boolean;
