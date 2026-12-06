import Link from "next/link";
import { logout } from "../actions";
import { FlowerDoodle } from "@/components/Doodles";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/catalogue", label: "Catalogue" },
  { href: "/admin/slots", label: "Slots" },
  { href: "/admin/support", label: "Support" },
  { href: "/admin/settings", label: "Settings" },
];

export const metadata = { robots: { index: false } };

// Every page reads live data from Postgres, so render on each request (never at build time).
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b-[3px] border-ink bg-paper">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/admin" className="group flex items-center gap-2">
            <FlowerDoodle className="h-9 w-9 transition-transform duration-500 group-hover:rotate-[360deg]" />
            <span className="font-display text-2xl">bloom</span>
            <span className="badge bg-sun">admin</span>
          </Link>
          <nav className="flex flex-1 flex-wrap gap-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-full border-2 border-transparent px-3 py-1 text-sm font-semibold transition hover:border-ink hover:bg-bubble hover:shadow-pop-sm">
                {n.label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="chip text-xs" target="_blank">View site ↗</Link>
          <form action={logout}>
            <button className="chip bg-tomato text-xs">Log out</button>
          </form>
        </div>
      </header>
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">{children}</div>
    </div>
  );
}
