// Raíz del sitio: lleva al español. Con meta refresh y link explícitos, con el prefijo del sitio (GitHub Pages).
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function Root() {
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${BASE}/es/`} />
      <p style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
        <a href={`${BASE}/es/`}>Entrar al sitio</a>
      </p>
    </>
  );
}
