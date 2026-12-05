import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import type { Metadata } from "next";
import { db, split } from "@/lib/db";
import { OCCASIONS } from "@/lib/constants";
import { BouquetCard } from "@/components/BouquetCard";
import { PageHeader } from "@/components/Fun";
import { Reveal } from "@/components/Reveal";
import { FlowerDoodle, SparkleDoodle } from "@/components/Doodles";

export const metadata: Metadata = { title: "Bouquets" };

async function BouquetsPageContent({ searchParams }: PageProps<"/bouquets">) {
  const { occasion } = await searchParams;
  const active = typeof occasion === "string" ? occasion : "";
  const all = await db.bouquet.findMany({ orderBy: [{ available: "desc" }, { sortOrder: "asc" }] });
  const list = active ? all.filter((b) => split(b.occasions).includes(active)) : all;

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-12">
      <SparkleDoodle className="absolute right-6 top-10 hidden h-14 w-14 animate-float md:block" />
      <FlowerDoodle className="absolute right-28 top-28 hidden h-20 w-20 animate-spin-slow md:block" color="#b9a3ff" />
      <PageHeader title="Ready-made bouquets" kicker="💐 the shelf">
        A small, curated set our partner florist makes reliably. Add a card or treats on the next step.
      </PageHeader>

      <div className="mt-8 flex flex-wrap gap-2.5">
        <Link href="/bouquets" className={`chip ${!active ? "chip-on" : ""}`}>✿ All</Link>
        {OCCASIONS.map((o) => (
          <Link key={o.key} href={`/bouquets?occasion=${o.key}`} className={`chip ${active === o.key ? "chip-on" : ""}`}>
            <span>{o.emoji}</span> {o.label}
          </Link>
        ))}
      </div>

      {list.length ? (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((b, i) => (
            <Reveal key={b.id} delay={(i % 3) * 90}>
              <BouquetCard b={b} index={i} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="card mt-10 bg-sun p-10 text-center">
          <p className="text-5xl">🥺</p>
          <p className="mt-3 font-display text-2xl">Nothing tagged for this one yet.</p>
          <Link href="/build" className="btn-primary mt-5">Build your own instead</Link>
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
