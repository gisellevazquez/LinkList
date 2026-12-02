// Contacto de la Home: el correo de Proton (elegido por Gise para no exponer el personal) y LinkedIn.
const EMAIL = "bioskop.hq@proton.me";
const LINKEDIN = "https://www.linkedin.com/in/giselle-vazquez/";

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

export default function HomeContact() {
  return (
    <section className="hs" aria-labelledby="home-contacto">
      <h2 id="home-contacto">Contacto</h2>
      <div className="hc-panel glass-card">
        <a className="hc-row" href={`mailto:${EMAIL}`}>
          <span className="hc-text">
            <span className="hc-label">Correo</span>
            <span className="hc-value">{EMAIL}</span>
          </span>
          <span className="hc-go">
            <Arrow />
          </span>
        </a>
        <a className="hc-row" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
          <span className="hc-text">
            <span className="hc-label">LinkedIn</span>
            <span className="hc-value">giselle-vazquez</span>
          </span>
          <span className="hc-go">
            <Arrow />
          </span>
          <span className="sr-only"> (se abre en una pestaña nueva)</span>
        </a>
      </div>
    </section>
  );
}
