import Link from "next/link";
import type { TileData } from "./tiles-data";

// Los dos cuadrados para elegir (Personal / Enterprise).
// Mismo material que el resto de los paneles (ver .glass-card en globals.css); el color vive
// solo en la forma de cada cuadrado (la esfera en claro, el triángulo en oscuro).
export default function ChooseTiles({ lang, tiles }: { lang: string; tiles: TileData[] }) {
  return (
    <section className="choose" aria-label="Elegir recorrido">
      {tiles.map((t) => (
        <Link key={t.slug} href={`/${lang}/${t.slug}/`} className={`tile tile-${t.slug}`}>
          <span className="orb" aria-hidden="true" />
          <span className="tile-body">
            <h2>{t.title}</h2>
            <ul>
              {t.items.map((i) => (
                <li key={i.name || i.text}>
                  {i.name && <strong>{i.name}</strong>}
                  {i.text}
                </li>
              ))}
            </ul>
          </span>
          <span className="tile-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      ))}
    </section>
  );
}
