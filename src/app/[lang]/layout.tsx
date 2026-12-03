import ImageViewer from "@/components/ImageViewer";
import Nav from "@/components/Nav";
import ParticleField from "@/components/ParticleField";
import PrismCanvas from "@/components/PrismCanvas";
import { LANGS, PAGES, type Lang } from "@/lib/content";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = (await params).lang as Lang;
  const items = [
    { href: `/${lang}/`, label: "Inicio" },
    ...Object.entries(PAGES).map(([slug, p]) => ({ href: `/${lang}/${slug}/`, label: p.label[lang] })),
  ];
  // Las partículas solo van en las páginas comunes; cada caso tendrá su propio mundo.
  const particleRoutes = items.map((i) => i.href);
  return (
    <>
      <PrismCanvas routes={particleRoutes} />
      <ParticleField routes={particleRoutes} />
      <header className="site-header">
        <Nav items={items} />
      </header>
      <main>{children}</main>
      <ImageViewer />
    </>
  );
}
