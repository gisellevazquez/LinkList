import type { CSSProperties } from "react";

// Fondo decorativo de las páginas comunes: cielo y luz (los prismas 3D van en PrismCanvas).
const BUBBLES = [
  { s: 9, x: 6, y: 14, d: 0 },
  { s: 4.5, x: 86, y: 9, d: 2 },
  { s: 13, x: 78, y: 38, d: 1 },
  { s: 6, x: 12, y: 58, d: 3 },
  { s: 3.2, x: 52, y: 22, d: 4 },
  { s: 8, x: 92, y: 74, d: 2.5 },
  { s: 5, x: 34, y: 82, d: 1.5 },
];

export default function AeroBackground() {
  return (
    <div className="aero-bg" aria-hidden="true">
      <div className="aero-flare" />
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="bubble"
          style={{ "--s": `${b.s}rem`, "--x": `${b.x}%`, "--y": `${b.y}%`, "--d": `${b.d}s` } as CSSProperties}
        />
      ))}


      <div className="aero-hill aero-hill-a" />
      <div className="aero-hill aero-hill-b" />
    </div>
  );
}
