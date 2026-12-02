import type { CSSProperties } from "react";
import Link from "next/link";
import { GROUPS } from "@/lib/personal";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
// Destacados de la Home: solo Personal (Enterprise va aparte). Los textos son los de src/lib/personal.ts.
const ORDER = ["PanflowXR", "Urbex", "Golmática"];
// Versión corta para la Home (la página Personal conserva el texto completo).
const SHORT: Record<string, string> = {
  Golmática: "Práctica de matemática a través del fútbol. Cada tema es un torneo.",
};

export default function HomeFeatured({ lang }: { lang: string }) {
  const all = GROUPS.flatMap((g) => g.featured);
  const items = ORDER.map((t) => all.find((f) => f.title === t)).filter((f) => f !== undefined);
  return (
    <section className="hs" aria-labelledby="home-destacados">
      <h2 id="home-destacados">Proyectos propios destacados</h2>
      <div className="hf-grid">
        {items.map((f) => (
          <Link key={f.title} href={`/${lang}${f.href}`} className="hf-card glass-card" style={{ "--tone": f.tone } as CSSProperties}>
            <span className="pv-cover" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {f.cover ? <img src={`${base}${f.cover}`} alt="" loading="lazy" /> : <span className="pv-orb" />}
            </span>
            <span className="hf-body">
              <span className="pv-meta">
                <span className="pv-year">{f.year}</span>
                {f.tag && <span className="pv-tag">{f.tag}</span>}
              </span>
              <strong className="hf-title">{f.title}</strong>
              <span className="hf-text">{SHORT[f.title] ?? f.text}</span>
              <span className="hf-go" aria-hidden="true">
                Ver el caso <span className="hf-arrow">→</span>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
