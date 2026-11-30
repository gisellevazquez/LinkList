"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getServerSnapshot, getSnapshot, loadPrefs, subscribe } from "@/lib/prism-store";

// El título "XR" en 3D. El texto real queda en el título (para lectores de pantalla y como respaldo): cuando el 3D
// carga, el texto se oculta visualmente y se ve el canvas. Se apaga con el mismo switch de efectos del menú.
export default function XRMark({ label = "XR" }: { label?: string }) {
  const { enabled } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => loadPrefs(), []);

  useEffect(() => {
    if (!enabled) {
      setReady(false);
      return;
    }
    let disposed = false;
    let dispose = () => {};
    (async () => {
      try {
        const { createXRMark } = await import("./xr-mark-scene");
        if (disposed || !ref.current) return;
        const scene = await createXRMark(ref.current);
        if (disposed) scene.dispose();
        else {
          dispose = () => scene.dispose();
          setReady(true);
        }
      } catch {
        setReady(false); // sin WebGL: queda el texto
      }
    })();
    return () => {
      disposed = true;
      dispose();
      setReady(false);
    };
  }, [enabled]);

  return (
    <span className={`xr-mark ${ready ? "xr-ready" : ""}`}>
      <span className="xr-text">{label}</span>
      {enabled && <canvas ref={ref} className="xr-canvas" aria-hidden="true" />}
    </span>
  );
}
