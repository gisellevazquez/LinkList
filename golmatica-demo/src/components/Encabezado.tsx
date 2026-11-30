"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { avatarPorId } from "@/lib/arte";
import { useJuego } from "@/lib/juego/useJuego";
import { Icono } from "./pixel/Sprite";

export function Encabezado() {
  const j = useJuego();
  const avatar = avatarPorId(j.avatar);
  return (
    <>
      <header className="top">
        <span className="avatar-btn" data-act="avatar" aria-label="Tu equipo">
          {j.listo ? <img src={avatar.src} alt="" /> : <Icono nombre="pelota" escala={3} />}
        </span>
        <Link href="/" className="logo px" style={{ textDecoration: "none" }}>
          <span>GOLMÁTICA</span>
        </Link>
        {/* hasta que llegan los datos del servidor no se muestran números (serían de mentira) */}
        <div className="stats px" aria-label="Tu partido" style={{ visibility: j.listo ? "visible" : "hidden" }}>
          <span className={`stat ${j.jugoHoy ? "" : "apagada"}`} title={j.jugoHoy ? "Racha: hoy ya jugaste" : "Racha: terminá una fecha hoy para sumar"}>
            <Icono nombre="fuego" escala={2} />{j.racha}
          </span>
          <span className="stat" title="XP de la semana">
            <Icono nombre="estrella" escala={2} />{j.xpSemana}
          </span>
          <span className="stat" title="Corazones"><Icono nombre="corazon" escala={3} />{j.hearts}</span>
        </div>
      </header>
          </>
  );
}
