import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getBookableSlots, getPublicCatalog, getSettings } from "@/lib/db";
import { fmtSlot } from "@/lib/format";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

async function CheckoutPageContent() {
  await connection();
  const [catalog, settings] = await Promise.all([getPublicCatalog(), getSettings()]);
  const slots = await getBookableSlots(settings.minLeadHours);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="h-display text-4xl">Checkout</h1>
      <p className="mt-2 text-muted">
        No account needed. You&apos;re sending an order request: we confirm availability and the final price before you pay.
      </p>
      <CheckoutForm
        catalog={catalog}
        settings={{
          pickupEnabled: settings.pickupEnabled,
          deliveryEnabled: settings.deliveryEnabled,
          deliveryFee: settings.deliveryFee,
          pickupPoint: settings.pickupPoint,
          deliveryArea: settings.deliveryArea,
          minLeadHours: settings.minLeadHours,
          orderingOpen: settings.orderingOpen,
        }}
        slots={slots.map((s) => ({
          id: s.id,
          method: s.method as "PICKUP" | "DELIVERY",
          label: fmtSlot(s.start, s.end),
          left: Math.max(0, s.capacity - s._count.orders),
        }))}
      />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CheckoutPageContent />
    </Suspense>
  );
}
