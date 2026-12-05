/**
 * A drawn bouquet used until real photos exist. Deterministic: the same
 * colours always draw the same bouquet, so server and client markup match.
 */
type Props = {
  colors: string[]; // one entry per flower head (repeats allowed)
  wrap?: string;
  seed?: string;
  className?: string;
  maxHeads?: number;
};

function rng(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt)));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

export function BouquetArt({ colors, wrap = "#c9a27a", seed = "", className = "", maxHeads = 15 }: Props) {
  const palette = colors.length ? colors : ["#e6dcd2"];
  const count = Math.min(maxHeads, Math.max(colors.length, 5));
  const rand = rng(seed + palette.join(""));

  // Place heads on a dome, back row first so front heads overlap.
  const heads = Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const row = i % 3;
    const x = 100 + (t - 0.5) * (110 - row * 18) + (rand() - 0.5) * 14;
    const y = 78 + row * 16 - Math.sin(t * Math.PI) * 22 + (rand() - 0.5) * 8;
    const r = 15 + rand() * 5 - (count > 10 ? 2 : 0);
    return { x, y, r, color: palette[i % palette.length], row, rot: rand() * 360 };
  }).sort((a, b) => a.row - b.row);

  const isLight = (hex: string) => parseInt(hex.replace("#", ""), 16) > 0xe8e8e8;

  return (
    <svg viewBox="0 0 200 220" className={className} role="img" aria-label="Bouquet illustration">
      {/* stems */}
      {heads.map((h, i) => (
        <path key={`s${i}`} d={`M${h.x} ${h.y} Q ${(h.x + 100) / 2} 140 ${96 + (i % 3) * 4} 200`} stroke="#5c7d61" strokeWidth="2.2" fill="none" />
      ))}
      {/* leaves */}
      {[-1, 1].map((d) => (
        <ellipse key={d} cx={100 + d * 38} cy={112} rx="22" ry="8" fill="#7a9b6f" transform={`rotate(${d * -35} ${100 + d * 38} 112)`} />
      ))}
      {/* heads */}
      {heads.map((h, i) => (
        <g key={`h${i}`} transform={`rotate(${h.rot} ${h.x} ${h.y})`}>
          {Array.from({ length: 6 }, (_, p) => (
            <ellipse
              key={p}
              cx={h.x}
              cy={h.y - h.r * 0.45}
              rx={h.r * 0.42}
              ry={h.r * 0.62}
              fill={h.color}
              stroke={isLight(h.color) ? "#e3d9cc" : shade(h.color, -25)}
              strokeWidth="0.8"
              transform={`rotate(${p * 60} ${h.x} ${h.y})`}
            />
          ))}
          <circle cx={h.x} cy={h.y} r={h.r * 0.32} fill={isLight(h.color) ? "#f2d27a" : shade(h.color, -40)} />
        </g>
      ))}
      {/* wrap */}
      <path d="M48 118 L100 212 L152 118 Q100 138 48 118 Z" fill={wrap} />
      <path d="M48 118 L100 212 L74 124 Z" fill={shade(wrap, -18)} opacity="0.6" />
      {/* bow */}
      <rect x="81" y="160" width="38" height="7" rx="2" fill="#9b2c55" />
      <path d="M100 164 Q86 150 80 158 Q78 168 100 164 Z" fill="#b8436f" />
      <path d="M100 164 Q114 150 120 158 Q122 168 100 164 Z" fill="#b8436f" />
      <path d="M98 165 L91 184 L96 182 L100 167 Z M102 165 L109 184 L104 182 L100 167 Z" fill="#7f2245" />
      <circle cx="100" cy="164" r="3.5" fill="#7f2245" />
    </svg>
  );
}
