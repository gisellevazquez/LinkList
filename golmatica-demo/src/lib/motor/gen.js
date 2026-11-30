// ===== Generador de problemas (plantillas) v2 =====
// Cada plantilla devuelve un problema nuevo con la respuesta calculada por código.
// Formatos: choice · input · tf (verdadero/falso) · order (ordenar pasos) · error (encontrar el paso mal)
//           match (unir pares) · line (ubicar en la recta numérica)
// Cada problema trae su propio mensaje de acierto y de error, que habla del problema y no solo dice "gol".

const R = {
  int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
  shuffle: (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
};

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a, b) => (a / gcd(a, b)) * b;

class Frac {
  constructor(n, d = 1) {
    if (d === 0) throw new Error("denominador 0");
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    this.n = n / g;
    this.d = d / g;
  }
  add(o) { return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
  div(o) { return new Frac(this.n * o.d, this.d * o.n); }
  eq(o) { return this.n === o.n && this.d === o.d; }
  get isInt() { return this.d === 1; }
  toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
}

// Formato argentino: punto de miles, coma decimal.
function fmt(x, dec) {
  const s = dec === undefined ? String(x) : x.toFixed(dec);
  const [i, d] = s.split(".");
  const iFmt = i.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return d ? `${iFmt},${d}` : iFmt;
}
const money = (x) => `$${fmt(x)}`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const fracVal = (s) => { const [n, d] = String(s).split("/").map(Number); return d ? n / d : n; };

const NOMBRES = ["Martina", "Tomi", "Lucía", "Benja", "Juli", "Thiago", "Cami", "Valen", "Mili", "Santi", "Abril", "Lauti", "Zoe", "Nacho"];

// Clubes reales (solo el nombre: nada de escudos). Nunca se cruzan dos rivales clásicos en un mismo problema.
const CLUBES = [
  "Boca", "River", "Racing", "Independiente", "San Lorenzo", "Huracán", "Vélez", "Estudiantes", "Gimnasia",
  "Rosario Central", "Newell's", "Talleres", "Belgrano", "Lanús", "Banfield", "Argentinos Juniors", "Platense",
  "Godoy Cruz", "Unión", "Colón", "Defensa y Justicia", "Tigre", "Atlético Tucumán", "Sarmiento", "Instituto",
];
const CLASICOS = [
  ["Boca", "River"], ["Racing", "Independiente"], ["San Lorenzo", "Huracán"], ["Estudiantes", "Gimnasia"],
  ["Rosario Central", "Newell's"], ["Talleres", "Belgrano"], ["Unión", "Colón"], ["Lanús", "Banfield"],
];
const sonRivales = (a, b) => CLASICOS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
function twoClubs() {
  const a = R.pick(CLUBES);
  let b = R.pick(CLUBES);
  while (b === a || sonRivales(a, b)) b = R.pick(CLUBES);
  return [a, b];
}
const club = () => R.pick(CLUBES);
const equipo = (c) => R.pick([c, c, `el equipo femenino de ${c}`, `la Reserva de ${c}`]);
// "de" + equipo, con contracción: "del equipo femenino de Boca" (nunca "de el").
const de = (eq) => (eq.startsWith("el ") ? `del ${eq.slice(3)}` : `de ${eq}`);
// Nombres que cuadran con el equipo: en el femenino, nombres de chicas; en la Reserva, de chicos.
const NOMBRES_F = ["Martina", "Lucía", "Cami", "Mili", "Abril", "Zoe", "Juli", "Valen"];
const NOMBRES_M = ["Tomi", "Benja", "Thiago", "Santi", "Lauti", "Nacho", "Juli", "Valen"];
const nombresDe = (eq) => (eq.includes("femenino") ? NOMBRES_F : eq.includes("Reserva") ? NOMBRES_M : NOMBRES);
const nombrePara = (eq) => R.pick(nombresDe(eq));
const dosNombresPara = (eq) => {
  const lista = nombresDe(eq), a = R.pick(lista);
  let b = R.pick(lista);
  while (b === a) b = R.pick(lista);
  return [a, b];
};

const twoNames = () => {
  const a = R.pick(NOMBRES);
  let b = R.pick(NOMBRES);
  while (b === a) b = R.pick(NOMBRES);
  return [a, b];
};

// Escala de precios en un solo lugar (miles de pesos), para actualizar si cambian.
const PRECIOS = { camiseta: [30, 90], botines: [40, 120], entrada: [8, 25], pelota: [15, 40] };

function options(correct, distractors, key = String) {
  const seen = new Set([key(correct)]);
  const list = [];
  for (const d of distractors) {
    if (d === null || d === undefined) continue;
    const k = key(d);
    if (seen.has(k)) continue;
    seen.add(k);
    list.push(d);
    if (list.length === 3) break;
  }
  if (list.length < 2) return null;
  return R.shuffle([correct, ...list]);
}

// Voz de cada tema: títulos de acierto y error que hablan del tema (no siempre "gol").
const VOZ = {
  divisibilidad: { win: ["¡Reparto perfecto!", "¡Justito, no sobra nada!"], lose: ["¡Sobra gente!", "Ese reparto no cierra"] },
  "mcm-dcm": { win: ["¡Cuenta exacta!"], lose: ["Revisá la cuenta"] },
  ecuaciones: { win: ["¡x despejada!", "¡La x no se escapó!"], lose: ["Se te escapó la x", "Revisá el pase al otro miembro"] },
  planteo: { win: ["¡Jugada bien leída!", "¡Leíste bien el planteo!"], lose: ["Leíste mal la jugada", "Ojo con qué se multiplica"] },
  fracciones: { win: ["¡Cuenta cerrada!", "¡Fracción al ángulo!"], lose: ["Se cruzaron los términos", "Revisá el orden de la cuenta"] },
  decimales: { win: ["¡Coma en su lugar!", "¡Decimal exacto!"], lose: ["Se corrió la coma", "Esa coma está mal puesta"] },
  porcentaje: { win: ["¡Buen cálculo!", "¡Porcentaje exacto!"], lose: ["Pagaste de más", "El porcentaje no cierra"] },
};


// Títulos propios por plantilla (si no, se usa la voz del tema).
const TITULOS = {
  "div-vf": [["¡Bien leído!", "¡No te engañaron!"], ["¡Te comiste el amague!"]],
  "porc-vf": [["¡No te vendieron humo!", "¡Ojo de VAR!"], ["¡Te comiste el amague!"]],
  "mcm-vf": [["¡Atento al pizarrón!", "¡Ojo de VAR!"], ["¡Te comiste el amague!"]],
  "frac-vf": [["¡Ojo de VAR!", "¡Bien revisado!"], ["¡Te comiste el amague!"]],
  "frac-recta": [["¡Cono bien ubicado!", "¡Justo en la marca!"], ["Contá de nuevo los saltos"]],
  "frac-problema": [["¡Reparto cerrado!", "¡Cuenta cerrada!"], ["Faltó restar una parte"]],
  "ecu-error": [["¡Lo cobró el VAR!", "¡Error encontrado!"], ["El error se escapó"]],
  "ecu-ordenar": [["¡Jugada bien armada!"], ["Se desordenó la jugada"]],
  "div-pares": [["¡Cada uno en su lugar!"], ["Quedó alguno mal parado"]],
  "planteo-coloquial": [["¡Traducción perfecta!"], ["Se perdió en la traducción"]],
  "dec-pares": [["¡Todas en su lugar!"], ["Se corrió alguna coma"]],
  "dec-a-fraccion": [["¡Coma convertida!"], ["Faltó simplificar o correr la coma"]],
  "porc-efectividad": [["¡Efectividad calculada!"], ["Ese porcentaje no da"]],
};

// ---------------- Plantillas ----------------

const TEMPLATES = [
  // ===== Divisibilidad =====
  {
    id: "div-criterios", topic: "divisibilidad", level: 1, format: "choice",
    make() {
      const shown = R.shuffle([2, 3, 4, 5, 6, 9]).slice(0, 4);
      const target = R.pick(shown);
      let n;
      for (let t = 0; t < 200; t++) {
        const x = target * R.int(Math.ceil(100 / target), Math.floor(9999 / target));
        if (shown.filter((d) => x % d === 0).length === 1) { n = x; break; }
      }
      if (!n) return null;
      const c = club();
      const text = R.pick([
        `Al partido de la Reserva de ${c} fueron ${fmt(n)} personas. Hay que repartirlas en grupos iguales sin que sobre nadie. ¿Por cuál de estos números se puede dividir ${fmt(n)}?`,
        `La escuelita de ${c} juntó ${fmt(n)} figuritas para donar. ¿Entre cuántas escuelas se pueden repartir en partes iguales sin que sobre ninguna?`,
        `${c} vendió ${fmt(n)} entradas para un amistoso. ¿Entre cuántas boleterías se pueden repartir en partes iguales, sin que sobre ninguna?`,
      ]);
      const suma = String(n).split("").reduce((a, ch) => a + +ch, 0);
      return {
        text, options: R.shuffle(shown).map(String), answer: String(target),
        explain: `Un número ${CRIT[target]}. Las cifras de ${fmt(n)} suman ${suma}.`,
        winLine: `${fmt(n)} : ${target} = ${fmt(n / target)}, y no sobra nada.`,
        loseLine: `Con ese número sobra. El que entra justo es el ${target}.`,
        key: `${n}|${shown.join(",")}`,
      };
    },
  },
  {
    id: "div-vf", topic: "divisibilidad", level: 1, format: "tf",
    make() {
      const d = R.pick([3, 4, 6, 9]);
      const yes = Math.random() < 0.5;
      let n;
      for (let t = 0; t < 100; t++) {
        const x = R.int(120, 9990);
        if ((x % d === 0) === yes) { n = x; break; }
      }
      if (!n) return null;
      const c = club();
      const suma = String(n).split("").reduce((a, ch) => a + +ch, 0);
      return {
        text: R.pick([
          `${c} tiene ${fmt(n)} socios en la escuelita y quiere armar ${d} grupos iguales para un torneo. ${R.pick(NOMBRES)} dice: "${fmt(n)} es divisible por ${d}, entran justo". ¿Tiene razón?`,
          `Verdadero o falso: ${fmt(n)} es divisible por ${d}.`,
        ]),
        answer: n % d === 0,
        explain: `Un número ${CRIT[d]}. ${d === 3 || d === 9 ? `Las cifras de ${fmt(n)} suman ${suma}.` : d === 4 ? `Las dos últimas cifras forman ${n % 100}.` : `Revisá las dos condiciones.`} ${n % d === 0 ? "Sí es divisible." : `No es divisible: sobra ${n % d}.`}`,
        winLine: n % d === 0 ? `Sí: ${fmt(n)} : ${d} = ${fmt(n / d)}.` : `Bien visto: sobran ${n % d}.`,
        loseLine: `Aplicá el criterio del ${d} antes de patear.`,
        key: `${n}|${d}`,
      };
    },
  },
  {
    id: "div-pares", topic: "divisibilidad", level: 2, format: "match",
    make() {
      const divs = R.shuffle([2, 3, 5, 9, 4]).slice(0, 3);
      const pairs = [];
      for (const d of divs) {
        let n;
        for (let t = 0; t < 200; t++) {
          const x = d * R.int(Math.ceil(100 / d), Math.floor(999 / d));
          if (divs.filter((e) => x % e === 0).length === 1) { n = x; break; }
        }
        if (!n) return null;
        pairs.push([fmt(n), `divisible por ${d}`]);
      }
      return {
        text: "Uní cada número con el único criterio de esta lista que cumple:",
        pairs, answer: pairs.map((p) => p.join("→")).join(" · "),
        explain: `Criterios: por 2 termina en par; por 3 o por 9 se suman las cifras; por 4 se miran las dos últimas; por 5 termina en 0 o 5.`,
        winLine: "Cada número quedó con su criterio.",
        loseLine: "Probá el criterio de cada divisor con cada número.",
        key: pairs.map((p) => p[0]).join(","),
      };
    },
  },
  // ===== m.c.m. y D.C.M. =====
  {
    id: "mcm-coinciden", topic: "mcm-dcm", level: 2, format: "choice", inputable: true,
    make() {
      let a, b;
      for (let t = 0; t < 200; t++) {
        a = R.int(4, 24); b = R.int(4, 24);
        if (a !== b && gcd(a, b) > 1 && a % b !== 0 && b % a !== 0 && lcm(a, b) <= 120) break;
        a = null;
      }
      if (!a) return null;
      const [p1, p2] = twoNames();
      const [c1, c2] = twoClubs();
      const m = lcm(a, b);
      const ctx = [
        [`${p1} entrena en la escuelita de ${c1} cada ${a} días y ${p2} cada ${b} días. Hoy entrenaron juntos. ¿Dentro de cuántos días vuelven a coincidir?`, `Dentro de ${m} días ${p1} y ${p2} vuelven a cruzarse en la cancha.`],
        [`Un kiosco recibe sobres de figuritas cada ${a} días y álbumes cada ${b} días. Hoy llegaron las dos cosas. ¿Dentro de cuántos días vuelven a llegar juntas?`, `En ${m} días vuelven a llegar sobres y álbumes juntos.`],
        [`En la cancha de ${c1} cortan el pasto cada ${a} días y pintan las líneas cada ${b} días. Hoy se hicieron las dos cosas. ¿Dentro de cuántos días vuelven a coincidir?`, `En ${m} días la cancha queda cortada y pintada el mismo día.`],
      ];
      if (m <= 30) ctx.push([`En un torneo largo, ${c1} juega de local cada ${a} fechas y ${c2} cada ${b} fechas. Hoy los dos fueron locales. ¿Dentro de cuántas fechas vuelve a pasar?`, `En ${m} fechas ${c1} y ${c2} vuelven a ser locales a la vez.`]);
      const [text, win] = R.pick(ctx);
      return {
        text, options: options(m, [a * b, gcd(a, b), a + b, m * 2]), answer: m,
        explain: `Se busca el primer múltiplo común: m.c.m. (${a}; ${b}) = ${m}. Multiplicar ${a} · ${b} = ${a * b} da un múltiplo común, pero no el menor.`,
        winLine: win, loseLine: `Buscá el primer número que esté en la tabla del ${a} y en la del ${b}.`,
        winTitle: R.pick(["¡Coincidieron!", "¡Fecha exacta!"]), loseTitle: "Se desencontraron",
        key: [a, b].sort().join(","),
      };
    },
  },
  {
    id: "dcm-repartir", topic: "mcm-dcm", level: 2, format: "choice", inputable: true,
    make() {
      const g = R.int(3, 12);
      let x, y;
      for (let t = 0; t < 100; t++) {
        x = R.int(2, 7); y = R.int(2, 7);
        if (x !== y && gcd(x, y) === 1) break;
        x = null;
      }
      if (!x) return null;
      const A = g * x, B = g * y, c = club();
      const [text, win] = R.pick([
        [`El DT ${de(equipo(c))} tiene ${A} pecheras naranjas y ${B} verdes. Quiere armar bolsas iguales, la mayor cantidad posible y sin que sobre ninguna. ¿Cuántas bolsas arma?`, `Arma ${g} bolsas con ${x} naranjas y ${y} verdes cada una.`],
        [`Para el torneo de la escuela hay ${A} chicos de 1.º y ${B} de 2.º. Se arman equipos con la misma cantidad de cada año, la mayor cantidad posible y sin que sobre nadie. ¿Cuántos equipos se arman?`, `Salen ${g} equipos, cada uno con ${x} de 1.º y ${y} de 2.º.`],
        [`En el predio de ${c} hay ${A} pelotas y ${B} conos. Se reparten en canastos iguales, la mayor cantidad posible, sin que sobre nada. ¿Cuántos canastos se usan?`, `Son ${g} canastos con ${x} pelotas y ${y} conos.`],
      ]);
      return {
        text, options: options(g, [lcm(A, B), Math.min(A, B), A + B, Math.abs(A - B), g * 2]), answer: g,
        explain: `"La mayor cantidad posible sin que sobre" es el divisor común mayor: D.C.M. (${A}; ${B}) = ${g}.`,
        winLine: win, loseLine: `Tiene que dividir a ${A} y a ${B} a la vez, y ser el más grande.`,
        winTitle: R.pick(["¡Reparto parejo!", "¡No sobró nada!"]), loseTitle: "Ese reparto no cierra",
        key: `${A},${B}`,
      };
    },
  },
  {
    id: "mcm-o-dcm", topic: "mcm-dcm", level: 1, format: "choice",
    make() {
      const c = club();
      const [a, b] = R.pick([[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [12, 18], [9, 12]]).map((v) => v * R.pick([1, 1, 2]));
      const [m, n] = [R.int(2, 9) * 6, R.int(2, 9) * 6];
      if (m === n) return null;
      const casos = [
        [`${cap(equipo(c))} entrena cada ${a} días y otro equipo del club cada ${b}. Hoy coincidieron. ¿Cuándo vuelven a coincidir?`, "m.c.m.", "Buscás cuándo se repite algo a la vez: un múltiplo común."],
        [`Hay ${m} botines y ${n} medias para repartir en bolsas iguales, la mayor cantidad de bolsas posible. ¿Cuántas bolsas?`, "D.C.M.", "Repartir en partes iguales, la mayor cantidad: un divisor común."],
        [`Dos colectivos salen de la cancha de ${c}: uno cada ${a} minutos y otro cada ${b}. Salieron juntos. ¿Cuándo vuelven a salir juntos?`, "m.c.m.", "Eventos que se repiten y coinciden: múltiplo común."],
        [`Se quieren cortar dos cintas de ${m} cm y ${n} cm en pedazos iguales, lo más largos posible, para la bandera de ${c}. ¿Cuánto mide cada pedazo?`, "D.C.M.", "Cortar en partes iguales y lo más grandes posible: divisor común."],
        [`En el estadio de ${c}, una luz titila cada ${a} segundos y otra cada ${b}. Se prendieron juntas. ¿Cuándo vuelven a coincidir?`, "m.c.m.", "Coincidencias en el tiempo: múltiplo común."],
        [`Hay ${m} chicas y ${n} chicos para armar equipos mixtos iguales, la mayor cantidad posible. ¿Cuántos equipos?`, "D.C.M.", "Formar grupos iguales sin que sobre: divisor común."],
      ];
      const [text, ans, why] = R.pick(casos);
      return {
        text: `${text} ¿Qué te sirve para resolverlo?`, options: ["m.c.m.", "D.C.M."], answer: ans,
        explain: why, winLine: `Bien: esto se resuelve con ${ans}.`, loseLine: why,
        winTitle: "¡Herramienta correcta!", loseTitle: "Era la otra herramienta",
        key: text,
      };
    },
  },
  {
    id: "mcm-vf", topic: "mcm-dcm", level: 1, format: "tf",
    make() {
      let a, b;
      for (let t = 0; t < 100; t++) { a = R.int(4, 20); b = R.int(4, 20); if (a !== b && gcd(a, b) > 1 && a % b && b % a) break; a = null; }
      if (!a) return null;
      const isM = Math.random() < 0.5, real = isM ? lcm(a, b) : gcd(a, b);
      const lie = Math.random() < 0.5;
      const shown = lie ? R.pick(isM ? [a * b, gcd(a, b)] : [lcm(a, b), Math.min(a, b)]) : real;
      if (lie && shown === real) return null;
      const name = isM ? "m.c.m." : "D.C.M.";
      return {
        text: `El DT ${de(equipo(club()))} anotó en la pizarra: ${name} (${a}; ${b}) = ${shown}. ¿Es verdad?`,
        answer: !lie,
        explain: `${name} (${a}; ${b}) = ${real}. ${isM ? "Es el menor múltiplo que tienen en común." : "Es el mayor número que divide a los dos."}`,
        winLine: lie ? `Bien visto: el ${name} es ${real}.` : `Sí, ${name} (${a}; ${b}) = ${real}.`, loseLine: isM ? "Buscá el primer múltiplo común." : "Buscá el mayor divisor común.",
        key: `${isM}|${a},${b}|${shown}`,
      };
    },
  },
  // ===== Ecuaciones =====
  {
    id: "ecu-terminos", topic: "ecuaciones", level: 2, format: "input",
    make() {
      const x = R.int(2, 15), a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 9);
      const form = R.int(0, 2);
      let eq, sol = x, steps;
      if (form === 0) {
        const d = a * x + b * c;
        eq = `${a}x + ${b} · ${c} = ${d}`;
        steps = `${a}x + ${b * c} = ${d} → ${a}x = ${d} − ${b * c} = ${d - b * c} → x = ${d - b * c} : ${a} = ${x}`;
      } else if (form === 1) {
        if (a * x <= b * c) return null;
        const d = a * x - b * c;
        eq = `${a}x − ${b} · ${c} = ${d}`;
        steps = `${a}x − ${b * c} = ${d} → ${a}x = ${d} + ${b * c} = ${d + b * c} → x = ${d + b * c} : ${a} = ${x}`;
      } else {
        const xx = a * R.int(2, 12);
        sol = xx;
        const d = xx / a + b * c;
        eq = `x : ${a} + ${b} · ${c} = ${d}`;
        steps = `x : ${a} + ${b * c} = ${d} → x : ${a} = ${d} − ${b * c} = ${d - b * c} → x = ${d - b * c} · ${a} = ${xx}`;
      }
      return {
        kind: "int", text: "Separá en términos y resolvé:", math: eq, answer: sol,
        explain: `Primero se resuelve la cuenta que no tiene x. Después, cada número pasa al otro miembro con la operación contraria. ${steps}.`,
        winLine: `x = ${sol}. Si reemplazás, los dos miembros dan lo mismo.`, loseLine: "Primero la cuenta sin x; después pasá cada número con la operación contraria.",
        key: eq,
      };
    },
  },
  {
    id: "ecu-distributiva", topic: "ecuaciones", level: 3, format: "choice", inputable: true,
    make() {
      const x = R.int(1, 12), a = R.int(2, 9), b = R.int(1, 9);
      const minus = Math.random() < 0.5;
      if (minus && x <= b) return null;
      const inner = minus ? x - b : x + b;
      const d = a * inner;
      const eq = `${a} · (x ${minus ? "−" : "+"} ${b}) = ${d}`;
      const wrong1 = minus ? (d + b) / a : (d - b) / a;
      return {
        text: R.pick(["Resolvé la ecuación:", "¿Cuánto vale x?", "Hallá el valor de x:"]), math: eq,
        options: options(x, [Number.isInteger(wrong1) ? wrong1 : null, minus ? d / a - b : d / a + b, d - a - b, inner, x + 1]),
        answer: x,
        explain: `Distributiva: ${a}x ${minus ? "−" : "+"} ${a * b} = ${d} → ${a}x = ${minus ? d + a * b : d - a * b} → x = ${x}. El ${a} multiplica también al ${b}.`,
        winLine: `x = ${x}: ${a} · (${x} ${minus ? "−" : "+"} ${b}) = ${d}.`, loseLine: `El ${a} multiplica a todo lo que está en el paréntesis.`,
        key: eq,
      };
    },
  },
  {
    id: "ecu-ordenar", topic: "ecuaciones", level: 2, format: "order",
    make() {
      const x = R.int(2, 12), a = R.int(2, 9), b = R.int(2, 6), c = R.int(2, 6);
      const d = a * x + b * c;
      const steps = [
        `Resuelvo ${b} · ${c} = ${b * c}`,
        `Paso ${b * c} restando: ${a}x = ${d} − ${b * c} = ${d - b * c}`,
        `Paso ${a} dividiendo: x = ${d - b * c} : ${a}`,
        `x = ${x}`,
      ];
      return {
        text: `Ordená los pasos para resolver la ecuación del cuaderno de ${R.pick(NOMBRES)}:`, math: `${a}x + ${b} · ${c} = ${d}`,
        steps, answer: steps.join(" → "),
        explain: "Primero se separa en términos y se resuelve la cuenta sin x; después se pasa lo que suma, y por último lo que multiplica.",
        winLine: `Bien ordenado: x = ${x}.`, loseLine: "Lo último que se despeja es lo que está más pegado a la x.",
        key: `${a}x+${b}*${c}=${d}`,
      };
    },
  },
  {
    id: "ecu-error", topic: "ecuaciones", level: 3, format: "error",
    make() {
      const x = R.int(2, 12), a = R.int(2, 9), b = R.int(3, 30);
      const d = a * x + b;
      const bug = R.int(0, 1);
      // Errores típicos: no cambiar la operación al pasar, o dividir antes de restar.
      const steps = bug === 0
        ? [`${a}x + ${b} = ${d}`, `${a}x = ${d} + ${b}`, `${a}x = ${d + b}`, `x = ${fmt((d + b) / a, Number.isInteger((d + b) / a) ? undefined : 2)}`]
        : [`${a}x + ${b} = ${d}`, `x + ${b} = ${d} : ${a}`, `x + ${b} = ${fmt(d / a, Number.isInteger(d / a) ? undefined : 2)}`, `x = ${fmt(d / a - b, Number.isInteger(d / a - b) ? undefined : 2)}`];
      return {
        text: `${R.pick(NOMBRES)} resolvió esta ecuación y le dio mal. Tocá el primer paso donde se equivocó:`,
        steps, wrongIndex: 1, answer: steps[1],
        explain: bug === 0
          ? `El ${b} está sumando, así que pasa restando: ${a}x = ${d} − ${b} = ${d - b}, y x = ${x}.`
          : `No se puede dividir por ${a} antes de pasar el ${b}: primero ${a}x = ${d} − ${b} = ${d - b}, y después x = ${x}.`,
        winLine: `¡Lo encontraste! Bien resuelta da x = ${x}.`, loseLine: "Mirá cómo pasó cada número al otro miembro.",
        key: `${a}x+${b}=${d}|${bug}`,
      };
    },
  },
  // ===== Planteo =====
  {
    id: "ecu-planteo", topic: "planteo", level: 3, format: "choice",
    make() {
      const [p1, p2] = twoNames();
      const x = R.int(2, 12), k = R.pick([2, 3, 4]), b = R.int(1, 9);
      if (k === b) return null;
      const veces = { 2: "el doble", 3: "el triple", 4: "el cuádruple" }[k];
      const tipo = R.int(0, 1);
      const c = club();
      let total, correct, wrongs, text;
      if (tipo === 0) {
        total = k * x + b;
        correct = `${k} · x + ${b} = ${total}`;
        wrongs = [[`${k} · (x + ${b}) = ${total}`, (v) => k * (v + b)], [`x + ${k} · ${b} = ${total}`, (v) => v + k * b], [`x : ${k} + ${b} = ${total}`, (v) => v / k + b], [`${k} · x − ${b} = ${total}`, (v) => k * v - b]];
        text = R.pick([
          `En el torneo de la escuelita de ${c}, ${p1} hizo ${veces} de goles que ${p2}, más ${b}. ${p1} hizo ${total} goles. Si x son los goles de ${p2}, ¿qué ecuación sirve?`,
          `${p1} juntó ${veces} de figuritas de ${c} que ${p2}, y además le regalaron ${b}. Ahora tiene ${total}. Si x son las de ${p2}, ¿qué ecuación lo representa?`,
          `${p1} dio ${veces} de pases que ${p2} y ${b} más. En total dio ${total}. Si x son los pases de ${p2}, ¿cuál es la ecuación?`,
        ]);
      } else {
        total = k * (x + b);
        correct = `${k} · (x + ${b}) = ${total}`;
        wrongs = [[`${k} · x + ${b} = ${total}`, (v) => k * v + b], [`x + ${b} · ${k} = ${total}`, (v) => v + b * k], [`x : ${k} + ${b} = ${total}`, (v) => v / k + b], [`(x + ${k}) · ${b} = ${total}`, (v) => (v + k) * b]];
        text = R.pick([
          `${p2} tenía x pelotas y le regalaron ${b}. ${p1} tiene ${veces} de lo que tiene ahora ${p2}: ${total} pelotas. ¿Qué ecuación lo representa?`,
          `${cap(veces)} de la suma entre los goles de ${p2} (x) y ${b} es igual a ${total}. ¿Cuál es la ecuación?`,
          `${p2} tenía x figuritas de ${c} y consiguió ${b} más. ${p1} tiene ${veces} de esa cantidad: ${total}. ¿Qué ecuación sirve?`,
        ]);
      }
      const valid = wrongs.filter(([, f]) => Math.abs(f(x) - total) > 1e-9).map(([t]) => t);
      return {
        text, options: options(correct, R.shuffle(valid)), answer: correct,
        explain: `Leé con cuidado qué se multiplica: ${tipo === 0 ? `primero ${veces} de x, y después se suma ${b}` : `${veces} de toda la suma (x + ${b}), por eso va entre paréntesis`}. Resolviendo: x = ${x}.`,
        winLine: `Ecuación bien planteada. Si la resolvés, x = ${x}.`, loseLine: tipo === 0 ? `Primero ${veces} de x; el ${b} se suma después.` : `Es ${veces} de toda la suma: va entre paréntesis.`,
        key: `${tipo}|${correct}`,
      };
    },
  },
  {
    id: "planteo-coloquial", topic: "planteo", level: 1, format: "match",
    make() {
      const n = R.int(2, 9), m = R.int(2, 9);
      if (n === m) return null;
      const items = R.shuffle([
        [`El doble de x, más ${n}`, `2 · x + ${n}`],
        [`El doble de la suma de x y ${n}`, `2 · (x + ${n})`],
        [`La mitad de x, menos ${m}`, `x : 2 − ${m}`],
        [`El siguiente de x`, `x + 1`],
        [`El triple de x`, `3 · x`],
        [`La tercera parte de x`, `x : 3`],
      ]).slice(0, 3);
      return {
        text: "Uní cada frase con su expresión en lenguaje simbólico:",
        pairs: items, answer: items.map((p) => p.join("→")).join(" · "),
        explain: "\"Doble de la suma\" lleva paréntesis; \"el doble de x, más\" no. \"La mitad\" es dividir por 2.",
        winLine: "Traducción perfecta al lenguaje simbólico.", loseLine: "Fijate si la frase habla de toda una suma (paréntesis) o solo de x.",
        key: items.map((p) => p[1]).join(","),
      };
    },
  },
  // ===== Fracciones =====
  {
    id: "frac-combinado", topic: "fracciones", level: 2, format: "input",
    make() {
      const fr = () => {
        const d = R.int(2, 6);
        let n = R.int(1, d * 2 - 1);
        while (gcd(n, d) !== 1) n = R.int(1, d * 2 - 1);
        return new Frac(n, d);
      };
      const A = fr(), B = fr(), C = fr();
      const op = R.int(0, 2);
      let expr, res, wrongLR;
      if (op === 0) { expr = `${A} + ${B} · ${C}`; res = A.add(B.mul(C)); wrongLR = A.add(B).mul(C); }
      else if (op === 1) { expr = `${A} − ${B} : ${C}`; res = A.sub(B.div(C)); wrongLR = A.sub(B).div(C); }
      else { expr = `(${A} + ${B}) · ${C}`; res = A.add(B).mul(C); wrongLR = A.add(B.mul(C)); }
      if (res.n <= 0 || res.d > 36 || res.n > 99 || res.eq(wrongLR)) return null;
      const steps = op === 0 ? `${B} · ${C} = ${B.mul(C)} → ${A} + ${B.mul(C)} = ${res}`
        : op === 1 ? `${B} : ${C} = ${B.div(C)} → ${A} − ${B.div(C)} = ${res}`
        : `${A} + ${B} = ${A.add(B)} → ${A.add(B)} · ${C} = ${res}`;
      return {
        kind: "frac", text: R.pick(["Resolvé y escribí el resultado como fracción irreducible:", "Calculá (separá en términos):", "Resolvé el cálculo combinado:"]),
        math: expr, answer: res.toString(), wrongHint: wrongLR.toString(),
        explain: `${op === 2 ? "Primero el paréntesis" : "Primero se separa en términos: la multiplicación o división va antes que la suma o resta"}. ${steps}.`,
        winLine: `Da ${res}. ${op === 2 ? "Respetaste el paréntesis." : "Separaste bien en términos."}`, loseLine: op === 2 ? "Primero lo que está entre paréntesis." : "La multiplicación o división se resuelve antes que la suma o resta.",
        key: expr,
      };
    },
  },
  {
    id: "frac-problema", topic: "fracciones", level: 2, format: "choice",
    make() {
      const [d1, d2] = R.pick([[2, 3], [2, 5], [3, 4], [4, 5], [3, 5], [2, 6], [4, 6], [3, 8], [4, 8], [5, 10]]);
      const A = new Frac(R.int(1, d1 - 1), d1), B = new Frac(R.int(1, d2 - 1), d2);
      const rest = new Frac(1).sub(A).sub(B);
      if (rest.n <= 0) return null;
      const c = club(), who = R.pick(NOMBRES), L = lcm(A.d, B.d);
      const ctx = R.pick([
        { base: `En un campeonato, ${equipo(c)} ganó ${A} de los partidos, empató ${B} y el resto fueron derrotas.`, range: [6, 38], total: (n) => `Si jugó ${n} partidos`, q: "¿cuántos perdió?", fq: "¿Qué fracción de los partidos perdió?", win: (v) => `Fueron ${v} derrotas; el resto, puntos.` },
        { base: `Del álbum de figuritas, ${who} pegó ${A} en marzo, ${B} en abril y le faltan las demás.`, range: [300, 900], total: (n) => `Si el álbum tiene ${fmt(n)} figuritas`, q: "¿cuántas le faltan?", fq: "¿Qué fracción del álbum le falta?", win: (v) => `Le faltan ${v}: ¡a cambiar repetidas!` },
        { base: `De la plata que juntó la cooperadora de la escuelita de ${c}, ${A} fue para pelotas, ${B} para redes y el resto para camisetas.`, range: [20000, 150000], step: 1000, total: (n) => `Si juntaron ${money(n)}`, q: "¿cuánta plata fue para camisetas?", fq: "¿Qué fracción fue para camisetas?", money: true, win: (v) => `Para camisetas quedaron ${v}.` },
      ]);
      const unitN = L * (ctx.step ?? 1);
      const kMin = Math.ceil(ctx.range[0] / unitN), kMax = Math.floor(ctx.range[1] / unitN);
      if (kMax < kMin) return null;
      const N = unitN * R.int(kMin, kMax);
      if (Math.random() < 0.5) {
        const ans = rest.mul(new Frac(N));
        if (!ans.isInt) return null;
        return {
          format: "input", kind: "int", prefix: ctx.money ? "$" : undefined,
          text: `${ctx.base} ${ctx.total(N)}, ${ctx.q}`, answer: ans.n,
          explain: `El resto es 1 − ${A} − ${B} = ${rest} del total. Y ${rest} de ${fmt(N)} es ${fmt(N)} : ${rest.d} · ${rest.n} = ${fmt(ans.n)}.`,
          winLine: ctx.win(ctx.money ? money(ans.n) : fmt(ans.n)), loseLine: `Primero averiguá qué fracción es el resto: 1 − ${A} − ${B}.`,
          key: `${A}|${B}|${N}`,
        };
      }
      return {
        text: `${ctx.base} ${ctx.fq}`,
        options: options(rest.toString(), [A.add(B).toString(), `${A.n + B.n}/${A.d + B.d}`, new Frac(1).sub(A).toString(), new Frac(1).sub(B).toString()]),
        answer: rest.toString(),
        explain: `Todo el total es 1 entero. 1 − ${A} − ${B} = ${rest}.`,
        winLine: `Es ${rest} del total.`, loseLine: "Todo el total es 1 entero: restale las dos partes.",
        key: `${A}|${B}`,
      };
    },
  },
  {
    id: "frac-recta", topic: "fracciones", level: 1, format: "line",
    make() {
      const d = R.pick([2, 3, 4, 5, 6, 8, 10]);
      const max = d <= 3 ? 3 : d <= 4 ? 2 : 1;
      let n = R.int(1, d * max - 1);
      while (n % d === 0) n = R.int(1, d * max - 1);
      const c = club();
      return {
        text: R.pick([
          `La cancha de ${c} se dividió en partes iguales para un ejercicio. Tocá dónde va ${n}/${d}:`,
          `En la recta, cada salto es 1/${d}. Ubicá ${n}/${d}:`,
          `El preparador físico marcó conos cada 1/${d} de vuelta. ¿En qué cono está ${n}/${d}?`,
        ]),
        line: { d, max }, answer: n,
        explain: `Cada entero se divide en ${d} partes iguales. ${n}/${d} son ${n} ${n === 1 ? "salto" : "saltos"} de 1/${d} desde el 0${n > d ? ` (pasa el 1 por ${n - d}/${d})` : ""}.`,
        winLine: `${n}/${d} quedó en su lugar.`, loseLine: `Contá saltos de 1/${d} desde el 0.`,
        key: `${n}/${d}`,
      };
    },
  },
  // ===== Decimales =====
  {
    id: "dec-fraccion", topic: "decimales", level: 1, format: "choice",
    make() {
      const d = R.pick([2, 4, 5, 8, 10, 20, 25, 50]);
      let n = R.int(1, d * 2);
      while (gcd(n, d) !== 1 || n % d === 0) n = R.int(1, d * 2);
      const val = n / d;
      const dec = (val.toString().split(".")[1] || "").length;
      const right = fmt(val, dec);
      const ctx = R.pick([
        `En la escuelita de ${club()}, la práctica de pases duró ${n}/${d} ${n < d ? "de hora" : "horas"}.`,
        `En la entrada en calor, ${R.pick(NOMBRES)} corrió ${n}/${d} km.`,
        `El bidón de agua del equipo tenía ${n}/${d} ${n < d ? "de litro" : "litros"}.`,
      ]);
      return {
        text: `${ctx} ¿Qué expresión decimal es ${n}/${d}?`,
        options: options(right, [`${n},${d}`, fmt(d / n, 2), fmt(val * 10, Math.max(0, dec - 1)), fmt(val / 10, dec + 1)]),
        answer: right,
        explain: `Se divide el numerador por el denominador: ${n} : ${d} = ${right}.`,
        winLine: `${n}/${d} = ${right}.`, loseLine: `Dividí ${n} por ${d}: no se escribe "${n},${d}".`,
        key: `${n}/${d}`,
      };
    },
  },
  {
    id: "dec-pares", topic: "decimales", level: 2, format: "match",
    make() {
      const pool = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 8], [3, 8], [7, 4], [3, 2], [9, 10], [7, 20], [6, 25]];
      const picks = R.shuffle(pool).slice(0, 4);
      const vals = picks.map(([n, d]) => n / d);
      if (new Set(vals).size < 4) return null;
      const pairs = picks.map(([n, d]) => {
        const v = n / d, dec = (v.toString().split(".")[1] || "").length;
        return [`${n}/${d}`, fmt(v, dec)];
      });
      return {
        text: "Uní cada fracción con su expresión decimal:", pairs,
        answer: pairs.map((p) => p.join("→")).join(" · "),
        explain: "Para pasar de fracción a decimal se divide el numerador por el denominador.",
        winLine: "Todas las fracciones encontraron su decimal.", loseLine: "Dividí numerador por denominador para cada una.",
        key: pairs.map((p) => p[0]).join(","),
      };
    },
  },
  {
    id: "planteo-resolver", topic: "planteo", level: 2, format: "input",
    make() {
      const c = club(), eq = equipo(c);
      const [p1, p2] = dosNombresPara(eq);
      const x = R.int(3, 15), k = R.pick([2, 3, 4]), b = R.int(2, 12);
      const veces = { 2: "el doble", 3: "el triple", 4: "el cuádruple" }[k];
      const resta = Math.random() < 0.5;
      if (resta && k * x <= b) return null;
      const total = resta ? k * x - b : k * x + b;
      const text = R.pick([
        `${p1} tiene ${veces} de figuritas de ${c} que ${p2}, ${resta ? `menos ${b}` : `más ${b}`}. Si ${p1} tiene ${total}, ¿cuántas tiene ${p2}?`,
        `En la temporada ${de(eq)}, ${p1} hizo ${veces} de goles que ${p2}, ${resta ? `menos ${b}` : `más ${b}`}. ${p1} hizo ${total}. ¿Cuántos goles hizo ${p2}?`,
      ]);
      return {
        kind: "int", text, answer: x,
        explain: `Planteo: ${k} · x ${resta ? "−" : "+"} ${b} = ${total} → ${k} · x = ${resta ? total + b : total - b} → x = ${x}.`,
        winLine: `${p2} tiene ${x}: ${k} · ${x} ${resta ? "−" : "+"} ${b} = ${total}.`, loseLine: `Planteá ${k} · x ${resta ? "−" : "+"} ${b} = ${total} y despejá.`,
        key: `${k}|${b}|${total}|${resta}`,
      };
    },
  },
  {
    id: "frac-vf", topic: "fracciones", level: 1, format: "tf",
    make() {
      const fr = () => { const d = R.int(2, 7); let n = R.int(1, d - 1); while (gcd(n, d) !== 1) n = R.int(1, d - 1); return new Frac(n, d); };
      const A = fr(), B = fr();
      if (A.d === B.d) return null;
      const right = A.add(B);
      const lie = Math.random() < 0.5;
      const shown = lie ? `${A.n + B.n}/${A.d + B.d}` : right.toString();
      if (lie && fracVal(shown) === fracVal(right.toString())) return null;
      return {
        text: `${R.pick(NOMBRES)} anotó en la pizarra del vestuario: ${A} + ${B} = ${shown}. ¿Está bien?`,
        answer: !lie,
        explain: `Para sumar fracciones con distinto denominador se busca un denominador común: ${A} + ${B} = ${right}. ${lie ? "No se suman numeradores con numeradores y denominadores con denominadores." : ""}`,
        winLine: lie ? `Bien visto: da ${right}.` : `Sí: ${A} + ${B} = ${right}.`, loseLine: "Para sumar hace falta denominador común.",
        key: `${A}+${B}|${shown}`,
      };
    },
  },
  {
    id: "dec-ordenar", topic: "decimales", level: 2, format: "order",
    make() {
      const base = R.int(0, 3);
      const set = new Set();
      while (set.size < 4) set.add(base + R.pick([R.int(1, 9) / 10, R.int(1, 99) / 100, R.int(10, 99) / 100]));
      const vals = [...set].sort((a, b) => a - b);
      const txt = vals.map((v) => fmt(v, (v.toFixed(2).endsWith("0") ? 1 : 2)));
      if (new Set(txt).size < 4) return null;
      const who = R.pick(NOMBRES);
      return {
        text: R.pick([`Tiempos de reacción de ${who} en segundos. Ordenalos de menor a mayor:`, `Distancias (en km) que corrieron en la práctica. Ordenalas de menor a mayor:`]),
        steps: txt, answer: txt.join(" < "),
        explain: "Para comparar decimales, primero la parte entera; si es igual, se comparan los décimos, después los centésimos. Ayuda completar con ceros: 0,5 = 0,50.",
        winLine: `Bien ordenado: ${txt.join(" < ")}.`, loseLine: "Completá con ceros para comparar: 0,5 = 0,50.",
        winTitle: "¡Podio bien armado!", loseTitle: "Se mezcló el podio",
        key: txt.join(","),
      };
    },
  },
  {
    id: "dec-a-fraccion", topic: "decimales", level: 2, format: "input",
    make() {
      const d = R.pick([2, 4, 5, 10, 20, 25]);
      let n = R.int(1, d * 2);
      while (gcd(n, d) !== 1 || n % d === 0) n = R.int(1, d * 2);
      const v = n / d, dec = (v.toString().split(".")[1] || "").length;
      const dv = fmt(v, dec);
      return {
        kind: "frac", text: `El bidón de ${R.pick(CLUBES)} tiene ${dv} litros. Escribí ${dv} como fracción irreducible:`, answer: `${n}/${d}`,
        explain: `${dv} = ${Math.round(v * 10 ** dec)}/${10 ** dec}, y simplificando queda ${n}/${d}.`,
        winLine: `${dv} = ${n}/${d}.`, loseLine: `Escribilo sobre ${10 ** dec} y simplificá.`,
        key: `${n}/${d}`,
      };
    },
  },
  // ===== Porcentaje =====
  {
    id: "porc-descuento", topic: "porcentaje", level: 2, format: "choice", inputable: true, money: true,
    make() {
      const item = R.pick(Object.keys(PRECIOS));
      const [lo, hi] = PRECIOS[item];
      const P = R.int(lo, hi) * 1000;
      const p = R.pick([10, 15, 20, 25, 30, 40]);
      const desc = (P * p) / 100;
      if (!Number.isInteger(desc)) return null;
      const pay = P - desc, c = club();
      const nombre = { camiseta: `la camiseta alternativa de ${c}`, botines: "unos botines", entrada: `una entrada para ver a ${c}`, pelota: "una pelota número 5" }[item];
      return {
        text: R.pick([
          `${cap(nombre)} cuesta ${money(P)} y tiene ${p} % de descuento. ¿Cuánto pagás?`,
          `En una tienda de deportes, ${nombre} sale ${money(P)}. Pagando en efectivo te hacen ${p} % de descuento. ¿Cuánto pagás en efectivo?`,
          `${R.pick(NOMBRES)} quiere comprar ${nombre} de ${money(P)}. Si le descuentan el ${p} %, ¿cuánto paga?`,
        ]),
        options: options(money(pay), [money(desc), money(P + desc), money(P - p), money(P - p * 100)]),
        answer: money(pay), numeric: pay,
        explain: `El ${p} % de ${money(P)} es ${money(P)} · ${p} : 100 = ${money(desc)}. Eso es lo que te descuentan: ${money(P)} − ${money(desc)} = ${money(pay)}.`,
        winLine: `Pagás ${money(pay)} y te ahorrás ${money(desc)}.`, loseLine: "Calculá el descuento y después restalo del precio.",
        key: `${item}|${P}|${p}`,
      };
    },
  },
  {
    id: "porc-efectividad", topic: "porcentaje", level: 2, format: "input",
    make() {
      const N = R.pick([10, 20, 25]);
      const c = club(), eq = equipo(c), name = nombrePara(eq);
      const kind = R.int(0, 2);
      const [lo, hi] = kind === 0 ? [0.5, 0.95] : kind === 1 ? [0.1, 0.45] : [0.2, 0.7];
      const M = R.int(Math.ceil(N * lo), Math.floor(N * hi));
      const pct = (M * 100) / N;
      if (!Number.isInteger(pct)) return null;
      const text = [
        `En la práctica ${de(eq)}, ${name}, que juega de 9, pateó ${N} penales y convirtió ${M}. ¿Qué porcentaje convirtió?`,
        `En la práctica ${de(eq)}, ${name}, que ataja, enfrentó ${N} penales y atajó ${M}. ¿Qué porcentaje atajó?`,
        `En el entrenamiento ${de(eq)}, ${name} tiró ${N} tiros libres y metió ${M}. ¿Qué porcentaje metió?`,
      ][kind];
      return {
        kind: "int", suffix: "%", text, answer: pct,
        explain: `${M} de ${N} es la fracción ${M}/${N}. Para pasarla a porcentaje: ${M} : ${N} · 100 = ${pct} %.`,
        winLine: `${M} de ${N} es el ${pct} %. ${kind === 1 ? "¡Arquera o arquero de selección!" : "¡Efectividad de crack!"}`, loseLine: `Hacé ${M} : ${N} y multiplicá por 100.`,
        key: `${N}|${M}|${kind}`,
      };
    },
  },
  {
    id: "porc-vf", topic: "porcentaje", level: 1, format: "tf",
    make() {
      const P = R.int(10, 90) * 1000, p = R.pick([10, 20, 25, 50]);
      const pay = P - (P * p) / 100;
      const lie = Math.random() < 0.5;
      const shown = lie ? R.pick([(P * p) / 100, P - p * 100, P + (P * p) / 100]) : pay;
      if (lie && shown === pay) return null;
      const c = club();
      return {
        text: `En la tienda de ${c}, un buzo de ${money(P)} tiene ${p} % de descuento. El cartel dice que queda en ${money(shown)}. ¿Es verdad?`,
        answer: !lie,
        explain: `El ${p} % de ${money(P)} es ${money((P * p) / 100)}. Precio final: ${money(P)} − ${money((P * p) / 100)} = ${money(pay)}.`,
        winLine: lie ? `Bien visto: en realidad queda en ${money(pay)}.` : `Sí, queda en ${money(pay)}.`, loseLine: "Calculá el descuento y restalo antes de confiar en el cartel.",
        key: `${P}|${p}|${shown}`,
      };
    },
  },
];

const CRIT = {
  2: "es divisible por 2 si termina en cifra par",
  3: "es divisible por 3 si la suma de sus cifras es múltiplo de 3",
  4: "es divisible por 4 si sus dos últimas cifras forman un múltiplo de 4",
  5: "es divisible por 5 si termina en 0 o 5",
  6: "es divisible por 6 si es divisible por 2 y por 3 a la vez",
  9: "es divisible por 9 si la suma de sus cifras es múltiplo de 9",
};

// El camino: cada tema es un torneo de 3 fechas y ganarlo es ascender.
const TOPICS = [
  { id: "divisibilidad", title: "Divisibilidad", unit: 1, division: "Primera D" },
  { id: "mcm-dcm", title: "m.c.m. y D.C.M.", unit: 1, division: "Primera C" },
  { id: "ecuaciones", title: "Ecuaciones", unit: 1, division: "Primera B" },
  { id: "planteo", title: "Plantear la ecuación", unit: 1, division: "Primera Nacional" },
  { id: "fracciones", title: "Fracciones", unit: 2, division: "Liga Profesional" },
  { id: "decimales", title: "Expresiones decimales", unit: 2, division: "Copa Libertadores" },
  { id: "porcentaje", title: "Porcentaje", unit: 2, division: "Mundial de Clubes" },
];

/** Genera un problema válido y no visto antes. */
function generate(tpl, seen = new Set(), tries = 60, wantFormat) {
  for (let i = 0; i < tries; i++) {
    const p = tpl.make();
    if (!p) continue;
    let format = p.format ?? tpl.format;
    // Las de opción múltiple con respuesta numérica pueden jugarse escribiendo el número.
    if (tpl.inputable && wantFormat === "input") {
      format = "input";
      p.kind = "int";
      if (tpl.money) { p.prefix = "$"; p.inputAnswer = p.numeric; }
    }
    if (format === "choice" && (!p.options || !p.options.map(String).includes(String(p.answer)))) continue;
    const fp = `${tpl.id}|${p.key}`;
    if (seen.has(fp)) continue;
    const voz = VOZ[tpl.topic];
    return {
      ...p, format, id: fp, tpl: tpl.id, topic: tpl.topic, level: tpl.level,
      winTitle: p.winTitle ?? R.pick(TITULOS[tpl.id]?.[0] ?? voz.win), loseTitle: p.loseTitle ?? R.pick(TITULOS[tpl.id]?.[1] ?? voz.lose),
    };
  }
  return null;
}

/**
 * Arma una lección variada: no repite formato seguido, máximo 2 de opción múltiple,
 * arranca con un problema de nivel 1 (precalentamiento) y termina con el más difícil (cierre).
 */
function buildMix(tpls, size, seen) {
  const pool = [];
  for (let round = 0; round < 3; round++) {
    for (const t of R.shuffle(tpls)) {
      // Las de opción múltiple con respuesta numérica entran también como "escribí el número".
      for (const want of t.inputable ? [undefined, "input"] : [undefined]) {
        const p = generate(t, seen, 60, want);
        if (p && !pool.some((q) => q.id === p.id && q.format === p.format)) pool.push(p);
      }
    }
  }
  const out = [];
  const count = (f) => out.filter((p) => p.format === f).length;
  const warm = pool.filter((p) => p.level === 1);
  if (warm.length) out.push(warm[0]);
  while (out.length < size) {
    const prev = out[out.length - 1]?.format;
    const prev2 = out[out.length - 2]?.format;
    const left = pool.filter((p) => !out.includes(p));
    if (!left.length) break;
    const score = (p) =>
      (p.format === prev ? 100 : 0) + (p.format === prev && p.format === prev2 ? 1000 : 0) +
      (p.format === "choice" && count("choice") >= 2 ? 50 : 0) + (out.some((o) => o.format === p.format) ? 10 : 0) +
      (out.some((o) => o.tpl === p.tpl) ? 5 : 0) + (out.some((o) => o.id === p.id) ? 10000 : 0);
    out.push(left.reduce((best, p) => (score(p) < score(best) ? p : best), left[0]));
  }
  // El más difícil va al final, para que el cierre sea el pico.
  const hardest = out.slice(1).reduce((m, p, i) => (p.level > m.p.level ? { p, i: i + 1 } : m), { p: out[out.length - 1], i: out.length - 1 });
  if (hardest.i !== out.length - 1 && out[out.length - 2]?.format !== hardest.p.format) {
    out.splice(hardest.i, 1);
    out.push(hardest.p);
  }
  return out;
}

if (typeof module !== "undefined") module.exports = { R, TEMPLATES, TOPICS, generate, buildMix, fracVal, Frac, gcd, lcm, fmt, sonRivales, CLUBES };
