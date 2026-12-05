/** A one-shot burst of cartoon petals falling from the top. Positions are fixed so it renders the same everywhere. */
const COLORS = ["#ff8fb8", "#ffd23f", "#7ee8c7", "#b9a3ff", "#8fd3ff", "#ff7a59"];

export function Confetti({ count = 36 }: { count?: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      <style>{`@keyframes petal-fall{0%{transform:translate3d(0,-10vh,0) rotate(0)}100%{transform:translate3d(var(--dx),110vh,0) rotate(var(--rot))}}`}</style>
      {Array.from({ length: count }, (_, i) => {
        const left = (i * 37) % 100;
        const size = 14 + ((i * 7) % 14);
        return (
          <span
            key={i}
            className="absolute top-0 block border-[2.5px] border-ink"
            style={{
              left: `${left}%`,
              width: size,
              height: size * 1.3,
              background: COLORS[i % COLORS.length],
              borderRadius: "60% 0 60% 0",
              animation: `petal-fall ${2.6 + ((i * 13) % 20) / 10}s cubic-bezier(.3,.6,.5,1) ${((i * 11) % 15) / 10}s both`,
              ["--dx" as string]: `${((i * 23) % 120) - 60}px`,
              ["--rot" as string]: `${360 + ((i * 47) % 360)}deg`,
            }}
          />
        );
      })}
    </div>
  );
}
