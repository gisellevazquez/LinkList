import type { CSSProperties } from "react";
import Link from "next/link";
import XRMark from "@/components/XRMark";
import { GROUPS, type Item } from "@/lib/personal";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const tone = (t: string) => ({ "--tone": t }) as CSSProperties;

function Cover({ item, small }: { item: Item; small?: boolean }) {
  return (
    <span className={`pv-cover ${small ? "pv-cover-sm" : ""}`} aria-hidden="true">
      {item.cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`${base}${item.cover}`} alt="" loading="lazy" />
      ) : (
        <span className="pv-orb" />
      )}
    </span>
  );
}

// Página "Personal": por categoría, proyectos destacados (grandes, uno debajo del otro) y una tira de "otros proyectos" por año.
export default function PersonalPage({ lang }: { lang: string }) {
  return (
    <div className="pv">
      <h1>Personal</h1>
      {GROUPS.map((g) => (
        <section key={g.id} className="pv-group" aria-labelledby={`pv-${g.id}`}>
          <header className="pv-head">
            <h2 id={`pv-${g.id}`}>{g.id === "xr" ? <XRMark label={g.title} /> : g.title}</h2>
            <p>{g.intro}</p>
          </header>

          <div className="pv-featured">
            {g.featured.map((f, i) => (
              <Link key={f.title} href={`/${lang}${f.href}`} className={`pv-feature glass-card ${i % 2 ? "pv-flip" : ""}`} style={tone(f.tone)}>
                <Cover item={f} />
                <span className="pv-body">
                  <span className="pv-meta">
                    <span className="pv-year">{f.year}</span>
                    {f.tag && <span className="pv-tag">{f.tag}</span>}
                  </span>
                  <strong className="pv-title">{f.title}</strong>
                  <span className="pv-text">{f.text}</span>
                  <span className="pv-go" aria-hidden="true">
                    Ver el caso →
                  </span>
                </span>
              </Link>
            ))}
          </div>

          <div className="pv-others">
            <div className="pv-others-head">
              <h3>Otros proyectos</h3>
              <Link href={`/${lang}${g.othersHref}`}>Ver todos →</Link>
            </div>
            <ul>
              {g.others.map((o) => (
                <li key={o.title} style={tone(o.tone)}>
                  <Link href={`/${lang}${o.href}`} className="pv-mini glass-card">
                    <Cover item={o} small />
                    <span className="pv-year">{o.year}</span>
                    <strong>{o.title}</strong>
                    <span className="pv-text">{o.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </div>
  );
}
