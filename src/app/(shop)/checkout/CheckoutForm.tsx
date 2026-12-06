"use client";
import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { placeOrder, type FormState } from "@/app/actions";
import { priceOrder, type Catalog, type CatalogBouquet, type Method, type OrderSelection } from "@/lib/pricing";
import { extrasFor, headsForBouquet, headsForStems } from "@/lib/bouquet3d";
import { Bouquet3D } from "@/components/three/Bouquet3D";
import { FlowerDoodle } from "@/components/Doodles";
import { CARD_MESSAGE_MAX, PAYMENT_METHODS } from "@/lib/constants";
import { loadDraft } from "@/lib/draft";
import { PriceBreakdown } from "@/components/PriceBreakdown";

type CheckoutCatalog = Omit<Catalog, "bouquets"> & { bouquets: (CatalogBouquet & { description: string; colors: string; style: string })[] };

const SECTION_COLORS = ["bg-bubble", "bg-sun", "bg-mint", "bg-lilac"];

function SectionTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 font-display text-2xl">
      <span className={`grid h-10 w-10 place-items-center rounded-full border-[3px] border-ink text-xl shadow-pop-sm ${SECTION_COLORS[n - 1]}`}>{n}</span>
      {children}
    </h2>
  );
}

type Slot = { id: string; method: Method; label: string; left: number };
type Settings = {
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  deliveryFee: number;
  pickupPoint: string;
  deliveryArea: string;
  minLeadHours: number;
  orderingOpen: boolean;
};

// The draft lives in localStorage, so read it only in the browser.
const subscribe = () => () => {};
let cached: { raw: string | null; sel: OrderSelection | null } = { raw: null, sel: null };
function getDraftSnapshot() {
  const raw = typeof window === "undefined" ? null : localStorage.getItem("bloom-draft-v1");
  if (raw !== cached.raw) cached = { raw, sel: loadDraft() };
  return cached.sel;
}

function Field({ name, label, error, children, hint }: { name: string; label: string; error?: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1.5 w-fit rounded-full border-2 border-ink bg-tomato px-2.5 py-0.5 text-xs font-bold">{error}</p>}
    </div>
  );
}

export function CheckoutForm({ catalog, settings, slots }: { catalog: CheckoutCatalog; settings: Settings; slots: Slot[] }) {
  const selection = useSyncExternalStore(subscribe, getDraftSnapshot, () => null);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const [state, action, pending] = useActionState<FormState, FormData>(placeOrder, null);
  const [method, setMethod] = useState<Method>(settings.pickupEnabled ? "PICKUP" : "DELIVERY");
  const [payment, setPayment] = useState("CASH");
  const [slotId, setSlotId] = useState("");
  const [msgLen, setMsgLen] = useState(0);
  const fe = state?.fieldErrors ?? {};
  const v = state?.values ?? {};

  useEffect(() => {
    if (state?.error) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [state]);

  if (!hydrated) return <div className="card mt-8 h-64 animate-pulse" />;

  if (!selection)
    return (
      <div className="card mt-8 bg-sun p-10 text-center">
        <FlowerDoodle className="mx-auto h-20 w-20 animate-float" />
        <p className="mt-3 font-display text-2xl">You haven&apos;t chosen a bouquet yet.</p>
        <div className="mt-4 flex justify-center gap-3">
          <Link href="/bouquets" className="btn-primary">Browse bouquets</Link>
          <Link href="/build" className="btn-secondary">Build your own</Link>
        </div>
      </div>
    );

  const price = priceOrder(selection, catalog, { method, deliveryFee: settings.deliveryFee });
  const heads =
    selection.kind === "READY"
      ? (() => {
          const b = catalog.bouquets.find((x) => x.id === selection.bouquetId);
          return b ? headsForBouquet(b) : [];
        })()
      : headsForStems(selection.stems, catalog.flowers);
  const wrapHex = selection.kind === "CUSTOM" ? catalog.wrappings.find((w) => w.id === selection.wrappingId)?.hex : "#ffd23f";
  const methodSlots = slots.filter((s) => s.method === method);
  const editHref =
    selection.kind === "READY"
      ? `/bouquets/${catalog.bouquets.find((b) => b.id === selection.bouquetId)?.slug ?? ""}`
      : `/build?stems=${Object.entries(selection.stems).map(([id, n]) => `${id}:${n}`).join(",")}&wrap=${selection.wrappingId}`;

  return (
    <form action={action} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <input type="hidden" name="selection" value={JSON.stringify(selection)} />
      <div className="space-y-8">
        {state?.error && <div className="animate-pop-in rounded-2xl border-[3px] border-ink bg-tomato p-4 font-bold shadow-pop" role="alert">{state.error}</div>}
        {!settings.orderingOpen && <div className="rounded-2xl border-[3px] border-ink bg-tomato p-4 font-bold">Ordering is paused right now.</div>}

        <section className="card space-y-5 p-6">
          <SectionTitle n={1}>Your details</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="customerName" label="Your name" error={fe.customerName}>
              <input id="customerName" name="customerName" defaultValue={v.customerName} className="input" autoComplete="name" required />
            </Field>
            <Field name="phone" label="Mobile number" error={fe.phone} hint="For order updates. Also used to look up your order.">
              <input id="phone" name="phone" defaultValue={v.phone} className="input" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" required />
            </Field>
            <Field name="email" label="Email (optional)" error={fe.email}>
              <input id="email" name="email" defaultValue={v.email} type="email" className="input" autoComplete="email" placeholder="you@giki.edu.pk" />
            </Field>
          </div>
        </section>

        <section className="card space-y-5 p-6">
          <SectionTitle n={2}>Card and recipient</SectionTitle>
          <Field name="recipientName" label="Recipient's name (optional)" error={fe.recipientName}>
            <input id="recipientName" name="recipientName" defaultValue={v.recipientName} className="input" />
          </Field>
          <Field name="cardMessage" label="Message for the card (optional)" error={fe.cardMessage} hint={`${msgLen}/${CARD_MESSAGE_MAX} characters`}>
            <textarea id="cardMessage" name="cardMessage" defaultValue={v.cardMessage} rows={3} maxLength={CARD_MESSAGE_MAX} className="input" placeholder="Happy birthday! Hope your day is as lovely as you are." onChange={(e) => setMsgLen(e.target.value.length)} />
          </Field>
        </section>

        <section className="card space-y-5 p-6">
          <SectionTitle n={3}>Pickup or delivery</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["PICKUP", "DELIVERY"] as const).map((m) => {
              const enabled = m === "PICKUP" ? settings.pickupEnabled : settings.deliveryEnabled;
              return (
                <label key={m} className={`rounded-2xl border-[3px] border-ink p-4 transition-all ${!enabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${method === m ? "-rotate-1 bg-sun shadow-pop" : "bg-paper shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop"}`}>
                  <input type="radio" name="method" value={m} className="sr-only" checked={method === m} disabled={!enabled} onChange={() => { setMethod(m); setSlotId(""); }} />
                  <p className="font-display text-lg">{m === "PICKUP" ? "Pick up on campus" : "Deliver to me"}<span className="ml-2 text-sm font-normal text-muted">{m === "PICKUP" ? "Free" : `Rs ${settings.deliveryFee}`}</span></p>
                  <p className="mt-1 text-xs text-muted">{m === "PICKUP" ? settings.pickupPoint : settings.deliveryArea}</p>
                  {!enabled && <p className="mt-1 text-xs text-rose-600">Not available right now</p>}
                </label>
              );
            })}
          </div>
          {method === "DELIVERY" && (
            <Field name="location" label="Delivery location" error={fe.location} hint="Hostel, room number, or department.">
              <input id="location" name="location" defaultValue={v.location} className="input" placeholder="e.g. Hostel 7, Room 214" />
            </Field>
          )}
          <Field name="slotId" label="Time slot" error={fe.slotId} hint={`Orders need at least ${settings.minLeadHours} hours' notice.`}>
            {methodSlots.length ? (
              <div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {methodSlots.map((s) => (
                  <label key={s.id} className={`rounded-xl border-[2.5px] border-ink px-3 py-2 text-sm font-semibold transition-all ${s.left === 0 ? "cursor-not-allowed opacity-40" : "cursor-pointer"} ${slotId === s.id ? "bg-mint shadow-pop-sm" : "bg-paper hover:bg-cream"}`}>
                    <input type="radio" name="slotId" value={s.id} className="sr-only" disabled={s.left === 0} checked={slotId === s.id} onChange={() => setSlotId(s.id)} />
                    {s.label}
                    <span className="block text-xs text-muted">{s.left === 0 ? "Full" : `${s.left} left`}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border-[2.5px] border-dashed border-ink bg-cream p-3 text-sm">No {method === "PICKUP" ? "pickup" : "delivery"} slots are open right now. Please check back soon.</p>
            )}
          </Field>
          <Field name="notes" label="Anything else we should know? (optional)" error={fe.notes}>
            <textarea id="notes" name="notes" defaultValue={v.notes} rows={2} maxLength={400} className="input" placeholder="e.g. It's a surprise, please call me rather than the recipient." />
          </Field>
        </section>

        <section className="card space-y-5 p-6">
          <SectionTitle n={4}>Payment</SectionTitle>
          <p className="text-sm text-muted">You don&apos;t pay now. Once we confirm availability you can pay cash at handover or by mobile transfer. Transfer details are on your order page.</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {PAYMENT_METHODS.map((p) => (
              <label key={p.key} className={`cursor-pointer rounded-2xl border-[3px] border-ink p-3 text-center font-bold transition-all ${payment === p.key ? "-rotate-1 bg-sun shadow-pop" : "bg-paper shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop"}`}>
                <input type="radio" name="paymentMethod" value={p.key} className="sr-only" checked={payment === p.key} onChange={() => setPayment(p.key)} />
                {p.label}
              </label>
            ))}
          </div>
          {payment !== "CASH" && (
            <Field name="paymentRef" label="Transaction ID (optional, if you've already paid)" error={fe.paymentRef} hint="You can also add this later by contacting us.">
              <input id="paymentRef" name="paymentRef" defaultValue={v.paymentRef} className="input" />
            </Field>
          )}
        </section>

        <section className="card space-y-3 bg-cream p-5">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="substitutionAllowed" defaultChecked={state?.values ? v.substitutionAllowed === "on" : true} className="mt-0.5 h-5 w-5 shrink-0 accent-[#ff8fb8]" />
            <span>If a flower is unavailable, the florist may <b>substitute it with a similar flower of equal or higher value</b>. If you leave this unticked, we&apos;ll contact you first.</span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="agree" defaultChecked={v.agree === "on"} className="mt-0.5 h-5 w-5 shrink-0 accent-[#ff8fb8]" />
            <span>I&apos;ve read the <Link href="/policies" target="_blank" className="font-medium text-rose-600 underline">order, cancellation & refund policy</Link>.</span>
          </label>
          {fe.agree && <p className="w-fit rounded-full border-2 border-ink bg-tomato px-2.5 py-0.5 text-xs font-bold">{fe.agree}</p>}
        </section>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card overflow-hidden shadow-pop-lg">
          <div className="relative h-56 border-b-[3px] border-ink bg-bubble">
            {heads.length > 0 && <Bouquet3D heads={heads} wrap={wrapHex} extras={extrasFor(selection.addOnIds, catalog.addOns)} zoom={false} hint={false} />}
            <Link href={editHref} className="chip absolute right-3 top-3 text-xs">Edit</Link>
          </div>
          <div className="space-y-4 p-5">
          <h2 className="font-display text-2xl">Order summary</h2>
          <PriceBreakdown price={price} />
          {price.errors.length > 0 && (
            <ul className="rounded-2xl border-[3px] border-ink bg-tomato/40 p-3 text-sm font-semibold">{price.errors.map((e) => <li key={e}>{e}</li>)}</ul>
          )}
          <button className="btn-primary w-full py-3.5 text-lg" disabled={pending || price.errors.length > 0 || !settings.orderingOpen}>
            {pending ? <><FlowerDoodle className="h-6 w-6 animate-spin" /> Sending…</> : "Send order request"}
          </button>
          </div>
        </div>
      </aside>
    </form>
  );
}
