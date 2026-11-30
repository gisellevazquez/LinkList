import Link from "next/link";
import { notFound } from "next/navigation";
import AeroBackground from "@/components/AeroBackground";
import CloudsCanvas from "@/components/CloudsCanvas";
import ScrollTint from "@/components/ScrollTint";
import { LANGS, readMarkdown, renderMarkdown, type Lang } from "@/lib/content";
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
  const next = PROJECTS[idx + 1] && !PROJECTS[idx + 1].featured ? PROJECTS[idx + 1] : undefined;
  const tones = project.tones ?? TONES;

  // El markdown se corta en secciones por cada "## ": la primera es la portada del proyecto.
  const md = readMarkdown(lang, `proyectos/${project.file}`);
  const chunks = md.split(/\n(?=## )/).map((c) => c.trim()).filter(Boolean);

  return (
    <div className={`aero proj ${project.single ? "proj-single" : ""}`} style={{ "--tone": tones[0] } as React.CSSProperties}>
      <AeroBackground />
      <div className="proj-wash" aria-hidden="true" />
      <ScrollTint tones={tones} />
      {project.clouds && <CloudsCanvas />}
      <div className="proj-wrap">
        <Link href={project.featured ? `/${lang}/personal/` : `/${lang}/otros-apps/`} className="proj-back">
          {project.featured ? "← Personal" : "← Otros proyectos de Apps"}
        </Link>
        {chunks.map((c, i) => (
          <section key={i} className={`proj-sec glass-card ${i === 0 ? "proj-hero" : ""}`} data-tone={i}>
            <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(c) }} />
          </section>
        ))}
        {next && (
          <Link href={`/${lang}/proyectos/${next.slug}/`} className="proj-next glass-card">
            <span>Siguiente · {next.year}</span>
            <strong>{next.title}</strong>
          </Link>
        )}
      </div>
    </div>
  );
}
