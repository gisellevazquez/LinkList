// Sitio estático para GitHub Pages.
// Si el sitio queda en usuario.github.io/NOMBRE/, definir NEXT_PUBLIC_BASE_PATH=/NOMBRE al compilar.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
};

export default nextConfig;
