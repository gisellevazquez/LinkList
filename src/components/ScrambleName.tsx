"use client";

import { useEffect, useRef } from "react";

// El nombre como cartel: mayúsculas pesadas a todo el ancho. Al cargar, las letras giran con símbolos
// al azar y se van fijando de izquierda a derecha (decodificación). El texto real queda en el <h1>
// para lectores de pantalla; con "reducir movimiento" el nombre aparece ya terminado.
const POOL = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+/<>";
const START_MS = 250; // espera antes de empezar
const LOCK_FIRST_MS = 380; // cuándo se fija la primera letra
const LOCK_STEP_MS = 70; // diferencia entre una letra y la siguiente
const SPIN_MS = 55; // cada cuánto cambia el símbolo mientras gira

// Cada letra gira solo con símbolos que entran en su casillero (si no, se pisan con las vecinas).
const rand = (list: string[]) => list[Math.floor(Math.random() * list.length)];

export default function ScrambleName({ lines }: { lines: string[] }) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const chars = [...el.querySelectorAll<HTMLElement>(".ch")];
    const timers: ReturnType<typeof setTimeout>[] = [];
    let alive = true;

    const finish = () => {
      chars.forEach((c) => {
        c.textContent = c.dataset.c ?? "";
        c.classList.remove("scr");
      });
    };

    document.fonts.ready.then(() => {
      if (!alive) return;
      // ancho (en em) de cada símbolo posible, medido con la fuente real
      const probe = document.createElement("span");
      probe.className = "ch";
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
      el.querySelector(".name-line")?.appendChild(probe);
      const probeSize = parseFloat(getComputedStyle(probe).fontSize);
      const widths = [...POOL].map((g) => {
        probe.textContent = g;
        return { g, w: probe.offsetWidth / probeSize };
      });
      probe.remove();
      // ancho fijo por letra, en em, para que el diseño no salte mientras giran (y siga a la fuente al redimensionar)
      const slots = new Map<HTMLElement, string[]>();
      chars.forEach((c) => {
        const size = parseFloat(getComputedStyle(c).fontSize);
        const w = c.offsetWidth / size;
        c.style.width = `${w}em`;
        const fits = widths.filter((x) => x.w <= w * 1.04).map((x) => x.g);
        const narrow = [...widths].sort((a, b) => a.w - b.w).slice(0, 4).map((x) => x.g);
        slots.set(c, fits.length >= 3 ? fits : narrow);
      });
      el.classList.add("ready");
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      chars.forEach((c, i) => {
        c.classList.add("scr");
        const pool = slots.get(c) ?? [...POOL];
        c.textContent = rand(pool);
        const spin = setInterval(() => {
          c.textContent = rand(pool);
        }, SPIN_MS);
        timers.push(spin as unknown as ReturnType<typeof setTimeout>);
        timers.push(
          setTimeout(() => {
            clearInterval(spin);
            c.textContent = c.dataset.c ?? "";
            c.classList.remove("scr");
          }, START_MS + LOCK_FIRST_MS + i * LOCK_STEP_MS),
        );
      });
    });

    return () => {
      alive = false;
      timers.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
      finish();
    };
  }, []);

  return (
    <h1 className="name-title">
      <span className="sr-only">{lines.join(" ")}</span>
      <span className="name-lines" aria-hidden="true" ref={root}>
        {lines.map((line, li) => (
          <span className="name-line" key={li}>
            {[...line].map((c, i) =>
              c === " " ? (
                <span className="sp" key={i} />
              ) : (
                <span className="ch" data-c={c} key={i}>
                  {c}
                </span>
              ),
            )}
          </span>
        ))}
      </span>
      <noscript>
        <style>{`.name-lines{opacity:1!important}`}</style>
      </noscript>
    </h1>
  );
}
