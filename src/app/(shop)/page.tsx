import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { db, getSettings } from "@/lib/db";
import type { Head } from "@/lib/bouquet3d";
import { formatPKR } from "@/lib/pricing";
import { PageSkeleton } from "@/components/PageSkeleton";
import { BouquetCard } from "@/components/BouquetCard";
import { Bouquet3D } from "@/components/three/Bouquet3D";
import { BouncyText } from "@/components/Fun";
import { Reveal } from "@/components/Reveal";
import { FlowerDoodle, HeartDoodle, LeafDoodle, SparkleDoodle, SquiggleDoodle } from "@/components/Doodles";

const HERO_HEADS: Head[] = [
  { hex: "#ff5c93", type: "rose" },
  { hex: "#ffd23f", type: "sunflower" },
  { hex: "#fffdf8", type: "lily" },
  { hex: "#ff8fb8", type: "carnation" },
  { hex: "#b9a3ff", type: "daisy" },
  { hex: "#e8243c", type: "rose" },
  { hex: "#fffdf8", type: "filler" },
  { hex: "#ff9a3d", type: "daisy" },
  { hex: "#ffb3cc", type: "rose" },
  { hex: "#ffd23f", type: "sunflower" },
  { hex: "#fffdf8", type: "filler" },
  { hex: "#c81d3a", type: "carnation" },
  { hex: "#ff8fb8", type: "rose" },
];

const STEPS = [
  { t: "Choose", d: "Pick a ready-made bouquet or build one stem by stem.", c: "bg-bubble" },
  { t: "Order", d: "Choose pickup or hostel delivery and a time slot. No account needed.", c: "bg-sun" },
  { t: "We confirm", d: "We check with our florist and confirm the final price before you pay.", c: "bg-mint" },
  { t: "Collect", d: "Pay cash at handover, or by JazzCash or Easypaisa.", c: "bg-lilac" },
];

async function HomeContent() {
  await connection();
  const [featured, settings] = await Promise.all([
    db.bouquet.findMany({ where: { featured: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    getSettings(),
  ]);

  const facts = [
    { k: "Pickup", v: settings.pickupPoint, c: "bg-mint" },
    { k: "Delivery", v: `${formatPKR(settings.deliveryFee)}. ${settings.deliveryArea}`, c: "bg-sky" },
    { k: "Notice", v: `Order at least ${settings.minLeadHours} hours ahead`, c: "bg-sun" },
  ];

  return (
    <>
      {settings.announcement && (
        <div className="mx-auto mt-4 max-w-6xl px-4">
          <p className="sticker w-full justify-center bg-mint text-center">{settings.announcement}</p>
        </div>
      )}

      {/* Hero */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-10 md:grid-cols-[1.05fr_1fr] md:pt-16">
        <div className="relative z-10">
          <h1 className="h-display text-[3.4rem] leading-[0.92] sm:text-7xl lg:text-[5.4rem]">
            <BouncyText text="Flowers," />
            <br />
            <span className="relative inline-block">
              <BouncyText text="right here" delay={300} className="relative z-10" />
              <SquiggleDoodle className="absolute -bottom-6 left-0 w-full" color="#ff8fb8" />
            </span>
            <br />
            <BouncyText text="at GIKI." delay={600} className="text-rose-600" />
          </h1>
          <p className="mt-7 max-w-md animate-slide-up text-lg text-muted [animation-delay:800ms]">
            Pick a ready-made bouquet or build your own, see the full price as you go, and collect it on campus or have it
            brought to your hostel.
          </p>
          <div className="mt-8 flex animate-slide-up flex-wrap gap-4 [animation-delay:950ms]">
            <Link href="/bouquets" className="btn-primary px-7 py-3.5 text-lg">Browse bouquets</Link>
            <Link href="/build" className="btn-secondary px-7 py-3.5 text-lg">Build your own</Link>
          </div>
          {!settings.orderingOpen && (
            <p className="sticker mt-6 rotate-1 bg-tomato">Ordering is paused right now. You can still browse.</p>
          )}
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[520px]">
          <div className="absolute inset-4 animate-blob border-[3px] border-ink bg-bubble shadow-pop-lg" />
          <div className="absolute inset-10 animate-blob rounded-full border-[3px] border-dashed border-ink/40 [animation-delay:-3s]" />
          <div className="absolute inset-0">
            <Bouquet3D heads={HERO_HEADS} wrap="#ffd23f" zoom={false} />
          </div>
          <SparkleDoodle className="absolute left-2 top-6 h-12 w-12 animate-float" />
          <HeartDoodle className="absolute right-4 top-2 h-14 w-14 animate-float-slow" style={{ ["--r" as string]: "14deg" }} />
          <LeafDoodle className="absolute bottom-10 left-0 h-14 w-14 animate-float-slow" style={{ ["--r" as string]: "-20deg" }} />
        </div>
      </section>

      {/* Practical details */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="grid overflow-hidden rounded-[22px] border-[3px] border-ink bg-paper shadow-pop sm:grid-cols-3">
          {facts.map((f, i) => (
            <div key={f.k} className={`flex items-start gap-3 p-5 ${i ? "border-t-[3px] border-ink sm:border-l-[3px] sm:border-t-0" : ""}`}>
              <span className={`mt-1 h-4 w-4 shrink-0 rounded-full border-[3px] border-ink ${f.c}`} />
              <div>
                <p className="font-display text-xl">{f.k}</p>
                <p className="text-sm text-muted">{f.v}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <h2 className="h-display text-center text-5xl">How it works</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.t} delay={i * 110}>
              <div className={`card card-hover relative h-full p-6 pt-10 ${i % 2 ? "rotate-2" : "-rotate-2"} hover:rotate-0`}>
                <span className={`absolute -top-6 left-5 grid h-14 w-14 place-items-center rounded-full border-[3px] border-ink font-display text-3xl shadow-pop ${s.c}`}>
                  {i + 1}
                </span>
                <h3 className="font-display text-2xl tracking-wide">{s.t}</h3>
                <p className="mt-2 text-muted">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Favourites */}
      <section className="mx-auto max-w-6xl px-4">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="h-display text-5xl">Popular bouquets</h2>
          <Link href="/bouquets" className="btn-secondary">See all bouquets</Link>
        </Reveal>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((b, i) => (
            <Reveal key={b.id} delay={i * 120}>
              <BouquetCard b={b} index={i} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Build CTA */}
      <section className="mx-auto mt-24 max-w-6xl px-4">
        <Reveal>
          <div className="card relative overflow-hidden bg-mint p-8 shadow-pop-lg md:p-14">
            <FlowerDoodle className="absolute -right-10 -top-10 h-48 w-48 animate-spin-slow opacity-90" color="#ffd23f" />
            <FlowerDoodle className="absolute -bottom-12 right-40 h-32 w-32 animate-spin-slow [animation-direction:reverse]" color="#b9a3ff" />
            <div className="relative max-w-xl">
              <h2 className="h-display text-5xl leading-none md:text-6xl">Build your own</h2>
              <p className="mt-4 text-lg">
                Choose each stem, the wrapping and any extras. A 3D preview updates as you go, and you see the price before
                you order.
              </p>
              <Link href="/build" className="btn-sun mt-7 px-7 py-3.5 text-lg">Open the builder</Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Other links */}
      <section className="mx-auto mt-16 grid max-w-6xl gap-8 px-4 md:grid-cols-3">
        {[
          { q: "Not sure what to get?", a: "Answer five questions and get suggestions within your budget.", href: "/finder", c: "bg-sun", cta: "Gift quiz" },
          { q: "Already ordered?", a: "Check your order's status with your code and phone number.", href: "/track", c: "bg-sky", cta: "Track an order" },
          { q: "Need help?", a: "Cancellations, changes or a problem with an order.", href: "/support", c: "bg-bubble", cta: "Contact us" },
        ].map((x, i) => (
          <Reveal key={x.q} delay={i * 100}>
            <Link href={x.href} className={`card card-hover group block h-full p-6 ${x.c}`}>
              <p className="font-display text-2xl">{x.q}</p>
              <p className="mt-1">{x.a}</p>
              <span className="mt-4 inline-block font-bold transition group-hover:translate-x-2">{x.cta} →</span>
            </Link>
          </Reveal>
        ))}
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
