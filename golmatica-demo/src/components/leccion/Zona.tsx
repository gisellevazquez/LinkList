"use client";
import type { Juego, Leccion, ProblemaEnJuego } from "@/lib/juego/juego";
import { Tx } from "../Tx";

/** La zona de respuesta de cada formato. Los atributos data-* son los que usan las pruebas automáticas. */
export function Zona({ p, L, j }: { p: ProblemaEnJuego; L: Leccion; j: Juego }) {
  const a = !!L.answered;
  const cls = (base: string, esCorrecta: boolean, i: number | boolean) => {
    let c = base;
    if (a) { if (esCorrecta) c += " right"; else if (i === L.picked) c += " wrong"; }
    else if (i === L.picked) c += " sel";
    return c;
  };

  switch (p.format) {
    case "choice":
      return (
        <div className="opts">
          {p.options!.map((o, i) => (
            <button key={i} className={cls("opt", String(o) === String(p.answer), i)} data-pick={i} disabled={a} onClick={() => j.elegir(i)}><Tx s={o} /></button>
          ))}
        </div>
      );
    case "tf":
      return (
        <div className="tf">
          {[true, false].map((v) => (
            <button key={String(v)} className={cls("opt", v === p.answer, v)} data-pick={String(v)} disabled={a} onClick={() => j.elegir(v)}>{v ? "Verdadero" : "Falso"}</button>
          ))}
        </div>
      );
    case "input":
      if (p.kind === "frac")
        return (
          <div className="answer">
            <span className="unit">=</span>
            <span className="fin">
              <input id="num" inputMode="numeric" aria-label="Numerador" autoComplete="off" value={L.typed.num} disabled={a} onChange={(e) => j.escribir("num", e.target.value)} />
              <hr />
              <input id="den" inputMode="numeric" aria-label="Denominador" autoComplete="off" value={L.typed.den} disabled={a} onChange={(e) => j.escribir("den", e.target.value)} />
            </span>
          </div>
        );
      return (
        <div className="answer">
          {p.prefix && <span className="unit">{p.prefix}</span>}
          <input id="num" inputMode="decimal" aria-label="Tu respuesta" autoComplete="off" value={L.typed.num} disabled={a} onChange={(e) => j.escribir("num", e.target.value)} />
          {p.suffix && <span className="unit">{p.suffix}</span>}
        </div>
      );
    case "error":
      return (
        <div className="steps">
          {p.steps!.map((s, i) => (
            <div className="step" key={i}>
              <span className="n px">{i + 1}</span>
              <button className={cls("opt", i === p.wrongIndex, i) + " full"} data-pick={i} disabled={a} onClick={() => j.elegir(i)}
                style={{ fontFamily: "'Press Start 2P',monospace", fontSize: 13, lineHeight: 1.8 }}><Tx s={s} /></button>
            </div>
          ))}
        </div>
      );
    case "order": {
      const placed = L.order, steps = p.steps!;
      const left = p.shuffled!.filter((i) => !placed.includes(i));
      return (
        <>
          <div className="steps">
            {steps.map((_, i) => {
              const idx = placed[i];
              if (idx === undefined)
                return <div className="step" key={i}><span className="n px">{i + 1}</span><div className="slot full">{i === placed.length ? "Tocá el paso que va acá" : ""}</div></div>;
              const c = a ? (idx === i ? "chip right" : "chip wrong") : "chip sel";
              return (
                <div className="step" key={i}>
                  <span className="n px">{i + 1}</span>
                  <button className={`${c} full`} data-unplace={i} disabled={a} onClick={() => j.sacar(i)}><Tx s={steps[idx]} /></button>
                </div>
              );
            })}
          </div>
          {!a && (
            <div className="order-pick">
              {left.map((i) => <button key={i} className="chip" data-place={i} onClick={() => j.ubicar(i)}><Tx s={steps[i]} /></button>)}
            </div>
          )}
        </>
      );
    }
    case "match": {
      const m = L.match, pairs = p.pairs!;
      const cell = (side: "l" | "r", i: number, txt: string) => {
        const done = m.done.includes(i), sel = side === "l" ? m.l === i : m.r === i, bad = m.bad && m.bad[side] === i;
        return (
          <button key={i} className={`chip ${done ? "done" : bad ? "wrong shake" : sel ? "sel" : ""}`} data-m={`${side}${i}`} disabled={done || a} onClick={() => j.unir(side, i)}>
            <Tx s={txt} />
          </button>
        );
      };
      return (
        <div className="match">
          <div className="col">{p.lo!.map((i) => cell("l", i, pairs[i][0]))}</div>
          <div className="col">{p.ro!.map((i) => cell("r", i, pairs[i][1]))}</div>
        </div>
      );
    }
    case "line": {
      const { d, max } = p.line!, n = d * max;
      return (
        <div className="line">
          <div className="rail" />
          <div className="ticks" style={{ gridTemplateColumns: `repeat(${n + 1},minmax(0,1fr))` }}>
            {Array.from({ length: n + 1 }, (_, i) => {
              const isInt = i % d === 0;
              return (
                <button key={i} className={cls(`tick${isInt ? " int" : ""}`, i === p.answer, i)} data-pick={i} disabled={a || isInt}
                  aria-label={isInt ? String(i / d) : `${i}/${d}`} onClick={() => j.elegir(i)}>
                  <i />{isInt && <b className="px">{i / d}</b>}
                </button>
              );
            })}
          </div>
        </div>
      );
    }
  }
}
