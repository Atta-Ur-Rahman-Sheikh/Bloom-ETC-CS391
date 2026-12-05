import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import type { Metadata } from "next";
import { getSettings } from "@/lib/db";
import { SupportForm } from "./SupportForm";

export const metadata: Metadata = { title: "Help & support" };

async function SupportPageContent({ searchParams }: PageProps<"/support">) {
  const sp = await searchParams;
  const settings = await getSettings();
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-[1fr_1.3fr]">
      <div>
        <h1 className="h-display text-4xl">Help & support</h1>
        <p className="mt-2 text-muted">
          Problem with an order, need to cancel, or got a damaged bouquet? Tell us here and someone from the team will get back to
          you.
        </p>
        <div className="card mt-6 space-y-2 p-5 text-sm">
          <p><span className="text-muted">Phone / WhatsApp:</span> {settings.supportPhone}</p>
          <p><span className="text-muted">Email:</span> {settings.supportEmail}</p>
          <p><span className="text-muted">Pickup point:</span> {settings.pickupPoint}</p>
        </div>
      </div>
      <SupportForm orderCode={typeof sp.order === "string" ? sp.order : ""} />
    </div>
  );
}

export default function SupportPage(props: PageProps<"/support">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SupportPageContent {...props} />
    </Suspense>
  );
}
