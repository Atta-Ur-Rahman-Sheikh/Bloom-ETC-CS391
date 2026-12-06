import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicCatalog, getSettings, split } from "@/lib/db";
import { occasionLabel } from "@/lib/constants";
import { headsForBouquet } from "@/lib/bouquet3d";
import { BouncyText } from "@/components/Fun";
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
      <ReadyOrderPanel
        bouquet={b}
        catalog={catalog}
        orderingOpen={settings.orderingOpen}
        heads={headsForBouquet(b)}
        wrap={WRAPS[idx % WRAPS.length]}
        bg={BG[idx % BG.length]}
      >
        <h1 className="h-display text-5xl leading-none md:text-6xl">
          <BouncyText text={b.name} />
        </h1>
        <p className="mt-4 animate-slide-up text-lg text-muted [animation-delay:250ms]">{b.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {split(b.occasions).map((o, i) => (
            <span key={o} className={`badge px-3 py-1 text-sm ${BG[(i + 1) % BG.length]}`}>{occasionLabel(o)}</span>
          ))}
        </div>
      </ReadyOrderPanel>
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
