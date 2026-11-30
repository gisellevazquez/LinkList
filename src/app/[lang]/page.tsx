import AeroBackground from "@/components/AeroBackground";
import ChooseTiles from "@/components/ChooseTiles";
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
  // home.md: presentación, luego "Modding y documentación" y "Recorrido".
  const [hero, ...sections] = readMarkdown(lang, "home.md").split(/\n(?=## )/);
  const [modding, recorrido] = sections;

  return (
    <div className="aero">
      <AeroBackground />

      <section className="hero" dangerouslySetInnerHTML={{ __html: renderMarkdown(hero) }} />

      <ChooseTiles lang={lang} tiles={TILES} />

      <div className="strips">
        <section className="glass-card strip" dangerouslySetInnerHTML={{ __html: renderMarkdown(modding) }} />
        <section className="glass-card strip timeline" dangerouslySetInnerHTML={{ __html: renderMarkdown(recorrido) }} />
      </div>
    </div>
  );
}
