import "@fontsource/press-start-2p/400.css";
import "@fontsource/rubik/400.css";
import "@fontsource/rubik/500.css";
import "@fontsource/rubik/700.css";
import "@fontsource/rubik/800.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import AeroBackground from "@/components/AeroBackground";
import ScrollTint from "@/components/ScrollTint";
import { CASES, LANGS, readContent, readMarkdown, renderMarkdown, type Lang } from "@/lib/content";

// PanflowXR: paleta del skybox del modo VR (lila, rosa, verde salvia, celeste).
const PANFLOW_TONES = ["190, 172, 245", "240, 175, 200", "170, 215, 180", "150, 205, 245"];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.flatMap((lang) => CASES.map((slug) => ({ lang, slug })));
}

export default async function Caso({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug, ...rest } = await params;
  const lang = rest.lang as Lang;
  if (!(CASES as readonly string[]).includes(slug)) notFound();
  const html = readContent(lang, `casos/${slug}.md`);

  // Golmática tiene su propio mundo (cancha, pizarra, pixel art) y una demo jugable estática.
  if (slug === "golmatica") {
    const demo = readContent(lang, "casos/_golmatica-demo.md");
    return (
      <div className="prose world world-golmatica">
        <div className="gm-demo" dangerouslySetInnerHTML={{ __html: demo }} />
        <article className="gm-board" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    );
  }
  // PanflowXR tiene su mundo: secciones de vidrio que tiñen la página con los colores del skybox, video arriba.
  if (slug === "panflowxr") {
    // Una tarjeta por cada "## " y por cada "### "; un "## " seguido de "### " comparte tarjeta con el primero.
    const parts = readMarkdown(lang, "casos/panflowxr.md")
      .split(/\n(?=###? )/)
      .map((c) => c.trim())
      .filter(Boolean);
    const chunks: string[] = [];
    for (let i = 0; i < parts.length; i++) {
      const nextIsSub = parts[i + 1]?.startsWith("### ");
      if (parts[i].startsWith("## ") && !parts[i].includes("\n") && nextIsSub) {
        chunks.push(parts[i] + "\n\n" + parts[++i]);
      } else chunks.push(parts[i]);
    }
    return (
      <div className="aero proj proj-pf" style={{ "--tone": PANFLOW_TONES[0], "--pf-sky": `url(${BASE}/casos/panflowxr/entorno-vr.webp)` } as React.CSSProperties}>
        <AeroBackground />
        <div className="pf-sky" aria-hidden="true" />
        <div className="proj-wash" aria-hidden="true" />
        <ScrollTint tones={PANFLOW_TONES} />
        <div className="proj-wrap">
          <Link href={`/${lang}/personal/`} className="proj-back">
            ← Personal
          </Link>
          {chunks.map((c, i) => (
            <section key={i} className={`proj-sec glass-card ${i === 0 ? "proj-hero" : ""}`} data-tone={i}>
              <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(c) }} />
            </section>
          ))}
        </div>
      </div>
    );
  }
  return <article className="prose case" dangerouslySetInnerHTML={{ __html: html }} />;
}
