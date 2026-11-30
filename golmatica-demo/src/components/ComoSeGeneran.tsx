"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TEMPLATES, generate, type Problema } from "@/lib/motor/gen";
import { topicOf } from "@/lib/juego/juego";
import { Encabezado } from "./Encabezado";
import { Tx } from "./Tx";

const FMT = { choice: "Opción múltiple", input: "Escribir", tf: "Verdadero o falso", order: "Ordenar pasos", error: "Encontrar el error", match: "Unir", line: "Recta numérica" };

/** Para adultos: muestra cada plantilla con dos problemas recién generados. */
export function ComoSeGeneran() {
  const [tanda, setTanda] = useState<Problema[][] | null>(null);
  const otra = () => { setTanda(TEMPLATES.map((t) => [0, 1].map(() => generate(t)).filter((p): p is Problema => !!p))); window.scrollTo(0, 0); };
  useEffect(otra, []);

  return (
    <div className="app">
      <Encabezado />
      <div style={{ maxWidth: 820, margin: "0 auto 32px" }}>
        <div className="card">
          <h2>Cómo se generan los problemas</h2>
          <p>{TEMPLATES.length} plantillas en 7 formatos. Cada una elige números nuevos dentro de rangos fijos, arma el enunciado con clubes reales (sin cruzar rivales clásicos) y calcula la respuesta. Cada problema trae su propio mensaje de acierto y de error, que habla de lo que pasó en ese problema.</p>
          <p>Cada lección: arranca con uno fácil, nunca repite formato seguido, tiene como máximo 2 de opción múltiple y termina con el más difícil.</p>
          <p>Verificación: 400 problemas por plantilla, cada respuesta recalculada por otro camino, sin errores.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
            <button className="btn" data-act="otra" onClick={otra}>Otra tanda</button>
            <Link className="btn ghost" data-act="home" href="/">Volver</Link>
          </div>
        </div>
        <div className="card" style={{ marginTop: 16 }}>
          {tanda && TEMPLATES.map((t, k) => (
            <div className="tpl" key={t.id}>
              <h3>{topicOf(t.topic)!.title} <small>· {FMT[t.format]}{t.inputable ? " o escribir" : ""} · nivel {t.level}</small></h3>
              {tanda[k].map((p, i) => (
                <div className="ex" key={i}>
                  <Tx s={p.text} /> {p.math && <b><Tx s={p.math} /></b>}<br />
                  {p.options && <><small>Opciones: {p.options.map((o, x) => <span key={x}>{x > 0 && " · "}<Tx s={o} /></span>)}</small><br /></>}
                  {p.steps && <><small>Pasos: {p.steps.map((s, x) => <span key={x}>{x > 0 && " → "}<Tx s={s} /></span>)}</small><br /></>}
                  {p.pairs && <><small>{p.pairs.map((q, x) => <span key={x}>{x > 0 && " · "}<Tx s={q.join(" → ")} /></span>)}</small><br /></>}
                  <span className="ans">→ {p.format === "tf" ? (p.answer ? "Verdadero" : "Falso") : p.format === "line" ? <Tx s={`${p.answer}/${p.line!.d}`} /> : p.format === "error" ? `paso ${p.wrongIndex! + 1}` : <Tx s={String(p.answer)} />}</span>
                  <br /><small>✔ {p.winTitle} <Tx s={p.winLine} /> · ✘ {p.loseTitle} <Tx s={p.loseLine} /></small>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
