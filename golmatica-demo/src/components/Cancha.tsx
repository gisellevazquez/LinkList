"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { TOPICS, type Tema } from "@/lib/motor/gen";
import { LESSONS_PER_TOPIC, topicOf } from "@/lib/juego/juego";
import { useJuego } from "@/lib/juego/useJuego";
import { Encabezado } from "./Encabezado";
import { Boton } from "./sakuga/Controles";
import { Animacion, Icono } from "./pixel/Sprite";

export function Cancha() {
  const j = useJuego();
  const router = useRouter();
  const actual = j.temaActual()?.id;
  const nowRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (j.listo) nowRef.current?.scrollIntoView({ block: "center" }); }, [j.listo]);

  if (!j.listo) return <div className="cargando">CARGANDO…</div>;

  const orden = [...TOPICS].reverse();
  const nodo = (t: Tema) => {
    const n = Math.min(j.progress[t.id] ?? 0, LESSONS_PER_TOPIC), done = n >= LESSONS_PER_TOPIC, now = t.id === actual;
    return (
      <button key={t.id} ref={now ? nowRef : undefined} className={`node ${done ? "done" : now ? "now" : ""}`} data-topic={t.id}
        aria-label={`${t.title}, ${t.division}`} onClick={() => router.push(`/leccion/${t.id}`)}>
        <span className="disc">
          {done ? <Icono nombre="estrella" escala={6} /> : now ? <span className="bob" style={{ display: "block" }}><Animacion personaje="jugador" accion="quieto" alto={64} /></span> : <Icono nombre="pelota" escala={4} />}
        </span>
        <span className="name">{t.title}<span className="div px">{t.division} · fecha {Math.min(n + 1, 3)}/3{done ? " ✓" : ""}</span></span>
      </button>
    );
  };
  const total = j.fechasGanadas();
  const donde = actual ? topicOf(actual)!.division : "Mundial de Clubes";

  return (
    <div className="app">
      <Encabezado />
      <div className="grid">
        <main className="pitch" aria-label="Camino de divisiones">
          {/* Las líneas de la cancha van pegadas al contenido (no a un % del alto),
              así nunca pasan por encima de un tema, en ningún ancho de pantalla. */}
          <div className="area arriba">
            <div className="goal"><Icono nombre="copa" escala={4} /><span className="px" style={{ fontSize: 10 }}>LA GLORIA</span><Icono nombre="arco" escala={5} /></div>
          </div>
          <div className="unit-tag"><b>UNIDAD II</b>Números racionales positivos</div>
          <div className="path">{orden.filter((t) => t.unit === 2).map(nodo)}</div>
          <div className="mitad">
            <span className="circulo" aria-hidden="true" />
            <div className="unit-tag"><b>UNIDAD I</b>Números naturales y operaciones</div>
          </div>
          <div className="path">{orden.filter((t) => t.unit === 1).map(nodo)}</div>
          <div className="area abajo">
            <div className="goal"><span className="px" style={{ fontSize: 9, opacity: 0.85 }}>ARRANCÁS EN EL ASCENSO</span></div>
          </div>
        </main>
        <aside className="side">
          <div className="card">
            <h2>Tu equipo juega en {donde}</h2>
            <p>Cada tema es un torneo de 3 fechas. Si lo ganás, ascendés de división. Arrancás en la Primera D y la meta es el Mundial de Clubes.</p>
            <div className="meter" role="progressbar" aria-valuenow={total} aria-valuemax={21}><i style={{ width: `${(total / 21) * 100}%` }} /></div>
            <p style={{ fontSize: 13, color: "#5a6672" }}>{total} de 21 fechas ganadas</p>
            <Boton act="mix" href="/leccion/mixto"><Icono nombre="pelota" escala={2} className="inline-block" /> Partido mixto</Boton>
            {j.mistakes.length > 0 && (
              <Boton color="cel" style={{ marginTop: 10 }} act="repaso" href="/leccion/revancha">Revancha ({j.mistakes.length})</Boton>
            )}
          </div>
          <div className="card">
            <h2>Nunca el mismo problema</h2>
            <p>Cada problema se arma en el momento, con números nuevos, y cambia el formato: elegir, escribir, verdadero o falso, ordenar pasos, encontrar el error, unir y ubicar en la recta. Solo se repite uno si te salió mal.</p>
            <Boton color="ghost" secundario act="adultos" href="/como-se-generan">Ver cómo se generan</Boton>
          </div>
          {process.env.NODE_ENV !== "production" && (
          <div className="card" style={{ fontSize: 13 }}>
            <h2>Solo en la compu</h2>
            <p>Esta tarjeta no aparece en la app publicada. Los temas están abiertos para probar. Para ver el ascenso, ganá 3 fechas del mismo tema; para ver “¡Estamos en la B!”, errá 5. “Empezar de cero” borra el progreso de esta cuenta.</p>
            <button className="btn ghost full" data-act="reset" style={{ minHeight: 44, fontSize: 13 }} onClick={() => j.reiniciar()}>Empezar de cero</button>
          </div>
          )}
        </aside>
      </div>
    </div>
  );
}
