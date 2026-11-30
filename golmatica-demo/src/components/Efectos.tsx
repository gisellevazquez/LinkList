"use client";
// Efectos de pantalla: papel picado y destello rojo para "¡Estamos en la B!".
// (Las reacciones al acertar y errar están en src/lib/vfx.ts.)
// Si el chico tiene activado "reducir movimiento" en su equipo, no se muestran (ver globals.css).
import { useState } from "react";

const COLORES = ["#6cc4f0", "#ffffff", "#ffc531", "#3f9fd0", "#ffffff"];

/** Papel picado que cae desde arriba, con vaivén. `fiesta` = más papelitos y dos tandas (ascenso). */
export function PapelPicado({ fiesta = false }: { fiesta?: boolean }) {
  const [papeles] = useState(() =>
    Array.from({ length: fiesta ? 110 : 45 }, (_, i) => {
      const tanda = fiesta && i % 2 ? 1.6 : 0;
      return {
        left: Math.random() * 100,
        w: 5 + Math.round(Math.random() * 5),
        h: 7 + Math.round(Math.random() * 8),
        color: COLORES[i % COLORES.length],
        delay: tanda + Math.random() * 1.4,
        dur: 2.4 + Math.random() * 1.8,
        vaiven: 18 + Math.random() * 40,
        giro: (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 540),
      };
    }),
  );
  return (
    <div className="papel-picado" aria-hidden="true">
      {papeles.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.left}%`, width: p.w, height: p.h, background: p.color,
            animationDelay: `${p.delay}s, ${p.delay}s`, animationDuration: `${p.dur}s, ${0.5 + (i % 5) * 0.12}s`,
            ["--vaiven" as string]: `${p.vaiven}px`, ["--giro" as string]: `${p.giro}deg`,
          }}
        />
      ))}
    </div>
  );
}

/** Destello rojo de toda la pantalla (una vez). */
export function DestelloRojo() {
  return <div className="destello-rojo" aria-hidden="true" />;
}
