import Link from "next/link";

const NAV = [
  { href: "/bouquets", label: "Bouquets" },
  { href: "/build", label: "Build your own" },
  { href: "/finder", label: "Gift finder" },
  { href: "/track", label: "Track order" },
];

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/80 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-rose-600 text-lg text-white">✿</span>
            <span className="font-serif text-2xl font-semibold tracking-tight text-rose-600">Bloom</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-full px-3.5 py-2 text-sm font-medium text-ink/80 hover:bg-rose-50 hover:text-rose-700">
                {n.label}
              </Link>
            ))}
          </nav>
          <details className="relative md:hidden">
            <summary className="btn-secondary list-none px-3 py-2" aria-label="Menu">☰</summary>
            <div className="card absolute right-0 mt-2 flex w-52 flex-col p-2">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm hover:bg-rose-50">
                  {n.label}
                </Link>
              ))}
              <Link href="/support" className="rounded-lg px-3 py-2 text-sm hover:bg-rose-50">Help</Link>
            </div>
          </details>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-20 border-t border-line bg-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-muted sm:grid-cols-3">
          <div>
            <p className="font-serif text-xl text-rose-600">Bloom</p>
            <p className="mt-2 max-w-xs">Flowers for GIKI, made simple. Built by students, for students.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="font-semibold text-ink">Shop</p>
            <Link href="/bouquets" className="hover:text-rose-600">Ready-made bouquets</Link>
            <Link href="/build" className="hover:text-rose-600">Build your own</Link>
            <Link href="/finder" className="hover:text-rose-600">Gift finder</Link>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="font-semibold text-ink">Help</p>
            <Link href="/track" className="hover:text-rose-600">Track an order</Link>
            <Link href="/support" className="hover:text-rose-600">Contact & support</Link>
            <Link href="/policies" className="hover:text-rose-600">Orders, refunds & substitutions</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
