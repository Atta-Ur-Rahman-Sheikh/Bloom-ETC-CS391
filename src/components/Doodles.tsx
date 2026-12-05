/** Hand-drawn style stickers with ink outlines. Decorative only. */
const INK = "#1d1626";
type P = { className?: string; style?: React.CSSProperties; color?: string };

export function FlowerDoodle({ className = "", style, color = "#ff8fb8" }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="50" cy="27" rx="17" ry="22" fill={color} stroke={INK} strokeWidth="5" transform={`rotate(${a} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="14" fill="#ffd23f" stroke={INK} strokeWidth="5" />
      <circle cx="45" cy="47" r="2.5" fill={INK} />
      <circle cx="55" cy="47" r="2.5" fill={INK} />
      <path d="M44 54 Q50 59 56 54" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function HeartDoodle({ className = "", style, color = "#ff7a59" }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <path d="M50 86 C20 64 8 46 14 30 C20 14 42 12 50 30 C58 12 80 14 86 30 C92 46 80 64 50 86 Z" fill={color} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M28 32 Q30 24 38 24" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

export function SparkleDoodle({ className = "", style, color = "#ffd23f" }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <path d="M50 6 C54 36 64 46 94 50 C64 54 54 64 50 94 C46 64 36 54 6 50 C36 46 46 36 50 6 Z" fill={color} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
    </svg>
  );
}

export function LeafDoodle({ className = "", style, color = "#7ee8c7" }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <path d="M14 86 C10 40 40 12 88 12 C88 60 60 90 14 86 Z" fill={color} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M18 82 Q50 52 76 26" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SquiggleDoodle({ className = "", style, color = INK }: P) {
  return (
    <svg viewBox="0 0 200 40" className={className} style={style} aria-hidden="true">
      <path d="M5 20 Q20 2 35 20 T65 20 T95 20 T125 20 T155 20 T185 20" stroke={color} strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Small cartoon flower icon for a flower type, used in the builder pantry. */
export function FlowerIcon({ type, color, className = "" }: { type: string; color: string; className?: string }) {
  const petals =
    type === "sunflower" ? 12 : type === "daisy" ? 14 : type === "lily" ? 6 : type === "filler" ? 0 : type === "carnation" ? 10 : 7;
  const center = type === "sunflower" ? "#6b3f1d" : type === "lily" || type === "daisy" ? "#ffd23f" : color;
  if (type === "filler")
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        {[[50, 30], [30, 50], [70, 48], [42, 70], [64, 70], [50, 50]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="12" fill={color} stroke={INK} strokeWidth="5" />
        ))}
      </svg>
    );
  const long = type === "lily" || type === "sunflower" || type === "daisy";
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {Array.from({ length: petals }, (_, i) => (
        <ellipse
          key={i}
          cx="50"
          cy={long ? 22 : 28}
          rx={type === "daisy" ? 6 : long ? 11 : 15}
          ry={long ? 24 : 19}
          fill={color}
          stroke={INK}
          strokeWidth="4.5"
          transform={`rotate(${(360 / petals) * i} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r={type === "sunflower" ? 19 : 13} fill={center} stroke={INK} strokeWidth="5" />
      {type === "rose" && <path d="M42 50 Q50 40 58 50 Q50 58 44 52" stroke={INK} strokeWidth="3.5" fill="none" />}
    </svg>
  );
}
