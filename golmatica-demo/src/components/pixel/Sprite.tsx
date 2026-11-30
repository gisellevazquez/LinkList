"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { HOJAS, ICONOS, PERSONAJES, type Accion, type NombreIcono, type Personaje } from "@/lib/arte";
import { ANIM_REEMPLAZO, ICONO_REEMPLAZO, SPR, medida, rects } from "./placeholders";

/** Un dibujo de reemplazo, como SVG nítido. */
export function Pix({ nombre, escala = 4, className = "" }: { nombre: string; escala?: number; className?: string }) {
  const m = SPR[nombre];
  const { w, h } = medida(m);
  return (
    <svg className={`pix ${className}`} viewBox={`0 0 ${w} ${h}`} width={w * escala} height={h * escala} aria-hidden="true" dangerouslySetInnerHTML={{ __html: rects(m) }} />
  );
}

/** Ícono: usa el PNG de ICONOS si está cargado; si no, el dibujo de reemplazo. Mantiene el mismo alto. */
export function Icono({ nombre, escala = 2, className = "" }: { nombre: NombreIcono; escala?: number; className?: string }) {
  const ph = SPR[ICONO_REEMPLAZO[nombre]];
  const src = ICONOS[nombre];
  if (src) {
    const alto = medida(ph).h * escala;
    return <img src={src} alt="" aria-hidden="true" className={`pix ${className}`} style={{ height: alto, width: "auto" }} />;
  }
  return <Pix nombre={ICONO_REEMPLAZO[nombre]} escala={escala} className={className} />;
}

/**
 * Animación por cuadros de un personaje. Si hay versiones en src/lib/arte.ts (PERSONAJES), elige una al azar
 * cada vez que aparece (o la que diga `version`) y la recorre con steps(); si no, usa los cuadros de reemplazo.
 * `alto` es el alto en pantalla, en píxeles. Por defecto se repite sin parar; `modo="una"` se juega una vez.
 */
export function Animacion({ personaje, accion, alto, modo = "loop", version }: {
  personaje: Personaje; accion: Accion; alto: number; modo?: "loop" | "una"; version?: number;
}) {
  const versiones = PERSONAJES[personaje][accion] ?? [];
  // Al azar, pero fijo mientras la animación está en pantalla (no cambia en cada render).
  const [azar] = useState(() => Math.floor(Math.random() * Math.max(1, versiones.length)));
  const elegida = versiones.length ? versiones[(version ?? azar) % versiones.length] : null;
  if (elegida) {
    const hoja = HOJAS[elegida.hoja];
    if (elegida.tramos) {
      const lista = elegida.tramos.flatMap((t) => Array.from({ length: t.cuadros }, (_, k): [number, number] => [(t.desde ?? 0) + k, t.fila]));
      return <SecuenciaAnimada src={hoja.src} cuadro={hoja.cuadro} cuadros={lista} ms={elegida.ms} alto={alto} />;
    }
    return <HojaAnimada src={hoja.src} cuadro={hoja.cuadro} fila={elegida.fila} desde={elegida.desde} cuadros={elegida.cuadros} ms={elegida.ms} alto={alto} modo={modo} />;
  }
  const r = ANIM_REEMPLAZO[personaje][accion] ?? ANIM_REEMPLAZO[personaje].quieto ?? ANIM_REEMPLAZO.jugador.quieto!;
  const { w, h } = medida(SPR[r.cuadros[0]]);
  const s = alto / h;
  if (r.cuadros.length === 1) return <Pix nombre={r.cuadros[0]} escala={s} />;
  const pasos = modo === "una" ? r.cuadros.length - 1 : r.cuadros.length;
  return (
    <span className={`sprite ${modo === "una" ? "once" : "loop"}`} style={{ width: w * s, ["--w" as string]: `${w * s}px` }}>
      <span className="strip" style={{ animationDuration: `${r.ms}ms`, animationTimingFunction: `steps(${pasos})` }}>
        {r.cuadros.map((c, i) => <Pix key={i} nombre={c} escala={s} />)}
      </span>
    </span>
  );
}

/** Una fila de un spritesheet PNG animada con CSS. También la usa el taller de arte (/arte). */
export function HojaAnimada({ src, cuadro, fila, desde = 0, cuadros, ms, alto, modo = "loop", pausa = false }: {
  src: string; cuadro: [number, number]; fila: number; desde?: number; cuadros: number; ms: number; alto: number; modo?: "loop" | "una"; pausa?: boolean;
}) {
  const [w, h] = cuadro;
  const s = alto / h;
  const pasos = modo === "una" ? cuadros - 1 : cuadros;
  const x0 = -desde * w;
  const dx = x0 - pasos * w;
  return (
    <span className="hoja-sprite" style={{ width: w * s, height: h * s }} aria-hidden="true">
      <span
        style={{
          width: w, height: h, transform: `scale(${s})`,
          backgroundImage: `url(${src})`, backgroundPositionY: -fila * h, backgroundPositionX: x0,
          ["--x0" as string]: `${x0}px`, ["--dx" as string]: `${dx}px`,
          animationName: cuadros > 1 ? (modo === "una" ? "sprUna" : "sprLoop") : "none",
          animationDuration: `${ms}ms`, animationTimingFunction: `steps(${pasos})`,
          animationIterationCount: modo === "una" ? 1 : "infinite",
          animationPlayState: pausa ? "paused" : "running",
        }}
      />
    </span>
  );
}

/**
 * Una animación que recorre cuadros de varias filas (por ejemplo, las 16 poses de una atajada, en 4 filas).
 * Arma un @keyframes con un paso por cuadro; steps(1) hace que cada cuadro quede fijo hasta el siguiente.
 */
export function SecuenciaAnimada({ src, cuadro, cuadros, ms, alto }: {
  src: string; cuadro: [number, number]; cuadros: [number, number][]; ms: number; alto: number;
}) {
  const [w, h] = cuadro;
  const s = alto / h;
  const n = cuadros.length;
  const pos = ([c, f]: [number, number]) => `${-c * w}px ${-f * h}px`;
  const nombre = "seq-" + Array.from(src + cuadros.join(";")).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36);
  const pasos = cuadros.map((q, i) => `${((i / n) * 100).toFixed(4)}%{background-position:${pos(q)}}`).join("");
  const css = `@keyframes ${nombre}{${pasos}100%{background-position:${pos(cuadros[n - 1])}}}`;
  return (
    <span className="hoja-sprite" style={{ width: w * s, height: h * s }} aria-hidden="true">
      <style>{css}</style>
      <span
        style={{
          width: w, height: h, transform: `scale(${s})`, backgroundImage: `url(${src})`, backgroundPosition: pos(cuadros[0]),
          animationName: n > 1 ? nombre : "none", animationDuration: `${ms}ms`, animationTimingFunction: "steps(1, end)", animationIterationCount: "infinite",
        }}
      />
    </span>
  );
}
