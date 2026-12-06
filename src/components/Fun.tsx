/** Server-safe animated text and page header. */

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

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode; color?: string }) {
  return (
    <div className="relative">
      <h1 className="h-display text-5xl leading-[0.95] md:text-6xl">
        <BouncyText text={title} />
      </h1>
      {children && <div className="mt-3 max-w-2xl animate-slide-up text-lg text-muted [animation-delay:300ms]">{children}</div>}
    </div>
  );
}
