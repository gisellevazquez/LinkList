// Dibujos de reemplazo en pixel art (del prototipo v2). Se usan mientras no haya PNG en src/lib/arte.ts.
import type { Accion, NombreIcono, Personaje } from "@/lib/arte";

const PAL: Record<string, string> = { K: "#0b2414", S: "#f2c29b", r: "#b42a36", H: "#4a2f1d", C: "#6cc4f0", W: "#ffffff", N: "#1d2b53", G: "#e8eef2", B: "#16202a", R: "#e8434f", Y: "#ffc531", y: "#d99a00", w: "#f4fbf4", g: "#9fb0bb", T: "#5ec8ff" };
const HEAD = [".....KKKKK......", "....KHHHHHK.....", "...KHHHHHHHK....", "...KHSSSSSHK....", "...KSKSSSKSK....", "...KSSSSSSSK....", "....KSSrSSK....."];
const BODY = ["...KKCWCWCKK....", "..KSKCWCWCKSK...", "..KSKCWCWCKSK...", "...KKCWCWCKK....", "....KNNNNNK....."];

export const SPR: Record<string, string[]> = {
  pibe: [...HEAD, ...BODY, "....KNNKNNK.....", "....KGGKGGK.....", "....KGGKGGK.....", "...KBBBKBBBK...."],
  pibe2: [...HEAD, ...BODY, "....KNNKNNK.....", "....KGGKGGK.....", "...KGGK.KGGK....", "..KBBBK..KBBBK.."],
  patea1: [...HEAD, ...BODY, "....KNNKNNKK....", "....KGGK.KGGK...", "....KGGK..KBBK..", "...KBBBK...KK..."],
  patea2: [...HEAD, ...BODY, "....KNNKKKKKKK..", "....KGGK.KGGGBK.", "....KGGK...KKK..", "...KBBBK........"],
  festejo: [".KK..KKKKK..KK..", ".KSK.KHHHHK.KSK.", ".KSKKHHHHHHKKSK.", "..KSKHSSSSHKSK..", "..KSKSKSSKSKSK..", "...KKSSSSSSKK...", "....KSrrrSK.....", "...KKCWCWCKK....", "....KCWCWCK.....", "....KCWCWCK.....", "....KCWCWCK.....", "....KNNNNNK.....", "...KNNK.KNNK....", "...KGGK.KGGK....", "..KGGK...KGGK...", ".KBBBK...KBBBK.."],
  festejo2: ["................", ".KK..KKKKK..KK..", ".KSK.KHHHHK.KSK.", ".KSKKHHHHHHKKSK.", "..KSKHSSSSHKSK..", "..KSKSKSSKSKSK..", "...KKSSSSSSKK...", "....KSrrrSK.....", "...KKCWCWCKK....", "....KCWCWCK.....", "....KCWCWCK.....", "....KNNNNNK.....", "...KNNK.KNNK....", "..KGGK...KGGK...", ".KGGK.....KGGK..", "KBBBK.....KBBBK."],
  hincha: [".....KKKKK......", "....KHHHHHK.....", "...KHHHHHHHK....", "...KHSSSSSHK....", "...KSKSSSKSK....", "...KTSSSSSTK....", "...KTSKKKSTK....", "....KSSSSSK.....", "..KRRWRRWRRK....", "..KSKCWCWCKSK...", "..KSKCWCWCKSK...", "...KKCWCWCKK....", "....KNNNNNK.....", "....KGGKGGK.....", "....KGGKGGK.....", "...KBBBKBBBK...."],
  hincha2: [".....KKKKK......", "....KHHHHHK.....", "...KHHHHHHHK....", "...KHSSSSSHK....", "...KSKSSSKSK....", "...KSTSSSTSK....", "...KSTKKKTSK....", "....KTSSSTK.....", "..KRRWRRWRRK....", "..KSKCWCWCKSK...", "..KSKCWCWCKSK...", "...KKCWCWCKK....", "....KNNNNNK.....", "....KGGKGGK.....", "....KGGKGGK.....", "...KBBBKBBBK...."],
  pelota: ["....KKKK....", "..KKWWWWKK..", ".KWWWWWWWWK.", ".KWWWKKWWWK.", "KKWWKKKKWWKK", "KKWWKKKKWWKK", "KWWWWKKWWWWK", "KWWWWWWWWWWK", ".KKWWWWWWKK.", ".KKKWWWWKKK.", "..KKWWWWKK..", "....KKKK...."],
  corazon: [".KK.KK.", "KRRKRRK", "KRRRRRK", "KRRRRRK", ".KRRRK.", "..KRK..", "...K..."],
  fuego: ["...K....", "..KYK...", "..KYYK..", ".KYRYK..", ".KYRRYK.", "KYRRRRYK", "KYRYYRYK", ".KYYYYK.", "..KKKK.."],
  estrella: [".....K.....", "....KYK....", "....KYK....", "KKKKYYYKKKK", "KYYYYYYYYYK", ".KYYYyYYYK.", "..KYYYYYK..", "..KYYKYYK..", ".KYYK.KYYK.", ".KYK...KYK.", ".KK.....KK."],
  copa: ["KKKKKKKKKK", "KYYYYYYYYK", "YKYYYYYYKY", "YKYYyYYYKY", ".KKYYYYKK.", "...KYYK...", "....KK....", "...KyyK...", "..KyyyyK..", "..KKKKKK.."],
  arco: ["wwwwwwwwwwwwwwww", "wwwwwwwwwwwwwwww", "ww.g..g..g..g.ww", "wwggggggggggggww", "ww.g..g..g..g.ww", "ww.g..g..g..g.ww", "wwggggggggggggww", "ww.g..g..g..g.ww", "ww.g..g..g..g.ww", "ww............ww"],
  candado: ["..KKKK..", ".K....K.", ".K....K.", "KKKKKKKK", "KYYYYYYK", "KYYKKYYK", "KYYKKYYK", "KYYYYYYK", "KKKKKKKK"],
};

/** Cuadros de reemplazo para cada animación. */
export const ANIM_REEMPLAZO: Record<Personaje, Partial<Record<Accion, { cuadros: string[]; ms: number }>>> = {
  bienvenida: { quieto: { cuadros: ["pibe", "pibe2"], ms: 600 } },
  jugador: {
    quieto: { cuadros: ["pibe"], ms: 800 },
    correr: { cuadros: ["pibe", "pibe2"], ms: 400 },
    patear: { cuadros: ["pibe", "patea1", "patea2"], ms: 420 },
    festejar: { cuadros: ["festejo", "festejo2"], ms: 500 },
    triste: { cuadros: ["hincha", "hincha2"], ms: 500 },
  },
  hincha: {
    quieto: { cuadros: ["hincha"], ms: 600 },
    triste: { cuadros: ["hincha", "hincha2"], ms: 500 },
  },
};

export const ICONO_REEMPLAZO: Record<NombreIcono, string> = {
  pelota: "pelota", arco: "arco", copa: "copa", corazon: "corazon", fuego: "fuego", estrella: "estrella", candado: "candado",
};

export function rects(m: string[]): string {
  let r = "";
  m.forEach((row, y) => [...row].forEach((c, x) => { if (PAL[c]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${PAL[c]}"/>`; }));
  return r;
}
export const medida = (m: string[]) => ({ w: Math.max(...m.map((r) => r.length)), h: m.length });
