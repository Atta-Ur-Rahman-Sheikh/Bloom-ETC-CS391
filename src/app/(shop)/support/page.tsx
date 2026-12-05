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
        <PageHeader title="Help & support" kicker="🛟 we got you" color="bg-tomato">
          Problem with an order, need to cancel, or got a squished bouquet? Tell us and a real human from the team will get back to you.
        </PageHeader>
        <div className="card mt-8 rotate-1 space-y-3 bg-sun p-5">
          <p className="flex gap-2"><span>📞</span><span><b>Phone / WhatsApp:</b> {settings.supportPhone}</span></p>
          <p className="flex gap-2"><span>✉️</span><span><b>Email:</b> {settings.supportEmail}</span></p>
          <p className="flex gap-2"><span>📍</span><span><b>Pickup point:</b> {settings.pickupPoint}</span></p>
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
