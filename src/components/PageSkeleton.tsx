/** Placeholder shown instantly on navigation while a page's data loads. Must stay deterministic. */
export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-4 py-10" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-72 rounded-xl bg-line" />
      <div className="mt-3 h-4 w-96 max-w-full rounded bg-line/70" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-64 rounded-2xl bg-line/60" />
        ))}
      </div>
    </div>
  );
}
