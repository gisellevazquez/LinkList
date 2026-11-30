"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { getServerSnapshot, getSnapshot, loadPrefs, noteRemoved, registerThrow, subscribe } from "@/lib/prism-store";
import type { PrismSpec } from "./prism-scene";

// Prismas de cristal 3D por detrás de las páginas comunes (three.js, carga diferida).
// Decorativo: aria-hidden, sin clics. Se apaga con el switch del menú (y entonces no gasta nada de GPU).
// Con "reducir movimiento" se dibuja un cuadro quieto.

// principales: en los márgenes (no detrás del contenido)
const MAIN: PrismSpec[] = [
  { x: 0.9, y: 0.55, z: 0, scale: 1.15, phase: 0.2, speed: 0.5 },
  { x: -0.92, y: -0.1, z: -4, scale: 1.0, phase: 2.1, speed: 0.42 },
  { x: 0.88, y: -0.55, z: 3, scale: 0.9, phase: 4.0, speed: 0.46 },
  { x: -0.82, y: 0.45, z: -1, scale: 0.8, phase: 1.0, speed: 0.55, fall: true },
];
// lejanos: chicos, flotando despacio
const FAR: PrismSpec[] = [
  { x: 0.62, y: 0.86, z: -24, scale: 0.42, phase: 0.7, speed: 0.3, far: true },
  { x: -0.55, y: 0.8, z: -28, scale: 0.38, phase: 1.9, speed: 0.26, far: true },
  { x: 0.97, y: 0.12, z: -20, scale: 0.45, phase: 3.1, speed: 0.28, far: true },
  { x: -0.97, y: -0.42, z: -26, scale: 0.4, phase: 4.4, speed: 0.32, far: true },
  { x: 0.72, y: -0.88, z: -30, scale: 0.36, phase: 5.2, speed: 0.27, far: true },
  { x: -0.7, y: -0.86, z: -22, scale: 0.44, phase: 2.6, speed: 0.3, far: true },
  { x: 0.4, y: -0.3, z: -34, scale: 0.34, phase: 0.2, speed: 0.24, far: true },
  { x: -0.35, y: 0.28, z: -32, scale: 0.34, phase: 3.7, speed: 0.25, far: true },
];
const DESKTOP: PrismSpec[] = [...MAIN, ...FAR];
// celular: pocos y chicos
const SMALL: PrismSpec[] = [
  { x: -0.78, y: 0.3, z: 0, scale: 0.9, phase: 0.2, speed: 0.5 },
  { x: -0.8, y: -0.55, z: -2, scale: 0.8, phase: 2.1, speed: 0.42 },
  { x: 0.82, y: -0.25, z: 1, scale: 0.7, phase: 4.0, speed: 0.46 },
  FAR[2],
  FAR[3],
  FAR[5],
];

export default function PrismCanvas({ routes = [] }: { routes?: string[] }) {
  const pathname = usePathname() ?? "";
  const here = routes.some((r) => pathname === r || pathname === r.replace(/\/$/, ""));
  const { enabled } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const active = here && enabled;

  useEffect(() => loadPrefs(), []);

  useEffect(() => {
    if (!active) return;
    let disposed = false;
    let dispose = () => {};
    const canvas = document.createElement("canvas");
    canvas.className = "prism-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);

    (async () => {
      try {
        const { createPrismScene } = await import("./prism-scene");
        if (disposed) return;
        const small = window.innerWidth < 700 || matchMedia("(pointer: coarse)").matches;
        const scene = await createPrismScene(canvas, { prisms: small ? SMALL : DESKTOP, onRemoved: noteRemoved, basePath: process.env.NEXT_PUBLIC_BASE_PATH || "" });
        if (disposed) {
          scene.dispose();
          return;
        }
        // con "reducir movimiento" no se tiran triángulos (no se verían moverse)
        registerThrow((n) => (scene.reducedMotion() ? 0 : scene.throwPrisms(n)));
        dispose = () => {
          registerThrow(null);
          scene.dispose();
        };
      } catch {
        canvas.remove(); // sin WebGL: simplemente no se dibujan
      }
    })();

    return () => {
      disposed = true;
      dispose();
      canvas.remove();
    };
  }, [active]);

  return null;
}
