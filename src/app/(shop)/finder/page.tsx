import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import type { Metadata } from "next";
import { getPublicCatalog, split } from "@/lib/db";
import { Finder } from "./Finder";
import { PageHeader } from "@/components/Fun";

export const metadata: Metadata = { title: "Gift finder" };

async function FinderPageContent() {
  const catalog = await getPublicCatalog();
  const card = catalog.addOns.find((a) => a.available && /card/i.test(a.name));
  const bouquets = catalog.bouquets.map((b) => ({
    id: b.id,
    slug: b.slug,
    name: b.name,
    description: b.description,
    price: b.price,
    available: b.available,
    occasions: split(b.occasions),
    colorTags: split(b.colorTags),
    colors: b.colors,
    imageUrl: b.imageUrl,
    style: b.style,
  }));

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <PageHeader title="The gift quiz" kicker="🔮 30 seconds, tops" color="bg-lilac">
        Five tiny questions and we&apos;ll match you with bouquets that fit the moment and your wallet.
      </PageHeader>
      <Finder
        bouquets={bouquets}
        flowers={catalog.flowers}
        wrappings={catalog.wrappings}
        card={card ? { id: card.id, price: card.price } : null}
      />
    </div>
  );
}

export default function FinderPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FinderPageContent />
    </Suspense>
  );
}
