import type { CSSProperties } from "react";
import Link from "next/link";

// Los dos modos de trabajo. Todas las frases salen tal cual de content/es/como-trabajo.md.
// Producto propio: los 5 pasos van numerados (importa el orden). Enterprise: los 3 criterios, sin número.
const MODES = [
  {
    slug: "personal",
    title: "Producto propio",
    lead: "La IA ejecuta parte del trabajo. La dirección es mía.",
    text: null,
    tint: "var(--violet)",
    steps: ["Defino qué construir", "Decido", "Dirijo la implementación", "Pruebo", "Corrijo"],
    ordered: true,
  },
  {
    slug: "enterprise",
    title: "Enterprise",
    lead: "Dar claridad dentro de un sistema complejo.",
    text: "Mi aporte también es hacer visibles las reglas y consecuencias detrás de una funcionalidad, para que el equipo pueda decidir antes de construir.",
    tint: "var(--aqua)",
    steps: ["Anticipar", "Hacer visible", "Alinear"],
    ordered: false,
  },
];

export default function HomeModes({ lang }: { lang: string }) {
  return (
    <section className="hs" aria-labelledby="home-modos">
      <h2 id="home-modos">Cómo trabajo</h2>
      <div className="hm-grid">
        {MODES.map((m) => {
          const List = m.ordered ? "ol" : "ul";
          return (
            <div key={m.slug} className="hm-card glass-card" style={{ "--tint": m.tint } as CSSProperties}>
              <span className="orb" aria-hidden="true" />
              <h3>{m.title}</h3>
              <p className="hm-lead">{m.lead}</p>
              {m.text && <p>{m.text}</p>}
              <List className="hm-steps">
                {m.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </List>
            </div>
          );
        })}
      </div>
      <Link href={`/${lang}/como-trabajo/`} className="hs-more">
        Ver cómo trabajo <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
