"use client";
// Envoltorios de React para los componentes de la librería Sakuga VFX (ver src/lib/vfx.ts).
// Los colores salen de globals.css (variables --sk-* y ::part), así el archivo de la librería queda sin tocar.
import { useRouter } from "next/navigation";
import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

type Color = "sol" | "ok" | "bad" | "cel" | "ghost";

/** Botón con impacto (<sakuga-button>). `href` navega un instante después, para que se vea el golpe. */
export function Boton({ children, color = "sol", secundario = false, onClick, href, disabled = false, submit = false, act, style }: {
  children: ReactNode; color?: Color; secundario?: boolean; onClick?: () => void; href?: string; disabled?: boolean; submit?: boolean; act?: string; style?: CSSProperties;
}) {
  const router = useRouter();
  const ir = href ? () => { window.setTimeout(() => router.push(href), 260); } : undefined;
  return (
    <sakuga-button className={`sk-btn sk-${color}`} variant={secundario ? "secondary" : undefined} type={submit ? "submit" : undefined}
      disabled={disabled} data-act={act} style={style} onClick={onClick ?? ir}>
      {children}
    </sakuga-button>
  );
}

/** Campo de texto con polvo al escribir (<sakuga-input>). Va dentro de un <form>: Enter lo envía. */
export function Campo({ name, label, type = "text", autoComplete = "off", mostrar, maxLength }: {
  name: string; label: string; type?: "text" | "password"; autoComplete?: string; mostrar?: boolean; maxLength?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  // La librería no pasa estos atributos al <input> de adentro (ni cambia el tipo después de armarse): se los ponemos acá.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let vivo = true;
    customElements.whenDefined("sakuga-input").then(() => {
      const inp = vivo ? el.shadowRoot?.querySelector("input") : null;
      if (!inp) return;
      Object.assign(inp, { autocapitalize: "none", spellcheck: false });
      inp.setAttribute("autocorrect", "off");
      if (maxLength) inp.maxLength = maxLength;
      if (type === "password") inp.type = mostrar ? "text" : "password";
    });
    return () => { vivo = false; };
  }, [mostrar, type, maxLength]);
  const enter = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter") { e.preventDefault(); e.currentTarget.closest("form")?.requestSubmit(); }
  };
  return <sakuga-input ref={ref} className="sk-campo" name={name} label={label} type={type} autocomplete={autoComplete} onKeyDown={enter} />;
}

/** Casilla con tilde (<sakuga-checkbox>). */
export function Casilla({ children, marcada, onCambio, act }: { children: ReactNode; marcada: boolean; onCambio: (v: boolean) => void; act?: string }) {
  const ref = useRef<HTMLElement & { checked?: boolean }>(null);
  const cambio = useRef(onCambio);
  useEffect(() => { cambio.current = onCambio; });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const f = () => cambio.current(!!el.checked);
    el.addEventListener("change", f);
    return () => el.removeEventListener("change", f);
  }, []);
  useEffect(() => { if (ref.current && ref.current.checked !== marcada) ref.current.checked = marcada; }, [marcada]);
  return <sakuga-checkbox ref={ref} className="sk-casilla" checked={marcada} data-act={act}>{children}</sakuga-checkbox>;
}

/** Barra con nube (<sakuga-progress>): arranca en `desde` y avanza hasta `hasta` (de 0 a 1). Al llegar a 1, explosión y `alFinal`. */
export function Progreso({ desde, hasta, label, alFinal }: { desde: number; hasta: number; label: string; alFinal: string }) {
  const ref = useRef<HTMLElement & { set?: (n: number, instant?: boolean) => void }>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let vivo = true;
    customElements.whenDefined("sakuga-progress").then(() => {
      if (!vivo) return;
      el.set?.(desde, true);
      window.setTimeout(() => vivo && el.set?.(hasta), 500);
    });
    return () => { vivo = false; };
  }, [desde, hasta]);
  return <sakuga-progress ref={ref} className="sk-progreso" label={label} done-label={alFinal} />;
}
