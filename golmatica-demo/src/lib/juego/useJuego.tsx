"use client";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { Juego } from "./juego";

const Ctx = createContext<Juego | null>(null);
let unico: Juego | null = null;

/** En estas páginas no hay jugador: se olvida el que estaba (por si entra otro en la misma compu). */
const SIN_JUGADOR = /^\/(ingresar|registro)(\/|$)/;

export function JuegoProvider({ children }: { children: ReactNode }) {
  unico ??= new Juego();
  const j = unico;
  const ruta = usePathname();
  useEffect(() => {
    (window as unknown as { __golmatica: Juego }).__golmatica = j; // para las pruebas automáticas
    if (SIN_JUGADOR.test(ruta)) j.olvidar();
    else j.cargar(); // no hace nada si ya está cargado
  }, [j, ruta]);
  return <Ctx.Provider value={j}>{children}</Ctx.Provider>;
}

/** Devuelve el juego y vuelve a dibujar el componente cada vez que algo cambia. */
export function useJuego(): Juego {
  const j = useContext(Ctx);
  if (!j) throw new Error("useJuego fuera de JuegoProvider");
  useSyncExternalStore(j.suscribir, j.leerVersion, () => 0);
  return j;
}
