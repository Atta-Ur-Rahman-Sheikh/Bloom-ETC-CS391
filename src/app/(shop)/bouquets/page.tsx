import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import type { Metadata } from "next";
import { db, split } from "@/lib/db";
import { OCCASIONS } from "@/lib/constants";
import { BouquetCard } from "@/components/BouquetCard";

export const metadata: Metadata = { title: "Bouquets" };

async function BouquetsPageContent({ searchParams }: PageProps<"/bouquets">) {
  const { occasion } = await searchParams;
  const active = typeof occasion === "string" ? occasion : "";
  const all = await db.bouquet.findMany({ orderBy: [{ available: "desc" }, { sortOrder: "asc" }] });
  const list = active ? all.filter((b) => split(b.occasions).includes(active)) : all;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="h-display text-4xl">Ready-made bouquets</h1>
      <p className="mt-2 text-muted">A small, curated set our partner florist can make reliably. Add a card or extras on the next step.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/bouquets" className={`chip ${!active ? "chip-on" : ""}`}>All</Link>
        {OCCASIONS.map((o) => (
          <Link key={o.key} href={`/bouquets?occasion=${o.key}`} className={`chip ${active === o.key ? "chip-on" : ""}`}>
            <span>{o.emoji}</span> {o.label}
          </Link>
        ))}
      </div>

      {list.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((b) => (
            <BouquetCard key={b.id} b={b} />
          ))}
        </div>
      ) : (
        <div className="card mt-8 p-10 text-center text-muted">
          No ready-made bouquet is tagged for this occasion yet.{" "}
          <Link href="/build" className="font-semibold text-rose-600">Build your own</Link> instead?
        </div>
      )}
    </div>
  );
}

export default function BouquetsPage(props: PageProps<"/bouquets">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BouquetsPageContent {...props} />
    </Suspense>
  );
}
