import type { CSSProperties } from "react";
import Link from "next/link";
import { PROJECTS, TONES, type Project } from "@/lib/projects";

// Grilla de tarjetas de proyectos (ordenados por año), cada una con su tono pastel.
export default function ProjectGrid({ lang, group, title, intro }: { lang: string; group: Project["group"]; title: string; intro?: string }) {
  const items = PROJECTS.filter((p) => p.group === group && !p.featured);
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return (
    <div className="aero">
      <div className="proj-index">
        <h1>{title}</h1>
        {intro && <p className="proj-intro">{intro}</p>}
        <ul className="proj-cards">
          {items.map((p, i) => (
            <li key={p.slug} style={{ "--tone": (p.tones ?? TONES)[i % (p.tones ?? TONES).length] } as CSSProperties}>
              <Link href={`/${lang}/proyectos/${p.slug}/`} className="proj-card glass-card">
                <span className="proj-cover" aria-hidden="true">
                  {p.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`${base}${p.cover}`} alt="" loading="lazy" />
                  ) : (
                    <span className="proj-orb" />
                  )}
                </span>
                <span className="proj-year">{p.year}</span>
                <h2>{p.title}</h2>
                <p>{p.summary}</p>
                <span className="proj-go" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
