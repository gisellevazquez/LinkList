import type { Metadata, Viewport } from "next";
import { variablesDeFondo } from "@/lib/arte";
import { Sakuga } from "@/components/Sakuga";
import { JuegoProvider } from "@/lib/juego/useJuego";
import "./globals.css";

const SITIO = process.env.NEXT_PUBLIC_SITE_BASE ?? "";

export const metadata: Metadata = {
  title: "Golmática · demo jugable",
  description: "Demo de Golmática: practicá Matemática de 1.er año jugando al fútbol. Sin cuentas: el progreso queda en tu dispositivo.",
};

export const viewport: Viewport = { themeColor: "#14381f", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR">
      <body style={variablesDeFondo()}>
        <JuegoProvider>{children}</JuegoProvider>
        <Sakuga />
        <a href={`${SITIO}/es/casos/golmatica/`} className="volver-portfolio">← Volver al portfolio</a>
      </body>
    </html>
  );
}
