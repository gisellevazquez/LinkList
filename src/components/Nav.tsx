"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PrismControls from "./PrismControls";
import ThemeToggle from "./ThemeToggle";

export type NavItem = { href: string; label: string };

export default function Nav({ items }: { items: NavItem[] }) {
  const pathname = usePathname() ?? "";
  const isCurrent = (href: string) => pathname === href || pathname === href.replace(/\/$/, "");
  // los prismas solo viven en las páginas comunes (las mismas del menú)
  const hasPrisms = items.some((it) => isCurrent(it.href));
  // las páginas de proyecto con nubes también llevan el switch de efectos (sin el botón de triángulos)
  const hasClouds = pathname.includes("/proyectos/pedidosya");
  return (
    <nav aria-label="Principal" className="nav">
      {items.map((it) => (
        <Link key={it.href} href={it.href} aria-current={isCurrent(it.href) ? "page" : undefined}>
          {it.label}
        </Link>
      ))}
      <ThemeToggle />
      {hasPrisms && <PrismControls />}
      {!hasPrisms && hasClouds && <PrismControls showThrow={false} />}
    </nav>
  );
}
