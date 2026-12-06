import { FlowerDoodle } from "./Doodles";

/** Placeholder shown instantly on navigation while a page's data loads. Must stay deterministic. */
export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12" aria-busy="true" aria-label="Loading">
      <div className="flex items-center gap-4">
        <FlowerDoodle className="h-14 w-14 animate-spin-slow" />
        <div className="h-12 w-72 animate-pulse rounded-2xl border-[3px] border-ink bg-paper" />
      </div>
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {["bg-bubble", "bg-mint", "bg-sun"].map((c, i) => (
          <div key={c} className={`h-72 animate-pulse rounded-[22px] border-[3px] border-ink ${c} shadow-pop`} style={{ animationDelay: `${i * 150}ms` }} />
        ))}
      </div>
    </div>
  );
}
