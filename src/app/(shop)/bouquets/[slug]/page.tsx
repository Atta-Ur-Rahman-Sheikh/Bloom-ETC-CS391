import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicCatalog, getSettings, split } from "@/lib/db";
import { occasionLabel } from "@/lib/constants";
import { formatPKR } from "@/lib/pricing";
import { headsForBouquet } from "@/lib/bouquet3d";
import { BouquetVisual } from "@/components/BouquetCard";
import { Bouquet3D } from "@/components/three/Bouquet3D";
import { BouncyText } from "@/components/Fun";
import { HeartDoodle, SparkleDoodle } from "@/components/Doodles";
import { ReadyOrderPanel } from "./ReadyOrderPanel";

export const metadata = { title: "Bouquet" };

const BG = ["bg-bubble", "bg-mint", "bg-sun", "bg-lilac", "bg-sky"];
const WRAPS = ["#ffd23f", "#b9a3ff", "#ff8fb8", "#7ee8c7", "#e7b98a"];

async function BouquetPageContent({ params }: PageProps<"/bouquets/[slug]">) {
  const { slug } = await params;
  const [catalog, settings] = await Promise.all([getPublicCatalog(), getSettings()]);
  const idx = catalog.bouquets.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const b = catalog.bouquets[idx];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/bouquets" className="chip text-sm">← All bouquets</Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="relative md:sticky md:top-24 md:self-start">
          <div className={`card relative aspect-square overflow-hidden shadow-pop-lg ${BG[idx % BG.length]}`}>
            <div
              className="absolute inset-0 opacity-20"
              style={{ backgroundImage: "radial-gradient(#1d1626 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }}
            />
            {b.imageUrl ? (
              <BouquetVisual b={b} />
            ) : (
              <Bouquet3D heads={headsForBouquet(b)} wrap={WRAPS[idx % WRAPS.length]} />
            )}
            <span className="sticker absolute right-3 top-3 rotate-6 bg-paper text-lg">{formatPKR(b.price)}</span>
            {!b.available && <span className="sticker absolute left-3 top-3 -rotate-3 bg-ink text-paper">Sold out 😢</span>}
          </div>
          <SparkleDoodle className="absolute -left-4 -top-4 h-12 w-12 animate-float" />
          <HeartDoodle className="absolute -bottom-5 -right-3 h-14 w-14 animate-float-slow" style={{ ["--r" as string]: "12deg" }} />
        </div>
        <div>
          <h1 className="h-display text-5xl leading-none md:text-6xl">
            <BouncyText text={b.name} />
          </h1>
          <p className="mt-4 animate-slide-up text-lg text-muted [animation-delay:250ms]">{b.description}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {split(b.occasions).map((o, i) => (
              <span key={o} className={`sticker text-sm ${BG[(i + 1) % BG.length]} ${i % 2 ? "rotate-2" : "-rotate-2"}`}>{occasionLabel(o)}</span>
            ))}
          </div>
          <div className="card mt-8 p-5">
            <ReadyOrderPanel bouquet={b} catalog={catalog} orderingOpen={settings.orderingOpen} />
          </div>
          <p className="mt-4 text-xs text-muted">
            The 3D preview is a cartoon sketch. Flowers are natural and seasonal, so the exact look may vary a little. If a
            flower isn&apos;t available, we only substitute it with your permission.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function BouquetPage(props: PageProps<"/bouquets/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BouquetPageContent {...props} />
    </Suspense>
  );
}
