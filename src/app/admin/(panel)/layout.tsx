import Link from "next/link";
import { logout } from "../actions";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/catalogue", label: "Catalogue" },
  { href: "/admin/slots", label: "Slots" },
  { href: "/admin/support", label: "Support" },
  { href: "/admin/settings", label: "Settings" },
];

export const metadata = { robots: { index: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/admin" className="font-serif text-xl text-rose-600">Bloom admin</Link>
          <nav className="flex flex-1 flex-wrap gap-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-lg px-3 py-1.5 text-sm text-ink/80 hover:bg-rose-50 hover:text-rose-700">
                {n.label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="text-sm text-muted hover:text-rose-600" target="_blank">View site ↗</Link>
          <form action={logout}>
            <button className="text-sm text-muted hover:text-rose-600">Log out</button>
          </form>
        </div>
      </header>
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">{children}</div>
    </div>
  );
}
