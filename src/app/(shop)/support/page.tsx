import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import type { Metadata } from "next";
import { getSettings } from "@/lib/db";
import { SupportForm } from "./SupportForm";
import { PageHeader } from "@/components/Fun";

export const metadata: Metadata = { title: "Help & support" };

async function SupportPageContent({ searchParams }: PageProps<"/support">) {
  const sp = await searchParams;
  const settings = await getSettings();
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-[1fr_1.3fr]">
      <div>
        <PageHeader title="Help & support" color="bg-tomato">
          Problem with an order, need to cancel, or received a damaged bouquet? Send us a message and someone from the team will reply.
        </PageHeader>
        <div className="card mt-8 rotate-1 space-y-3 bg-sun p-5">
          <p><b>Phone / WhatsApp:</b> {settings.supportPhone}</p>
          <p><b>Email:</b> {settings.supportEmail}</p>
          <p><b>Pickup point:</b> {settings.pickupPoint}</p>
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
