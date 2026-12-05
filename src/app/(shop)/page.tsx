import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { connection } from "next/server";
import { db, getSettings } from "@/lib/db";
import { BouquetCard } from "@/components/BouquetCard";
import { BouquetArt } from "@/components/BouquetArt";

const STEPS = [
  { t: "Choose", d: "Pick a ready-made bouquet, build your own, or let the gift finder suggest one." },
  { t: "See the price", d: "The itemized price updates with every choice. No surprises." },
  { t: "We confirm", d: "We check availability with our florist and confirm your slot." },
  { t: "Hand over", d: "Pick it up on campus or have it delivered to the hostel." },
];

async function HomePageContent() {
  await connection();
  const [featured, settings] = await Promise.all([
    db.bouquet.findMany({ where: { featured: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    getSettings(),
  ]);

  return (
    <>
      {settings.announcement && (
        <div className="bg-sage-600 px-4 py-2 text-center text-sm text-white">{settings.announcement}</div>
      )}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 md:grid-cols-2 md:pt-20">
        <div>
          <p className="badge bg-rose-100 text-rose-700">For GIKI students</p>
          <h1 className="h-display mt-4 text-5xl leading-[1.05] md:text-6xl">
            Send flowers without <em className="text-rose-600">leaving campus.</em>
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">
            Choose or build a bouquet, see the price as you go, add a personal note, and pick it up on campus or have it
            delivered to the hostel.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/bouquets" className="btn-primary px-6 py-3 text-base">Browse bouquets</Link>
            <Link href="/finder" className="btn-secondary px-6 py-3 text-base">Help me choose →</Link>
          </div>
          {!settings.orderingOpen && (
            <p className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">Ordering is paused right now. You can still browse.</p>
          )}
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-6 rounded-full bg-rose-100" />
          <BouquetArt
            colors={["#c81d3a", "#f08bb0", "#f7f3ee", "#f08bb0", "#c81d3a", "#ffffff", "#f6c445", "#f08bb0", "#c81d3a", "#f7f3ee", "#8e5bb5", "#f08bb0", "#c81d3a"]}
            wrap="#f4cbd6"
            seed="hero"
            className="relative h-full w-full drop-shadow-xl"
          />
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-3">
          {[
            { i: "🌷", t: "Effortless gifting", d: "Choose, personalize, pay and arrange the handover in one place." },
            { i: "🧾", t: "Clear pricing", d: "An itemized price that updates with every choice, with no hidden charges." },
            { i: "💌", t: "A personal touch", d: "Pick the colours, the occasion and a handwritten-style message." },
          ].map((f) => (
            <div key={f.t} className="flex gap-4">
              <span className="text-3xl">{f.i}</span>
              <div>
                <h3 className="font-serif text-xl">{f.t}</h3>
                <p className="mt-1 text-sm text-muted">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between">
          <h2 className="h-display text-3xl">Student favourites</h2>
          <Link href="/bouquets" className="text-sm font-semibold text-rose-600 hover:underline">See all →</Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((b) => (
            <BouquetCard key={b.id} b={b} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="card grid gap-8 bg-gradient-to-br from-rose-50 to-paper p-8 md:grid-cols-[1fr_1.4fr] md:p-12">
          <div>
            <h2 className="h-display text-3xl">Want something of your own?</h2>
            <p className="mt-3 text-muted">
              Choose the flowers, stem counts and wrapping yourself. You&apos;ll see the price change with every stem.
            </p>
            <Link href="/build" className="btn-primary mt-6">Open the bouquet builder</Link>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s.t} className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-rose-600 text-sm font-bold text-white">{i + 1}</span>
                <div>
                  <p className="font-semibold">{s.t}</p>
                  <p className="text-sm text-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HomePageContent />
    </Suspense>
  );
}
