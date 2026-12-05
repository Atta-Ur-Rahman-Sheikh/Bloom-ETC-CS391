import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicCatalog, getSettings, split } from "@/lib/db";
import { occasionLabel } from "@/lib/constants";
import { BouquetVisual } from "@/components/BouquetCard";
import { ReadyOrderPanel } from "./ReadyOrderPanel";

export const metadata = { title: "Bouquet" };

async function BouquetPageContent({ params }: PageProps<"/bouquets/[slug]">) {
  const { slug } = await params;
  const [catalog, settings] = await Promise.all([getPublicCatalog(), getSettings()]);
  const b = catalog.bouquets.find((x) => x.slug === slug);
  if (!b) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/bouquets" className="text-sm text-muted hover:text-rose-600">← All bouquets</Link>
      <div className="mt-4 grid gap-10 md:grid-cols-2">
        <div className="card aspect-square overflow-hidden bg-gradient-to-b from-rose-50 to-cream p-10">
          <BouquetVisual b={b} className="mx-auto h-full" />
        </div>
        <div>
          <h1 className="h-display text-4xl">{b.name}</h1>
          <p className="mt-3 text-lg text-muted">{b.description}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {split(b.occasions).map((o) => (
              <span key={o} className="badge bg-sage-50 text-sage-700">{occasionLabel(o)}</span>
            ))}
          </div>
          <div className="card mt-6 p-5">
            <ReadyOrderPanel
              bouquet={b}
              catalog={catalog}
              orderingOpen={settings.orderingOpen}
            />
          </div>
          <p className="mt-4 text-xs text-muted">
            Photos are illustrative. Flowers are natural and seasonal, so the exact look may vary slightly. If a flower
            isn&apos;t available, we only substitute it with your permission.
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
