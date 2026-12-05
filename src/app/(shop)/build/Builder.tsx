"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPKR, priceOrder, type Catalog } from "@/lib/pricing";
import { ARRANGEMENT_FEE, CUSTOM_MAX_STEMS, CUSTOM_MIN_STEMS } from "@/lib/constants";
import { saveDraft } from "@/lib/draft";
import { flowerType, headsForStems } from "@/lib/bouquet3d";
import { Bouquet3D } from "@/components/three/Bouquet3D";
import { FlowerDoodle, FlowerIcon } from "@/components/Doodles";
import { AddOnPicker } from "@/components/AddOnPicker";
import { PriceBreakdown } from "@/components/PriceBreakdown";

type Props = {
  catalog: Catalog & { addOns: { id: string; name: string; description: string; price: number; cost: number; available: boolean }[] };
  orderingOpen: boolean;
  initialStems: Record<string, number>;
  initialWrap?: string;
  initialBudget?: number;
};

const STEP_COLORS = ["bg-bubble", "bg-sun", "bg-mint"];

function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 font-display text-3xl">
      <span className={`grid h-11 w-11 place-items-center rounded-full border-[3px] border-ink text-2xl shadow-pop-sm ${STEP_COLORS[n - 1]}`}>{n}</span>
      {children}
    </h2>
  );
}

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
  const [autoRotate, setAutoRotate] = useState(true);

  const sel = { kind: "CUSTOM" as const, stems, wrappingId, addOnIds };
  const price = priceOrder(sel, catalog, { method: "PICKUP", deliveryFee: 0 });
  const totalStems = Object.values(stems).reduce((a, b) => a + b, 0);
  const wrap = wrappings.find((w) => w.id === wrappingId);
  const heads = useMemo(() => headsForStems(stems, flowers), [stems, flowers]);

  const setQty = (id: string, q: number, max: number) =>
    setStems((s) => {
      const others = totalStems - (s[id] ?? 0);
      const next = Math.max(0, Math.min(q, max, CUSTOM_MAX_STEMS - others));
      const copy = { ...s, [id]: next };
      if (!next) delete copy[id];
      return copy;
    });

  const blocking = price.errors;
  const fill = Math.min(100, (totalStems / CUSTOM_MAX_STEMS) * 100);

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_420px]">
      <div className="space-y-12">
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <StepTitle n={1}>Fill the pantry</StepTitle>
            <span className={`sticker text-sm ${totalStems < CUSTOM_MIN_STEMS ? "bg-tomato" : "bg-mint"}`}>
              {totalStems} / {CUSTOM_MAX_STEMS} stems{totalStems < CUSTOM_MIN_STEMS && ` · need ${CUSTOM_MIN_STEMS}+`}
            </span>
          </div>
          <div className="mt-3 h-4 overflow-hidden rounded-full border-[3px] border-ink bg-paper">
            <div className="h-full bg-bubble transition-all duration-500 ease-out" style={{ width: `${fill}%` }} />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {flowers.map((f, i) => {
              const q = stems[f.id] ?? 0;
              const full = q >= f.maxStems || totalStems >= CUSTOM_MAX_STEMS;
              return (
                <div
                  key={f.id}
                  className={`group relative flex flex-col items-center rounded-[20px] border-[3px] border-ink p-3 pt-4 text-center transition-all duration-200 ${
                    q ? "bg-sun shadow-pop" : "bg-paper shadow-pop-sm hover:-translate-y-1 hover:shadow-pop"
                  } ${i % 2 ? "hover:rotate-2" : "hover:-rotate-2"}`}
                >
                  {q > 0 && (
                    <span key={q} className="absolute -right-2 -top-2 grid h-8 w-8 animate-bump place-items-center rounded-full border-[3px] border-ink bg-bubble font-display text-lg">
                      {q}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={full}
                    onClick={() => setQty(f.id, q + 1, f.maxStems)}
                    className="disabled:cursor-not-allowed"
                    aria-label={`Add one ${f.color} ${f.name}`}
                  >
                    <FlowerIcon type={flowerType(f.name)} color={f.hex} className="h-16 w-16 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                  </button>
                  <p className="mt-2 text-sm font-bold leading-tight">{f.color} {f.name}</p>
                  <p className="text-xs text-muted">{formatPKR(f.price)} · max {f.maxStems}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Remove one ${f.color} ${f.name}`}
                      className="grid h-8 w-8 place-items-center rounded-full border-[2.5px] border-ink bg-paper text-lg font-bold leading-none shadow-pop-sm transition active:translate-y-0.5 active:shadow-none disabled:opacity-30"
                      disabled={!q}
                      onClick={() => setQty(f.id, q - 1, f.maxStems)}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      aria-label={`Add one ${f.color} ${f.name}`}
                      className="grid h-8 w-8 place-items-center rounded-full border-[2.5px] border-ink bg-mint text-lg font-bold leading-none shadow-pop-sm transition active:translate-y-0.5 active:shadow-none disabled:opacity-30"
                      disabled={full}
                      onClick={() => setQty(f.id, q + 1, f.maxStems)}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <StepTitle n={2}>Wrap it up</StepTitle>
          <div className="mt-5 flex flex-wrap gap-3">
            {wrappings.map((w) => {
              const on = w.id === wrappingId;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWrappingId(w.id)}
                  className={`flex items-center gap-3 rounded-2xl border-[3px] border-ink px-4 py-2.5 font-bold transition-all ${
                    on ? "-rotate-2 bg-sun shadow-pop" : "bg-paper shadow-pop-sm hover:-translate-y-0.5"
                  }`}
                >
                  <span className={`h-7 w-7 rounded-lg border-[2.5px] border-ink ${on ? "animate-wiggle" : ""}`} style={{ background: w.hex }} />
                  {w.name} <span className="font-medium text-muted">{formatPKR(w.price)}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm text-muted">Every custom bouquet includes arrangement & handling ({formatPKR(ARRANGEMENT_FEE.price)}).</p>
        </section>

        <section>
          <StepTitle n={3}>Little extras</StepTitle>
          <div className="mt-5">
            <AddOnPicker addOns={catalog.addOns} value={addOnIds} onChange={setAddOnIds} />
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card overflow-hidden shadow-pop-lg">
          <div className="relative aspect-square border-b-[3px] border-ink bg-lilac">
            <div
              className="absolute inset-0 opacity-20"
              style={{ backgroundImage: "radial-gradient(#1d1626 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }}
            />
            {heads.length ? (
              <Bouquet3D heads={heads} wrap={wrap?.hex} autoRotate={autoRotate} />
            ) : (
              <div className="relative grid h-full place-items-center p-6 text-center">
                <div>
                  <FlowerDoodle className="mx-auto h-24 w-24 animate-float" />
                  <p className="mt-4 font-display text-2xl">Your bouquet lives here</p>
                  <p className="text-sm">Tap a flower to plant your first stem 🌱</p>
                </div>
              </div>
            )}
            {heads.length > 0 && (
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className="absolute right-3 top-3 rounded-full border-[2.5px] border-ink bg-paper px-3 py-1 text-xs font-bold shadow-pop-sm"
              >
                {autoRotate ? "⏸ pause spin" : "▶ spin"}
              </button>
            )}
          </div>
          <div className="space-y-4 p-5">
            <label className="flex items-center justify-between gap-3 text-sm font-bold">
              <span>💰 My budget (optional)</span>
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
              <ul className="rounded-2xl border-[3px] border-ink bg-tomato/40 p-3 text-sm font-semibold">
                {blocking.map((e) => <li key={e}>⚠️ {e}</li>)}
              </ul>
            )}
            <button
              className="btn-primary w-full py-3.5 text-lg"
              disabled={blocking.length > 0 || !orderingOpen}
              onClick={() => {
                saveDraft(sel);
                router.push("/checkout");
              }}
            >
              {orderingOpen ? "Continue to checkout →" : "Ordering paused"}
            </button>
            {totalStems > 0 && (
              <button type="button" className="w-full text-center text-sm font-semibold text-muted hover:text-rose-600" onClick={() => setStems({})}>
                🧹 Clear all stems
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
