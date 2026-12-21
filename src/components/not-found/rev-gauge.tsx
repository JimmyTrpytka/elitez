/**
 * Otáčkoměr pro stránku 404: ručička se vytočí, cukne a spadne na nulu,
 * pak třikrát blikne kontrolka CHECK ENGINE. Animace jen v CSS (globals.css,
 * třídy .rev-needle / .rev-cel), při „omezit pohyb“ ručička zůstane na nule.
 */
export function RevGauge({ label }: { label: string }) {
  // 0–7 rozložené po oblouku 240° (−120° až +120° od svislice), uvnitř stupnice
  const ticks = Array.from({ length: 8 }, (_, i) => {
    const a = ((-120 + (240 / 7) * i) * Math.PI) / 180;
    return [150 + 90 * Math.sin(a), 150 - 90 * Math.cos(a) + 6];
  });
  return (
    <svg viewBox="0 0 300 220" className="mx-auto w-full max-w-xs" role="img" aria-label={label}>
      <circle
        cx="150"
        cy="150"
        r="120"
        fill="none"
        stroke="#262626"
        strokeWidth="18"
        strokeDasharray="503 1000"
        transform="rotate(150 150 150)"
      />
      <circle
        cx="150"
        cy="150"
        r="120"
        fill="none"
        stroke="#e5484d"
        strokeWidth="18"
        strokeDasharray="72 1000"
        transform="rotate(355.7 150 150)"
      />
      <g className="font-display" fontSize="16" textAnchor="middle">
        {ticks.map(([x, y], i) => (
          <text key={i} x={x.toFixed(1)} y={y.toFixed(1)} fill={i >= 6 ? "#e5484d" : "#a1a1a6"}>
            {i}
          </text>
        ))}
      </g>
      <text x="150" y="196" textAnchor="middle" className="font-display" fontSize="11" fill="#6e6e73">
        ×1000 RPM
      </text>
      <line className="rev-needle" x1="150" y1="150" x2="150" y2="72" stroke="#ffd60a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="150" cy="150" r="10" fill="#ffd60a" />
      <g className="rev-cel">
        <rect x="100" y="88" width="100" height="24" rx="5" fill="#ffd60a" />
        <text x="150" y="105" textAnchor="middle" className="font-display" fontSize="13" fontWeight="700" fill="#070707">
          CHECK ENGINE
        </text>
      </g>
    </svg>
  );
}
