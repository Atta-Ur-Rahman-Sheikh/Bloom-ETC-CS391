"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatPKR, priceOrder, type Catalog } from "@/lib/pricing";
import { saveDraft } from "@/lib/draft";
import { extrasFor, type Head } from "@/lib/bouquet3d";
import { AddOnPicker } from "@/components/AddOnPicker";
import { PriceBreakdown } from "@/components/PriceBreakdown";
import { Bouquet3D } from "@/components/three/Bouquet3D";
import { HeartDoodle, SparkleDoodle } from "@/components/Doodles";

type Props = {
  bouquet: { id: string; name: string; price: number; available: boolean; imageUrl: string | null };
  catalog: Catalog & { addOns: { id: string; name: string; description: string; price: number; cost: number; available: boolean }[] };
  orderingOpen: boolean;
  heads: Head[];
  wrap: string;
  bg: string;
  /** Title, description and tags, rendered on the server. */
  children: React.ReactNode;
};

/** The bouquet page body: 3D preview on the left (showing chosen extras), details and ordering on the right. */
export function ReadyOrderPanel({ bouquet, catalog, orderingOpen, heads, wrap, bg, children }: Props) {
  const router = useRouter();
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const sel = { kind: "READY" as const, bouquetId: bouquet.id, addOnIds };
  const price = priceOrder(sel, catalog, { method: "PICKUP", deliveryFee: 0 });

  return (
    <div className="mt-6 grid gap-10 md:grid-cols-2">
      <div className="relative md:sticky md:top-24 md:self-start">
        <div className={`card relative aspect-square overflow-hidden shadow-pop-lg ${bg}`}>
          {bouquet.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs from any host
            <img src={bouquet.imageUrl} alt={bouquet.name} className="h-full w-full object-cover" />
          ) : (
            <Bouquet3D heads={heads} wrap={wrap} extras={extrasFor(addOnIds, catalog.addOns)} />
          )}
          <span className="sticker absolute right-3 top-3 rotate-6 bg-paper text-lg">{formatPKR(bouquet.price)}</span>
          {!bouquet.available && <span className="sticker absolute left-3 top-3 -rotate-3 bg-ink text-paper">Sold out</span>}
        </div>
        <SparkleDoodle className="absolute -left-4 -top-4 h-12 w-12 animate-float" />
        <HeartDoodle className="absolute -bottom-5 -right-3 h-14 w-14 animate-float-slow" style={{ ["--r" as string]: "12deg" }} />
      </div>
      <div>
        {children}
        <div className="card mt-8 space-y-5 p-5">
          <div>
            <p className="label">Add extras</p>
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
        <p className="mt-4 text-xs text-muted">
          The 3D preview is an illustration. Flowers are natural and seasonal, so the exact look may vary a little. If a
          flower isn&apos;t available, we only substitute it with your permission.
        </p>
      </div>
    </div>
  );
}
