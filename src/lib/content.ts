import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

// Idiomas con contenido aprobado. El inglés se suma cuando se apruebe el español.
export const LANGS = ["es"] as const;
export type Lang = (typeof LANGS)[number];

// Páginas comunes (estilo Frutiger Aero). Ruta -> archivo en content/<lang>/. El orden es el del menú.
export const PAGES: Record<string, { file: string; label: Record<Lang, string> }> = {
  personal: { file: "personal.md", label: { es: "Personal" } },
  enterprise: { file: "enterprise.md", label: { es: "Enterprise" } },
  "sobre-mi": { file: "sobre-mi.md", label: { es: "Sobre mí" } },
  "como-trabajo": { file: "como-trabajo.md", label: { es: "Cómo trabajo" } },
};

// Páginas de "Otros proyectos" de Enterprise: base neutra, no van en el menú principal.
export const EXTRA: Record<string, { file: string }> = {
  "otros-enterprise": { file: "otros/enterprise.md" },
};

// Una página por caso: /<lang>/casos/<slug>/ -> content/<lang>/casos/<slug>.md
export const CASES = ["panflowxr", "urbex", "golmatica", "techint", "supervielle"] as const;

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function readMarkdown(lang: Lang, file: string): string {
  return fs.readFileSync(path.join(process.cwd(), "content", lang, file), "utf8");
}

// Toma un solo proyecto de un archivo que reúne varios: desde su <h2 id> hasta el siguiente.
// El título pasa a ser el de la página y los "###" pasan a ser sus secciones.
export function readSection(lang: Lang, file: string, id: string): string {
  const parts = readMarkdown(lang, file).split(/(?=<h2 id=")/);
  const part = parts.find((p) => p.startsWith(`<h2 id="${id}">`));
  if (!part) throw new Error(`No existe la sección "${id}" en ${file}`);
  return part.replace(/^<h2 id="[^"]*">(.*?)<\/h2>/, "# $1").replace(/^###? /gm, "## ");
}

export function renderMarkdown(md: string): string {
  const html = marked.parse(md, { async: false }) as string;
  // Las imágenes y links internos en el markdown van sin el prefijo del sitio; se agrega acá.
  const embedded = html.replace(
    /<p><a href="https?:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=)([\w-]{11})[^"]*">[^<]*<\/a><\/p>/g,
    (_m, id) =>
      `<div class="video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video de YouTube" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`,
  );
  // La demo publicada de PanflowXR (GitHub Pages) se muestra dentro de la página, con un link para abrirla aparte.
  const withDemo = embedded.replace(
    /<p><a href="(https:\/\/gisellevazquez\.github\.io\/panflowXR\/)">([^<]*)<\/a><\/p>/g,
    (_m, url, label) =>
      `<figure class="demo-embed"><div class="demo-frame"><iframe src="${url}" title="${label}" loading="lazy" allow="xr-spatial-tracking; fullscreen; autoplay" allowfullscreen></iframe></div><figcaption><a href="${url}" target="_blank" rel="noopener">Abrir en pantalla completa ↗</a></figcaption></figure>`,
  );
  return withDemo
    .replace(/(src|href)="\/(?!\/)/g, `$1="${BASE_PATH}/`)
    .replace(/<img /g, '<img loading="lazy" ')
    // Los links externos se abren en una pestaña nueva.
    .replace(/<a (href="https?:\/\/[^"]*")(?![^>]*target=)/g, '<a $1 target="_blank" rel="noopener noreferrer"');
}

export function readContent(lang: Lang, file: string): string {
  return renderMarkdown(readMarkdown(lang, file));
}
