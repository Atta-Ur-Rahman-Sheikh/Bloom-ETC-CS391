import Link from "next/link";
import { FlowerDoodle, HeartDoodle, SparkleDoodle } from "@/components/Doodles";

const NAV = [
  { href: "/bouquets", label: "Bouquets", hover: "hover:bg-bubble" },
  { href: "/build", label: "Build one", hover: "hover:bg-mint" },
  { href: "/finder", label: "Gift quiz", hover: "hover:bg-lilac" },
  { href: "/track", label: "Track", hover: "hover:bg-sky" },
];

// Every page reads live data from Postgres, so render on each request (never at build time).
export const dynamic = "force-dynamic";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-3 z-40 px-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border-[3px] border-ink bg-paper py-2 pl-3 pr-2 shadow-pop">
          <Link href="/" className="group flex items-center gap-2" aria-label="Bloom home">
            <FlowerDoodle className="h-10 w-10 transition-transform duration-500 group-hover:rotate-[360deg]" />
            <span className="font-display text-3xl tracking-wide text-ink">bloom</span>
          </Link>
          <nav className="hidden items-center gap-1.5 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`rounded-full border-[2.5px] border-transparent px-4 py-1.5 font-semibold transition-all hover:-rotate-2 hover:border-ink hover:shadow-pop-sm ${n.hover}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <Link href="/bouquets" className="btn-sun hidden py-2 md:inline-flex">
            Send flowers
          </Link>
          <details className="group relative md:hidden">
            <summary className="btn-sun list-none px-4 py-2" aria-label="Menu">Menu</summary>
            <div className="card absolute right-0 mt-3 flex w-56 flex-col gap-1 p-2">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className={`rounded-xl px-3 py-2 font-semibold ${n.hover}`}>
                  {n.label}
                </Link>
              ))}
              <Link href="/support" className="rounded-xl px-3 py-2 font-semibold hover:bg-sun">Help</Link>
            </div>
          </details>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="relative mt-24 overflow-hidden border-t-[3px] border-ink bg-ink text-paper">
        <SparkleDoodle className="absolute left-[8%] top-10 h-10 w-10 animate-float" />
        <HeartDoodle className="absolute right-[10%] top-16 h-12 w-12 animate-float-slow" style={{ ["--r" as string]: "12deg" }} />
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-6 pt-16 sm:grid-cols-3">
          <div>
            <p className="font-display text-2xl text-sun">Bloom</p>
            <p className="mt-2 max-w-xs text-paper/75">A student-run flower ordering service for GIKI. We work with a partner florist and hand over bouquets on campus.</p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-display text-xl text-bubble">Shop</p>
            <Link href="/bouquets" className="w-fit hover:text-sun hover:underline">Ready-made bouquets</Link>
            <Link href="/build" className="w-fit hover:text-sun hover:underline">Build your own</Link>
            <Link href="/finder" className="w-fit hover:text-sun hover:underline">Gift quiz</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-display text-xl text-mint">Help</p>
            <Link href="/track" className="w-fit hover:text-sun hover:underline">Track an order</Link>
            <Link href="/support" className="w-fit hover:text-sun hover:underline">Contact & support</Link>
            <Link href="/policies" className="w-fit hover:text-sun hover:underline">Orders, refunds & substitutions</Link>
          </div>
        </div>
        <p
          className="select-none whitespace-nowrap text-center font-display leading-[0.8] text-bubble"
          style={{ fontSize: "clamp(6rem, 24vw, 20rem)", WebkitTextStroke: "3px #fffdf8" }}
          aria-hidden="true"
        >
          bloom
        </p>
      </footer>
    </>
  );
}
