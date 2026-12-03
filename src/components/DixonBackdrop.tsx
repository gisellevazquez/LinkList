// Fondo del mundo de Cyberpunk: grilla, cruces pequeñas sobre sus intersecciones y una línea de barrido.
// Geometría propia, inspirada en las láminas de Dixon. Todo es decorativo.
const CELL = 48; // mismo paso que la grilla en globals.css
const COLS = 54;
const ROWS = 30;

// Azar con semilla fija: las cruces caen siempre en el mismo lugar.
const rand = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const CROSSES = Array.from({ length: 170 }, (_, i) => ({
  col: Math.floor(rand(i) * COLS),
  row: Math.floor(rand(i + 500) * ROWS),
  size: rand(i + 900) > 0.85 ? 7 : 4, // algunas un poco más grandes
  bright: rand(i + 1300) > 0.8,
  delay: rand(i + 1700) * 7,
}));

export default function DixonBackdrop() {
  return (
    <div className="dx-bg" aria-hidden="true">
      <svg width="100%" height="100%">
        {CROSSES.map(({ col, row, size, bright, delay }, i) => {
          const x = col * CELL + 0.5;
          const y = row * CELL + 0.5;
          return (
            <path
              key={i}
              className={`dx-cross ${bright ? "dx-cross-on" : ""}`}
              d={`M${x - size} ${y}H${x + size}M${x} ${y - size}V${y + size}`}
              style={bright ? { animationDelay: `-${delay.toFixed(1)}s` } : undefined}
            />
          );
        })}
      </svg>
      <span className="dx-scan" />
    </div>
  );
}
