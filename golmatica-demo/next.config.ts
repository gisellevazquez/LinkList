import type { NextConfig } from "next";

// Demo estática: se compila a HTML (out/) y vive en /golmatica-demo/ del portfolio.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: base,
  images: { unoptimized: true },
};
export default nextConfig;
