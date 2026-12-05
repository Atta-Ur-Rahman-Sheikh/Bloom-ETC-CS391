/**
 * Flat cartoon bouquet for cards and thumbnails (the 3D viewer is used on
 * detail pages). Deterministic, so server and client markup match.
 */
type Props = {
  colors: string[];
  wrap?: string;
  seed?: string;
  className?: string;
  maxHeads?: number;
  face?: boolean;
};

const INK = "#1d1626";

function rng(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const isLight = (hex: string) => parseInt(hex.replace("#", ""), 16) > 0xe8e8e8;

export function BouquetArt({ colors, wrap = "#e7b98a", seed = "", className = "", maxHeads = 13, face = true }: Props) {
  const palette = colors.length ? colors : ["#ffd0e1"];
  const count = Math.min(maxHeads, Math.max(colors.length, 5));
  const rand = rng(seed + palette.join(""));

  const heads = Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const row = i % 3;
    const x = 100 + (t - 0.5) * (112 - row * 20) + (rand() - 0.5) * 12;
    const y = 76 + row * 15 - Math.sin(t * Math.PI) * 24 + (rand() - 0.5) * 8;
    const r = 16 + rand() * 4 - (count > 10 ? 2 : 0);
    return { x, y, r, color: palette[i % palette.length], row, rot: rand() * 360, petals: 5 + Math.floor(rand() * 2) };
  }).sort((a, b) => a.row - b.row);

  return (
    <svg viewBox="0 0 200 220" className={className} role="img" aria-label="Bouquet illustration">
      {heads.map((h, i) => (
        <path key={`s${i}`} d={`M${h.x} ${h.y} Q ${(h.x + 100) / 2} 140 ${96 + (i % 3) * 4} 196`} stroke={INK} strokeWidth="5.5" fill="none" strokeLinecap="round" />
      ))}
      {heads.map((h, i) => (
        <path key={`g${i}`} d={`M${h.x} ${h.y} Q ${(h.x + 100) / 2} 140 ${96 + (i % 3) * 4} 196`} stroke="#3fae5a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      ))}
      {[-1, 1].map((d) => (
        <ellipse key={d} cx={100 + d * 40} cy={114} rx="23" ry="10" fill="#52c46e" stroke={INK} strokeWidth="3" transform={`rotate(${d * -35} ${100 + d * 40} 114)`} />
      ))}
      {heads.map((h, i) => (
        <g key={`h${i}`} transform={`rotate(${h.rot} ${h.x} ${h.y})`}>
          {Array.from({ length: h.petals }, (_, p) => (
            <ellipse
              key={p}
              cx={h.x}
              cy={h.y - h.r * 0.48}
              rx={h.r * 0.44}
              ry={h.r * 0.6}
              fill={h.color}
              stroke={INK}
              strokeWidth="2.6"
              transform={`rotate(${(p * 360) / h.petals} ${h.x} ${h.y})`}
            />
          ))}
          <circle cx={h.x} cy={h.y} r={h.r * 0.34} fill={isLight(h.color) ? "#ffd23f" : "#ffe9a8"} stroke={INK} strokeWidth="2.6" />
        </g>
      ))}
      {/* wrap */}
      <path d="M46 118 L100 212 L154 118 Q100 140 46 118 Z" fill={wrap} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M46 118 L100 212 L76 126 Z" fill={INK} opacity="0.12" />
      {face && (
        <g>
          <circle cx="90" cy="148" r="3.2" fill={INK} />
          <circle cx="110" cy="148" r="3.2" fill={INK} />
          <path d="M94 155 Q100 161 106 155" stroke={INK} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <ellipse cx="83" cy="155" rx="5" ry="3" fill="#ff8fb8" opacity="0.8" />
          <ellipse cx="117" cy="155" rx="5" ry="3" fill="#ff8fb8" opacity="0.8" />
        </g>
      )}
      {/* bow */}
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M100 176 Q82 160 76 172 Q76 184 100 176 Z" fill="#ff5c93" />
        <path d="M100 176 Q118 160 124 172 Q124 184 100 176 Z" fill="#ff5c93" />
        <path d="M98 178 L90 198 L96 195 L100 180 Z M102 178 L110 198 L104 195 L100 180 Z" fill="#e93d7a" />
        <circle cx="100" cy="176" r="5" fill="#e93d7a" />
      </g>
    </svg>
  );
}
