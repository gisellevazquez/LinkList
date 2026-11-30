"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getServerSnapshot, getSnapshot, loadPrefs, subscribe } from "@/lib/prism-store";
import type { CloudSpec } from "./cloud-scene";

// Nubes 3D por detrás de una página de proyecto (three.js, carga diferida). Decorativas: aria-hidden, sin clics.
// Se apagan con el mismo switch de los prismas (preferencia guardada).
const DESKTOP: CloudSpec[] = [
  { x: -0.98, y: 0.5, z: -2, size: 10, seed: 0.4 },
  { x: 0.92, y: 0.2, z: 0, size: 9, seed: 2.2 },
  { x: -0.95, y: -0.45, z: 2, size: 8, seed: 4.1 },
  { x: 0.85, y: -0.78, z: -4, size: 10, seed: 5.6 },
  { x: 0.1, y: 0.9, z: -22, size: 8, seed: 1.3 },
  { x: -0.4, y: -0.95, z: -26, size: 7, seed: 3.3 },
  { x: -0.88, y: 1.5, z: -1, size: 9, seed: 6.1 },
  { x: 0.9, y: -1.5, z: 1, size: 8, seed: 7.4 },
  { x: -0.1, y: 0.0, z: -30, size: 7, seed: 8.2 },
];
const SMALL: CloudSpec[] = [
  { x: -0.95, y: 0.7, z: -2, size: 8, seed: 0.4 },
  { x: 0.95, y: -0.2, z: 0, size: 7, seed: 2.2 },
  { x: -0.7, y: -0.85, z: -18, size: 6, seed: 4.1 },
];

export default function CloudsCanvas() {
  const { enabled } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => loadPrefs(), []);

  useEffect(() => {
    if (!enabled) return;
    let disposed = false;
    let dispose = () => {};
    const canvas = document.createElement("canvas");
    canvas.className = "cloud-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);
    (async () => {
      try {
        const { createCloudScene } = await import("./cloud-scene");
        if (disposed) return;
        const small = window.innerWidth < 700 || matchMedia("(pointer: coarse)").matches;
        const scene = await createCloudScene(canvas, small ? SMALL : DESKTOP);
        if (disposed) scene.dispose();
        else dispose = () => scene.dispose();
      } catch {
        canvas.remove(); // sin WebGL: no se dibujan
      }
    })();
    return () => {
      disposed = true;
      dispose();
      canvas.remove();
    };
  }, [enabled]);

  return null;
}
