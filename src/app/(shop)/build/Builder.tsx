"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPKR, priceOrder, type Catalog } from "@/lib/pricing";
import { ARRANGEMENT_FEE, CUSTOM_MAX_STEMS, CUSTOM_MIN_STEMS } from "@/lib/constants";
import { saveDraft } from "@/lib/draft";
import { BouquetArt } from "@/components/BouquetArt";
import { AddOnPicker } from "@/components/AddOnPicker";
import { PriceBreakdown } from "@/components/PriceBreakdown";

type Props = {
  catalog: Catalog & { addOns: { id: string; name: string; description: string; price: number; cost: number; available: boolean }[] };
  orderingOpen: boolean;
  initialStems: Record<string, number>;
  initialWrap?: string;
  initialBudget?: number;
};

export function Builder({ catalog, orderingOpen, initialStems, initialWrap, initialBudget }: Props) {
  const router = useRouter();
  const flowers = catalog.flowers.filter((f) => f.available);
  const wrappings = catalog.wrappings.filter((w) => w.available);
  const [stems, setStems] = useState<Record<string, number>>(initialStems);
  const [wrappingId, setWrappingId] = useState(
    wrappings.find((w) => w.id === initialWrap)?.id ?? wrappings[0]?.id ?? "",
  );
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [budget, setBudget] = useState<number | undefined>(initialBudget);

  const sel = { kind: "CUSTOM" as const, stems, wrappingId, addOnIds };
  const price = priceOrder(sel, catalog, { method: "PICKUP", deliveryFee: 0 });
  const totalStems = Object.values(stems).reduce((a, b) => a + b, 0);
  const wrap = wrappings.find((w) => w.id === wrappingId);

  const heads = useMemo(() => {
    const out: string[] = [];
    for (const f of flowers) for (let i = 0; i < (stems[f.id] ?? 0); i++) out.push(f.hex);
    // interleave so colours mix instead of clustering
    return out.map((c, i) => ({ c, k: (i * 7919) % (out.length || 1) })).sort((a, b) => a.k - b.k).map((x) => x.c);
  }, [flowers, stems]);

  const setQty = (id: string, q: number, max: number) =>
    setStems((s) => {
      const others = totalStems - (s[id] ?? 0);
      const next = Math.max(0, Math.min(q, max, CUSTOM_MAX_STEMS - others));
      const copy = { ...s, [id]: next };
      if (!next) delete copy[id];
      return copy;
    });

  const blocking = price.errors;

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-8">
        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-2xl">1. Flowers</h2>
            <span className={`text-sm ${totalStems < CUSTOM_MIN_STEMS ? "text-rose-600" : "text-muted"}`}>
              {totalStems} / {CUSTOM_MAX_STEMS} stems{totalStems < CUSTOM_MIN_STEMS && ` (at least ${CUSTOM_MIN_STEMS})`}
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {flowers.map((f) => {
              const q = stems[f.id] ?? 0;
              return (
                <div key={f.id} className={`card flex items-center gap-3 p-3 ${q ? "border-rose-500" : ""}`}>
                  <span className="h-10 w-10 shrink-0 rounded-full border border-line" style={{ background: f.hex }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{f.color} {f.name}</p>
                    <p className="text-xs text-muted">{formatPKR(f.price)} / stem · max {f.maxStems}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" aria-label={`Remove one ${f.color} ${f.name}`} className="h-8 w-8 rounded-full border border-line text-lg leading-none hover:border-rose-500 disabled:opacity-30" disabled={!q} onClick={() => setQty(f.id, q - 1, f.maxStems)}>−</button>
                    <span className="w-7 text-center tabular-nums">{q}</span>
                    <button type="button" aria-label={`Add one ${f.color} ${f.name}`} className="h-8 w-8 rounded-full border border-line text-lg leading-none hover:border-rose-500 disabled:opacity-30" disabled={q >= f.maxStems || totalStems >= CUSTOM_MAX_STEMS} onClick={() => setQty(f.id, q + 1, f.maxStems)}>+</button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="font-serif text-2xl">2. Wrapping</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {wrappings.map((w) => (
              <button key={w.id} type="button" onClick={() => setWrappingId(w.id)} className={`chip ${w.id === wrappingId ? "chip-on" : ""}`}>
                <span className="h-4 w-4 rounded-full border border-line" style={{ background: w.hex }} />
                {w.name} <span className="text-muted">{formatPKR(w.price)}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">Every custom bouquet includes arrangement & handling ({formatPKR(ARRANGEMENT_FEE.price)}).</p>
        </section>

        <section>
          <h2 className="font-serif text-2xl">3. Extras</h2>
          <div className="mt-4">
            <AddOnPicker addOns={catalog.addOns} value={addOnIds} onChange={setAddOnIds} />
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="card overflow-hidden">
          <div className="aspect-[4/3] bg-gradient-to-b from-rose-50 to-cream p-4">
            {heads.length ? (
              <BouquetArt colors={heads} wrap={wrap?.hex} seed="builder" maxHeads={18} className="mx-auto h-full" />
            ) : (
              <div className="grid h-full place-items-center text-center text-sm text-muted">Add some stems to see your bouquet</div>
            )}
          </div>
          <div className="space-y-4 p-5">
            <label className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted">My budget (optional)</span>
              <input
                type="number"
                min={0}
                step={100}
                inputMode="numeric"
                placeholder="e.g. 2000"
                className="input w-32 py-1.5 text-right"
                value={budget ?? ""}
                onChange={(e) => setBudget(e.target.value ? Number(e.target.value) : undefined)}
              />
            </label>
            <PriceBreakdown price={price} budget={budget} note="Delivery (if you choose it) is added at checkout. We confirm availability before you pay." />
            {totalStems > 0 && blocking.length > 0 && (
              <ul className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">
                {blocking.map((e) => <li key={e}>{e}</li>)}
              </ul>
            )}
            <button
              className="btn-primary w-full py-3 text-base"
              disabled={blocking.length > 0 || !orderingOpen}
              onClick={() => {
                saveDraft(sel);
                router.push("/checkout");
              }}
            >
              {orderingOpen ? "Continue to checkout" : "Ordering paused"}
            </button>
            {totalStems > 0 && (
              <button type="button" className="w-full text-center text-xs text-muted hover:text-rose-600" onClick={() => setStems({})}>
                Clear all stems
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
