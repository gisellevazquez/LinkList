// Fondo del mundo de Cyphire: miras de francotirador que enfocan y desenfocan, como en su logo "Sniper".
// Geometría propia. Todo es decorativo.

// [x %, y %, radio, demora en segundos]
const SIGHTS = [
  [7, 22, 34, 0],
  [91, 16, 52, 2],
  [12, 68, 56, 4],
  [88, 62, 28, 1],
  [6, 92, 22, 3],
  [93, 90, 40, 5],
];

export default function CyphireBackdrop() {
  return (
    <div className="dx-bg cy-bg" aria-hidden="true">
      <svg width="100%" height="100%">
        {SIGHTS.map(([x, y, r, delay]) => (
          <svg key={`${x}-${y}`} x={`${x}%`} y={`${y}%`} overflow="visible">
            <g className="cy-sight" style={{ animationDelay: `-${delay}s` }}>
              {/* cuatro arcos y cuatro marcas */}
              <circle r={r} pathLength={100} strokeDasharray="14 11" strokeDashoffset={7} />
              <path d={`M${-r - 12} 0H${-r + 10}M${r - 10} 0H${r + 12}M0 ${-r - 12}V${-r + 10}M0 ${r - 10}V${r + 12}`} />
              <circle className="cy-dot" r={2} />
            </g>
          </svg>
        ))}
      </svg>
    </div>
  );
}
