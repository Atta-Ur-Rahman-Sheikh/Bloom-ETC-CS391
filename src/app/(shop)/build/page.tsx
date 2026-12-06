import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import type { Metadata } from "next";
import { getPublicCatalog, getSettings } from "@/lib/db";
import { Builder } from "./Builder";
import { PageHeader } from "@/components/Fun";

export const metadata: Metadata = { title: "Build your own bouquet" };

async function BuildPageContent({ searchParams }: PageProps<"/build">) {
  const sp = await searchParams;
  const [catalog, settings] = await Promise.all([getPublicCatalog(), getSettings()]);

  // The gift finder can hand over a starting point: ?stems=id:2,id:3&wrap=id&budget=2000
  const initialStems: Record<string, number> = {};
  if (typeof sp.stems === "string")
    for (const part of sp.stems.split(",")) {
      const [id, n] = part.split(":");
      if (id && Number(n) > 0) initialStems[id] = Math.floor(Number(n));
    }
  const budget = typeof sp.budget === "string" && Number(sp.budget) > 0 ? Number(sp.budget) : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <PageHeader title="Build your own bouquet" color="bg-mint">
        Choose the stems, wrapping and extras. Every option is approved by our partner florist, and the price updates as you go.
      </PageHeader>
      <Builder
        catalog={catalog}
        orderingOpen={settings.orderingOpen}
        initialStems={initialStems}
        initialWrap={typeof sp.wrap === "string" ? sp.wrap : undefined}
        initialBudget={budget}
      />
    </div>
  );
}

export default function BuildPage(props: PageProps<"/build">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BuildPageContent {...props} />
    </Suspense>
  );
}
