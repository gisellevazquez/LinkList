import { notFound } from "next/navigation";
import { Partido } from "@/components/leccion/Partido";
import { TOPICS } from "@/lib/motor/gen";

const RUTAS = [...TOPICS.map((t) => t.id as string), "mixto", "revancha"];

export const dynamicParams = false;
export function generateStaticParams() {
  return RUTAS.map((tema) => ({ tema }));
}

export default async function PaginaLeccion({ params }: { params: Promise<{ tema: string }> }) {
  const { tema } = await params;
  if (!RUTAS.includes(tema)) notFound();
  return <Partido key={tema} ruta={tema} />;
}
