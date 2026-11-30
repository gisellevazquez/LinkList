import { notFound } from "next/navigation";
import AeroBackground from "@/components/AeroBackground";
import PersonalPage from "@/components/PersonalPage";
import ProjectGrid from "@/components/ProjectGrid";
import { EXTRA, LANGS, PAGES, readContent, type Lang } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.flatMap((lang) => Object.keys({ ...PAGES, ...EXTRA }).map((page) => ({ lang, page })));
}

// Páginas con listas de proyectos: las piezas van como tarjetas sobre el fondo.
const HUBS = ["personal", "enterprise"];

export default async function Page({ params }: { params: Promise<{ lang: string; page: string }> }) {
  const { page, ...rest } = await params;
  const lang = rest.lang as Lang;

  const common = PAGES[page];
  if (page === "personal") {
    return (
      <div className="aero">
        <AeroBackground />
        <PersonalPage lang={lang} />
      </div>
    );
  }
  if (common) {
    const html = readContent(lang, common.file);
    return (
      <div className="aero">
        <AeroBackground />
        {HUBS.includes(page) ? (
          <article className="prose hub" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <article className="prose glass-card page-card" dangerouslySetInnerHTML={{ __html: html }} />
        )}
      </div>
    );
  }

  if (page === "otros-apps") {
    return <ProjectGrid lang={lang} group="apps" title="Otros proyectos de Apps" intro="Del más viejo al más nuevo: el recorrido de diseño se nota." />;
  }
  const entry = EXTRA[page];
  if (!entry) notFound();
  return <article className="prose" dangerouslySetInnerHTML={{ __html: readContent(lang, entry.file) }} />;
}
