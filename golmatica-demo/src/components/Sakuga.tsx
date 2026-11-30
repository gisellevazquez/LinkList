"use client";
// Carga la librería de efectos (núcleo + componentes) y prende el rebote de los botones que no son de la librería.
// También deja el aviso de abajo (<sakuga-toast>) que usa avisar() de src/lib/vfx.ts.
import { useEffect } from "react";
import { cargarSakuga, instalarRebote } from "@/lib/vfx";

export function Sakuga() {
  useEffect(() => {
    cargarSakuga(["button", "input", "checkbox", "toast", "progress"]).catch(() => {});
    return instalarRebote();
  }, []);
  return <sakuga-toast id="aviso-sk" duration="2.2" />;
}
