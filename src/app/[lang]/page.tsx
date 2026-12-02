import AeroBackground from "@/components/AeroBackground";
import ChooseTiles from "@/components/ChooseTiles";
import HomeContact from "@/components/HomeContact";
import HomeFeatured from "@/components/HomeFeatured";
import HomeModes from "@/components/HomeModes";
import ScrambleName from "@/components/ScrambleName";
import type { TileData } from "@/components/tiles-data";
import { readMarkdown, renderMarkdown, type Lang } from "@/lib/content";

// Textos de los cuadrados: son los de content/es/personal.md y enterprise.md.
const TILES: TileData[] = [
  {
    slug: "personal",
    title: "Personal",
    items: [
      { name: "XR", text: "Experiencias inmersivas en las que paso del concepto a algo que se puede probar." },
      { name: "Apps", text: "Productos propios que nacen de una necesidad concreta." },
    ],
  },
  {
    slug: "enterprise",
    title: "Enterprise",
    items: [{ name: "", text: "Diseño para procesos complejos, con varios actores y mucho por definir." }],
  },
];

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  // home.md: la presentación (nombre, rol y texto corto). El recorrido vive en Personal y Enterprise.
  const hero = readMarkdown(lang, "home.md");
  // La primera línea (# Nombre) se dibuja como firma; el resto de la presentación sigue como markdown.
  const [nameLine, ...heroRest] = hero.split("\n");
  const name = nameLine.replace(/^#\s*/, "").trim();
  // Dos líneas: el primer nombre y el resto ("Giselle" / "Vázquez Chan").
  const [first, ...rest] = name.split(" ");
  const nameLines = [first, rest.join(" ")].filter(Boolean);

  return (
    <div className="aero home">
      <AeroBackground />

      <section className="hero">
        <ScrambleName lines={nameLines} />
        <div dangerouslySetInnerHTML={{ __html: renderMarkdown(heroRest.join("\n")) }} />
      </section>

      <ChooseTiles lang={lang} tiles={TILES} />

      <HomeFeatured lang={lang} />
      <HomeModes lang={lang} />
      <HomeContact />
    </div>
  );
}
