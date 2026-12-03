import Link from "next/link";
import { notFound } from "next/navigation";
import AllRxBackdrop from "@/components/AllRxBackdrop";
import AeroBackground from "@/components/AeroBackground";
import BackToTop from "@/components/BackToTop";
import CloudsCanvas from "@/components/CloudsCanvas";
import CyphireBackdrop from "@/components/CyphireBackdrop";
import DixonBackdrop from "@/components/DixonBackdrop";
import ScrollTint from "@/components/ScrollTint";
import { LANGS, readMarkdown, readSection, renderMarkdown, type Lang } from "@/lib/content";
import { PROJECTS, TONES } from "@/lib/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.flatMap((lang) => PROJECTS.map((p) => ({ lang, slug: p.slug })));
}

export default async function Proyecto({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug, ...rest } = await params;
  const lang = rest.lang as Lang;
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  if (idx < 0) notFound();
  const project = PROJECTS[idx];
  // Anterior y siguiente: dentro de la misma categoría, en orden cronológico (sin los destacados).
  const series = PROJECTS.filter((p) => p.group === project.group && !p.featured);
  const at = series.findIndex((p) => p.slug === slug);
  const prev = at > 0 ? series[at - 1] : undefined;
  const next = at >= 0 ? series[at + 1] : undefined;
  const tones = project.tones ?? TONES;

  // El markdown se corta en secciones por cada "## ": la primera es la portada del proyecto.
  const md = project.section ? readSection(lang, project.file, project.section) : readMarkdown(lang, `proyectos/${project.file}`);
  const chunks = md.split(/\n(?=## )/).map((c) => c.trim()).filter(Boolean);

  return (
    <div className={`proj ${project.world ? `world-dixon world-${project.world}` : "aero"} ${project.single ? "proj-single" : ""}`} style={{ "--tone": tones[0] } as React.CSSProperties}>
      {project.world ? (
        project.world === "cyphire" ? <CyphireBackdrop /> : project.world === "allrx" ? <AllRxBackdrop /> : <DixonBackdrop />
      ) : (
        <>
          <AeroBackground />
          <div className="proj-wash" aria-hidden="true" />
          <ScrollTint tones={tones} />
        </>
      )}
      {project.clouds && <CloudsCanvas />}
      <div className="proj-wrap">
        <Link href={`/${lang}/personal/`} className="proj-back">
          ← Personal
        </Link>
        {chunks.map((c, i) => (
          <section key={i} className={`proj-sec glass-card ${i === 0 ? "proj-hero" : ""}`} data-tone={i}>
            <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(c) }} />
          </section>
        ))}
        {(prev || next) && (
          <nav className="proj-pager" aria-label="Otros proyectos">
            {prev && (
              <Link href={`/${lang}/proyectos/${prev.slug}/`} className="proj-next proj-prev glass-card">
                <span>← Anterior · {prev.year}</span>
                <strong>{prev.title}</strong>
              </Link>
            )}
            {next && (
              <Link href={`/${lang}/proyectos/${next.slug}/`} className="proj-next proj-fwd glass-card">
                <span>Siguiente · {next.year} →</span>
                <strong>{next.title}</strong>
              </Link>
            )}
          </nav>
        )}
        <BackToTop />
      </div>
    </div>
  );
}
