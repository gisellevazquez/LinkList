"use client";

// Vuelve al comienzo de la página. Con "reducir movimiento" salta sin animación.
export default function BackToTop() {
  const up = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    // El foco acompaña, para quien navega con teclado o lector de pantalla.
    const title = document.querySelector<HTMLElement>("main h1");
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  };
  return (
    <button type="button" className="proj-top glass-card" onClick={up}>
      <span aria-hidden="true">↑</span> Volver arriba
    </button>
  );
}
