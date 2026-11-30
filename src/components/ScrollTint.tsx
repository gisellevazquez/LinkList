"use client";

import { useEffect } from "react";

// Cambia el tono de la página (variable CSS --tone) según la sección que está en el centro de la pantalla.
// Con "reducir movimiento" el cambio es instantáneo (sin fundido).
export default function ScrollTint({ tones }: { tones: string[] }) {
  useEffect(() => {
    const root = document.documentElement;
    const secs = Array.from(document.querySelectorAll<HTMLElement>(".proj-sec"));
    root.style.setProperty("--tone", tones[0]);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) root.style.setProperty("--tone", tones[Number((e.target as HTMLElement).dataset.tone) % tones.length]);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    secs.forEach((s) => io.observe(s));
    return () => {
      io.disconnect();
      root.style.removeProperty("--tone");
    };
  }, [tones]);
  return null;
}
