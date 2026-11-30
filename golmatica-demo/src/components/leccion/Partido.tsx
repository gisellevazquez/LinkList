"use client";
/* eslint-disable @next/next/no-img-element */
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ESCENAS } from "@/lib/arte";
import { canCheck, topicOf, type Juego } from "@/lib/juego/juego";
import { useJuego } from "@/lib/juego/useJuego";
import { fmt } from "@/lib/motor/gen";
import { BotonSonido } from "../BotonSonido";
import { festejo, lamento } from "@/lib/vfx";
import { DestelloRojo, PapelPicado } from "../Efectos";
import { Animacion, Icono } from "../pixel/Sprite";
import { Tx } from "../Tx";
import { Boton, Progreso } from "../sakuga/Controles";
import { Hoja } from "./Hoja";
import { Zona } from "./Zona";

const FORMAT_HINT = { choice: "Elegí una", input: "Escribí tu respuesta", tf: "¿Verdadero o falso?", order: "Tocá en orden", error: "Tocá el paso equivocado", match: "Tocá uno de cada lado", line: "Tocá la marca" };

// La lección la arranca siempre la página que se abre (acá abajo): los botones solo navegan.
// Si un botón también la arrancara, la página nueva la volvería a armar y se perdería lo que ya se tocó.
/** Una lección completa: la pizarra, el resultado y "¡Estamos en la B!". `ruta` = id del tema, "mixto" o "revancha". */
export function Partido({ ruta }: { ruta: string }) {
  const j = useJuego();
  const router = useRouter();
  const arrancada = useRef(false);

  useEffect(() => {
    if (!j.listo || arrancada.current) return;
    arrancada.current = true;
    j.empezar(ruta);
    window.scrollTo(0, 0);
  }, [j, j.listo, ruta]);

  const volver = () => { j.salir(); router.push("/"); };

  if (!j.listo || (!j.lesson && j.pantalla !== "enlab")) return <div className="cargando">ENTRANDO A LA CANCHA…</div>;
  if (j.pantalla === "enlab") return <EnLaB volver={volver} />;
  if (j.pantalla === "resultado") return <Resultado j={j} volver={volver} />;
  return <Pizarra j={j} volver={volver} />;
}

function Pizarra({ j, volver }: { j: Juego; volver: () => void }) {
  const L = j.lesson!, p = L.queue[L.pos];
  const progress = (L.pos + (L.answered ? 1 : 0)) / L.queue.length;
  const title = p.retry ? "REVANCHA: ESTE TE SALIÓ MAL" : `${topicOf(p.topic)!.title.toUpperCase()} · ${FORMAT_HINT[p.format].toUpperCase()}`;
  const last = L.pos + 1 >= L.queue.length;
  const sprite = useRef<HTMLDivElement>(null);
  const resultado = L.answered ? (L.answered.ok ? "ok" : "mal") : null;

  // Efectos al ver el resultado (una vez por problema). La palabra habla de la jugada, como el feedback.
  useEffect(() => {
    if (!resultado) return;
    if (resultado === "mal") { lamento(sprite.current); return; }
    const txt = L.combo >= 3 ? "¡GOLAZO!" : p.format === "error" ? "¡VAR!" : p.format === "tf" && p.answer === false ? "¡OLÉ!" : "¡GOL!";
    festejo(sprite.current, txt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultado, L.pos]);

  // Al cambiar de problema: arriba de todo y foco en la respuesta escrita.
  useEffect(() => { window.scrollTo(0, 0); }, [L.pos]);
  useEffect(() => {
    if (!L.answered && !j.hojaAbierta) document.getElementById("num")?.focus({ preventScroll: true });
  }, [L.pos, L.answered, j.hojaAbierta]);

  let fb = null, cta;
  if (L.answered) {
    const ok = L.answered.ok;
    const ansTxt = p.format === "match" ? "" : p.format === "order" ? p.steps!.join(" → ") : p.format === "line" ? `${p.answer}/${p.line!.d}` : p.format === "tf" ? (p.answer ? "Verdadero" : "Falso")
      : `${p.prefix || ""}${p.format === "input" && p.inputAnswer ? fmt(p.inputAnswer) : p.answer}${p.suffix ? " " + p.suffix : ""}`;
    // Un error que te deja con 1 corazón: aviso (todavía se puede; con otro error, a la B).
    const ultimoCorazon = !ok && !L.practice && j.hearts === 1;
    fb = (
      <>
      {ultimoCorazon && (
        <div className="aviso-corazon" role="alert" data-aviso="ultimo-corazon">
          {ESCENAS.ultimoCorazon && <img src={ESCENAS.ultimoCorazon} alt="Los jugadores de la Selección miran al cielo, preocupados" />}
          <p><Icono nombre="corazon" escala={2} className="inline-block" /> <b>¡Te queda 1 corazón!</b> Uno más y nos vamos a la B. Usá la Hoja para hacer la cuenta tranqui.</p>
        </div>
      )}
      <div className={`fb ${ok ? "good" : "badf"}`} role="status">
        <div className="fb-sprite" ref={sprite}>{ok ? <Animacion personaje="jugador" accion="patear" alto={80} /> : <Animacion personaje="hincha" accion="triste" alto={80} />}</div>
        <div>
          <h3>{ok ? p.winTitle : p.loseTitle}</h3>
          <p><Tx s={ok ? p.winLine : p.loseLine} /></p>
          {L.answered.note && <p><b>{L.answered.note}</b></p>}
          {!ok && ansTxt && <p><b>Respuesta:</b> <Tx s={ansTxt} /></p>}
          {!ok && <p className="why"><Tx s={p.explain} /></p>}
        </div>
      </div>
      </>
    );
    const willRetry = !ok && L.requeued.has(p.id) && !p.retry;
    const label = ok ? (last ? "Terminar la fecha" : "Seguir la jugada") : willRetry ? "Entendido, después la revancha" : last ? "Terminar la fecha" : "Entendido";
    cta = <Boton key="seguir" color={ok ? "ok" : "bad"} secundario act="seguir" onClick={() => j.seguir()}>{label}</Boton>;
  } else {
    cta = <Boton key="patear" secundario act="check" disabled={!canCheck(p, L)} onClick={() => j.patear()}>Patear</Boton>;
  }

  return (
    <>
      <div
        className="lesson"
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          if (L.answered) j.seguir(); else j.patear();
        }}
      >
        <div className="lhead">
          <button className="x" data-act="salir" aria-label="Salir de la lección" onClick={volver}>✕</button>
          <div className="bar" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${Math.max(3, progress * 100)}%` }} /></div>
          <BotonSonido />
          <span className="stat px" style={{ fontSize: 12 }}><Icono nombre="corazon" escala={3} />{j.hearts}</span>
        </div>
        <p className="combo px">{L.combo >= 3 ? `¡${L.combo} SEGUIDAS! LA TRIBUNA SE VIENE ABAJO` : ""}</p>
        <section className="board">
          <div className="bhead">
            <div className="topic px">{title}</div>
            <button className="pencil" data-act="hoja" aria-pressed={j.hojaAbierta} aria-controls="sheet" onClick={() => j.alternarHoja()}>✏️ Hoja</button>
          </div>
          <div className="q"><Tx s={p.text} /></div>
          {p.math && <div className="math"><Tx s={p.math} /></div>}
        </section>
        <div className="zone">
          {p.format === "order" && !L.answered && <p className="hint">Tocá los pasos en el orden en que se hacen. Si te equivocás, tocá el paso de arriba para sacarlo.</p>}
          <Zona key={`${L.pos}`} p={p} L={L} j={j} />
        </div>
        <div className="foot">{fb}{cta}</div>
      </div>
      <Hoja abierta={j.hojaAbierta} problema={p} clave={`${L.pos}|${p.id}`} onCerrar={() => j.alternarHoja(false)} />
    </>
  );
}

function Resultado({ j, volver }: { j: Juego; volver: () => void }) {
  const r = j.result!, L = j.lesson!;
  const total = L.correct + L.wrong, pct = total ? Math.round((L.correct / total) * 100) : 100;
  let head, body;
  if (r.ascenso) {
    const champ = !r.next, tema = topicOf(r.topic)!;
    head = <h1>{champ ? "¡CAMPEONES DEL MUNDO DE CLUBES!" : "¡ASCENDIMOS!"}</h1>;
    body = (
      <>
        <p className="sub">Ganaste el torneo de {tema.title}.</p>
        <div className="ladder"><span>{tema.division}</span><span aria-hidden="true">➜</span><span className="to">{champ ? "Campeón" : r.next!.division}</span></div>
        <p>{champ ? "Llegaste a la cima. Ahora toca defender el título en el Partido mixto." : `Ahora tu equipo juega en ${r.next!.division}. El próximo torneo: ${r.next!.title}${r.next!.title.endsWith(".") ? "" : "."}`}</p>
      </>
    );
  } else if (r.practice) {
    head = <h1>¡REVANCHA GANADA!</h1>;
    body = <p className="sub">Recuperaste 1 corazón <Icono nombre="corazon" escala={3} className="inline-block" /></p>;
  } else {
    head = <h1>{L.wrong === 0 ? "¡VALLA INVICTA!" : "¡GANAMOS LA FECHA!"}</h1>;
    const tema = topicOf(r.topic);
    body = tema ? (
      <>
        <p className="sub">Fecha {r.fecha} de 3 del torneo de {tema.title} ({tema.division}).</p>
        <p>{3 - r.fecha! === 1 ? "Una fecha más y ascendés." : `Faltan ${3 - r.fecha!} fechas para el ascenso.`}</p>
      </>
    ) : <p className="sub">Partido mixto ganado.</p>;
  }
  return (
    <>
      {/* papel picado: en el ascenso, fiesta grande; en una fecha ganada, una tanda */}
      <PapelPicado fiesta={!!r.ascenso} />
      <div className="res">
        <div className="tribuna"><Animacion personaje="jugador" accion="festejar" alto={128} /></div>
        {head}{body}
        {r.fecha && !r.practice && topicOf(r.topic) && (
          <Progreso desde={(r.fecha - 1) / 3} hasta={r.fecha / 3} label={`Torneo de ${topicOf(r.topic)!.title}`} alFinal={r.ascenso ? "¡Ascenso!" : "¡Campeón!"} />
        )}
        <div className="tiles">
          <div className="tile"><span>XP</span><b>+{L.xp}</b></div>
          <div className="tile"><span>Aciertos</span><b>{pct}%</b></div>
          <div className="tile"><span>Corazones</span><b>{j.hearts}</b></div>
        </div>
        {L.wrong > 0 && <p>{L.wrong === 1 ? "El problema que te salió mal queda" : `Los ${L.wrong} problemas que te salieron mal quedan`} para la Revancha. Los demás no vuelven.</p>}
        <Boton act="home" style={{ marginTop: 12 }} onClick={volver}>{r.ascenso ? "Ver la nueva división" : "Volver a la cancha"}</Boton>
      </div>
    </>
  );
}

function EnLaB({ volver }: { volver: () => void }) {
  const router = useRouter();
  return (
    <div className="res">
      <DestelloRojo />
      <div style={{ display: "flex", justifyContent: "center" }}>
        {ESCENAS.enLaB
          ? <img src={ESCENAS.enLaB} alt="Un hincha grita desesperado frente al televisor" className="enlab-img" />
          : <Animacion personaje="hincha" accion="triste" alto={128} />}
      </div>
      <h1>¡NOOO! ¡ESTAMOS EN LA B!</h1>
      <p className="sub">Te quedaste sin corazones en esta fecha.</p>
      <p>Tranqui: no perdés nada de lo que ganaste. Jugá la revancha con los problemas que te costaron: no gasta corazones y te devuelve uno para volver a Primera.</p>
      <Boton color="cel" act="repaso" style={{ marginTop: 8 }} onClick={() => router.replace("/leccion/revancha")}>Jugar la revancha</Boton>
      <Boton color="ghost" secundario act="home" style={{ marginTop: 12 }} onClick={volver}>Volver a la cancha</Boton>
      <p style={{ fontSize: 13, opacity: 0.75, marginTop: 16 }}>Además, cada 30 minutos se recarga un corazón solo.</p>
    </div>
  );
}
