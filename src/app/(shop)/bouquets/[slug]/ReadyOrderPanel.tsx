"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { priceOrder, type Catalog } from "@/lib/pricing";
import { saveDraft } from "@/lib/draft";
import { AddOnPicker } from "@/components/AddOnPicker";
import { PriceBreakdown } from "@/components/PriceBreakdown";

type Props = {
  bouquet: { id: string; available: boolean };
  catalog: Catalog & { addOns: { id: string; name: string; description: string; price: number; cost: number; available: boolean }[] };
  orderingOpen: boolean;
};

export function ReadyOrderPanel({ bouquet, catalog, orderingOpen }: Props) {
  const router = useRouter();
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const sel = { kind: "READY" as const, bouquetId: bouquet.id, addOnIds };
  const price = priceOrder(sel, catalog, { method: "PICKUP", deliveryFee: 0 });

  return (
    <div className="space-y-5">
      <div>
        <p className="label">Add something sweet 🍬</p>
        <AddOnPicker addOns={catalog.addOns} value={addOnIds} onChange={setAddOnIds} />
      </div>
      <PriceBreakdown price={price} note="Delivery (if you choose it) is added at checkout. We confirm availability before you pay." />
      <button
        className="btn-primary w-full py-3.5 text-lg"
        disabled={!bouquet.available || !orderingOpen}
        onClick={() => {
          saveDraft(sel);
          router.push("/checkout");
        }}
      >
        {!bouquet.available ? "Currently unavailable" : !orderingOpen ? "Ordering paused" : "Continue to checkout →"}
      </button>
    </div>
  );
}
