/** Server-safe playful bits: marquee, bouncing title, sticker. */
import { FlowerDoodle, HeartDoodle, SparkleDoodle } from "./Doodles";

export function Marquee({ items, className = "bg-sun" }: { items: string[]; className?: string }) {
  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {items.map((t, i) => (
        <span key={i} className="flex items-center gap-8 whitespace-nowrap font-display text-xl tracking-wide md:text-2xl">
          {t}
          {i % 3 === 0 ? (
            <FlowerDoodle className="h-8 w-8 animate-spin-slow" />
          ) : i % 3 === 1 ? (
            <HeartDoodle className="h-7 w-7" />
          ) : (
            <SparkleDoodle className="h-7 w-7 animate-wiggle" />
          )}
        </span>
      ))}
    </div>
  );
  return (
    <div className={`overflow-hidden border-y-[3px] border-ink py-3 ${className}`}>
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row}
        {row}
      </div>
    </div>
  );
}

/** Each letter springs in, one after another. Deterministic, so safe to prerender. */
export function BouncyText({ text, delay = 0, className = "" }: { text: string; delay?: number; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((word, w, words) => {
        const offset = words.slice(0, w).join(" ").length + (w ? 1 : 0);
        return (
          <span key={w} className="inline-block whitespace-nowrap" aria-hidden="true">
            {[...word].map((ch, i) => (
              <span key={i} className="inline-block animate-letter" style={{ animationDelay: `${delay + (offset + i) * 35}ms` }}>
                {ch}
              </span>
            ))}
            {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        );
      })}
    </span>
  );
}

export function PageHeader({
  title,
  kicker,
  children,
  color = "bg-bubble",
}: {
  title: string;
  kicker?: string;
  children?: React.ReactNode;
  color?: string;
}) {
  return (
    <div className="relative">
      {kicker && (
        <span className={`sticker -rotate-3 ${color} animate-pop-in`} style={{ ["--r" as string]: "-3deg" }}>
          {kicker}
        </span>
      )}
      <h1 className="h-display mt-4 text-5xl leading-[0.95] md:text-6xl">
        <BouncyText text={title} />
      </h1>
      {children && <div className="mt-3 max-w-2xl animate-slide-up text-lg text-muted [animation-delay:300ms]">{children}</div>}
    </div>
  );
}
