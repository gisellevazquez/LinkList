"use client";

import { useEffect, useSyncExternalStore } from "react";
import { MAX_ALIVE, getServerSnapshot, getSnapshot, loadPrefs, requestThrow, setEnabled, subscribe } from "@/lib/prism-store";

// Controles junto al botón de tema:
// - un switch para apagar los efectos 3D de fondo (accesibilidad y rendimiento);
// - un botón "Más triángulos" (solo en las páginas con prismas), con un tope de cuántos a la vez.
export default function PrismControls({ showThrow = true }: { showThrow?: boolean }) {
  const { enabled, alive } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => loadPrefs(), []);

  const full = alive >= MAX_ALIVE;
  return (
    <div className="prism-controls">
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={showThrow ? "Prismas decorativos" : "Nubes decorativas"}
        title={enabled ? "Apagar los efectos de fondo" : "Encender los efectos de fondo"}
        className="pc-switch"
        onClick={() => setEnabled(!enabled)}
      >
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          {showThrow ? <path d="M12 4 21 19H3Z" /> : <path d="M7 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .5 9H7Z" />}
        </svg>
        <span className="pc-track" aria-hidden="true">
          <span className="pc-thumb" />
        </span>
      </button>
      {showThrow && (
        <button
          type="button"
          className="pc-throw"
          onClick={requestThrow}
          disabled={!enabled || full}
          aria-label={full ? "Ya hay muchos triángulos en escena; esperá a que se vayan" : "Tirar más triángulos"}
          title={full ? "Ya hay muchos en escena" : "Tirar más triángulos"}
        >
          <span className="pc-label">Más triángulos</span>
        </button>
      )}
    </div>
  );
}
