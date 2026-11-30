"use client";
import { useEffect, useState } from "react";
import { prenderSonido, sonar, sonidoPrendido } from "@/lib/sonidos";
import { avisar } from "@/lib/vfx";
import { Casilla } from "./sakuga/Controles";

/** Parlante para prender o apagar los sonidos (se guarda en este navegador). */
export function BotonSonido({ conTexto = false }: { conTexto?: boolean }) {
  const [prendido, setPrendido] = useState(true);
  useEffect(() => setPrendido(sonidoPrendido()), []);
  const cambiar = () => {
    const nuevo = !prendido;
    prenderSonido(nuevo);
    setPrendido(nuevo);
    if (nuevo) sonar("acierto");
  };
  if (conTexto)
    return (
      <Casilla marcada={prendido} act="sonido" onCambio={(v) => { prenderSonido(v); setPrendido(v); if (v) sonar("acierto"); avisar(v ? "Sonido y vibración: sí" : "Sonido y vibración: no"); }}>
        Sonidos y vibración prendidos
      </Casilla>
    );
  return (
    <button type="button" className="boton-sonido" data-act="sonido" aria-pressed={prendido}
      aria-label={prendido ? "Apagar los sonidos" : "Prender los sonidos"} title={prendido ? "Apagar los sonidos" : "Prender los sonidos"} onClick={cambiar}>
      <span aria-hidden="true">{prendido ? "🔊" : "🔇"}</span>
    </button>
  );
}
