"use client";
import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { placeOrder, type FormState } from "@/app/actions";
import { priceOrder, type Catalog, type Method, type OrderSelection } from "@/lib/pricing";
import { CARD_MESSAGE_MAX, PAYMENT_METHODS } from "@/lib/constants";
import { loadDraft } from "@/lib/draft";
import { PriceBreakdown } from "@/components/PriceBreakdown";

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
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function CheckoutForm({ catalog, settings, slots }: { catalog: Catalog; settings: Settings; slots: Slot[] }) {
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
      <div className="card mt-8 p-10 text-center">
        <p className="text-lg">You haven&apos;t chosen a bouquet yet.</p>
        <div className="mt-4 flex justify-center gap-3">
          <Link href="/bouquets" className="btn-primary">Browse bouquets</Link>
          <Link href="/build" className="btn-secondary">Build your own</Link>
        </div>
      </div>
    );

  const price = priceOrder(selection, catalog, { method, deliveryFee: settings.deliveryFee });
  const methodSlots = slots.filter((s) => s.method === method);
  const editHref =
    selection.kind === "READY"
      ? `/bouquets/${catalog.bouquets.find((b) => b.id === selection.bouquetId)?.slug ?? ""}`
      : `/build?stems=${Object.entries(selection.stems).map(([id, n]) => `${id}:${n}`).join(",")}&wrap=${selection.wrappingId}`;

  return (
    <form action={action} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <input type="hidden" name="selection" value={JSON.stringify(selection)} />
      <div className="space-y-8">
        {state?.error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">{state.error}</div>}
        {!settings.orderingOpen && <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">Ordering is paused right now.</div>}

        <section className="card space-y-4 p-5">
          <h2 className="font-serif text-xl">Your details</h2>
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

        <section className="card space-y-4 p-5">
          <h2 className="font-serif text-xl">Personal touch</h2>
          <Field name="recipientName" label="Recipient's name (optional)" error={fe.recipientName}>
            <input id="recipientName" name="recipientName" defaultValue={v.recipientName} className="input" />
          </Field>
          <Field name="cardMessage" label="Message for the card (optional)" error={fe.cardMessage} hint={`${msgLen}/${CARD_MESSAGE_MAX} characters`}>
            <textarea id="cardMessage" name="cardMessage" defaultValue={v.cardMessage} rows={3} maxLength={CARD_MESSAGE_MAX} className="input" placeholder="Happy birthday! Hope your day is as lovely as you are." onChange={(e) => setMsgLen(e.target.value.length)} />
          </Field>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-serif text-xl">Pickup or delivery</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["PICKUP", "DELIVERY"] as const).map((m) => {
              const enabled = m === "PICKUP" ? settings.pickupEnabled : settings.deliveryEnabled;
              return (
                <label key={m} className={`rounded-xl border p-4 transition ${!enabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${method === m ? "border-rose-600 bg-rose-50" : "border-line hover:border-rose-500"}`}>
                  <input type="radio" name="method" value={m} className="sr-only" checked={method === m} disabled={!enabled} onChange={() => { setMethod(m); setSlotId(""); }} />
                  <p className="font-semibold">{m === "PICKUP" ? "Pick up on campus" : "Deliver to me"}<span className="ml-2 text-sm font-normal text-muted">{m === "PICKUP" ? "Free" : `Rs ${settings.deliveryFee}`}</span></p>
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
                  <label key={s.id} className={`rounded-lg border px-3 py-2 text-sm transition ${s.left === 0 ? "cursor-not-allowed opacity-40" : "cursor-pointer"} ${slotId === s.id ? "border-rose-600 bg-rose-50" : "border-line hover:border-rose-500"}`}>
                    <input type="radio" name="slotId" value={s.id} className="sr-only" disabled={s.left === 0} checked={slotId === s.id} onChange={() => setSlotId(s.id)} />
                    {s.label}
                    <span className="block text-xs text-muted">{s.left === 0 ? "Full" : `${s.left} left`}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="rounded-lg bg-cream p-3 text-sm text-muted">No {method === "PICKUP" ? "pickup" : "delivery"} slots are open right now. Please check back soon.</p>
            )}
          </Field>
          <Field name="notes" label="Anything else we should know? (optional)" error={fe.notes}>
            <textarea id="notes" name="notes" defaultValue={v.notes} rows={2} maxLength={400} className="input" placeholder="e.g. It's a surprise, please call me rather than the recipient." />
          </Field>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-serif text-xl">Payment</h2>
          <p className="text-sm text-muted">You don&apos;t pay now. Once we confirm availability you can pay cash at handover or by mobile transfer. Transfer details are on your order page.</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {PAYMENT_METHODS.map((p) => (
              <label key={p.key} className={`cursor-pointer rounded-xl border p-3 text-sm transition ${payment === p.key ? "border-rose-600 bg-rose-50" : "border-line hover:border-rose-500"}`}>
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

        <section className="space-y-3">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="substitutionAllowed" defaultChecked={state?.values ? v.substitutionAllowed === "on" : true} className="mt-0.5 accent-rose-600" />
            <span>If a flower is unavailable, the florist may <b>substitute it with a similar flower of equal or higher value</b>. If you leave this unticked, we&apos;ll contact you first.</span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="agree" defaultChecked={v.agree === "on"} className="mt-0.5 accent-rose-600" />
            <span>I&apos;ve read the <Link href="/policies" target="_blank" className="font-medium text-rose-600 underline">order, cancellation & refund policy</Link>.</span>
          </label>
          {fe.agree && <p className="text-xs text-rose-600">{fe.agree}</p>}
        </section>
      </div>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="card space-y-4 p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-xl">Order summary</h2>
            <Link href={editHref} className="text-xs text-rose-600 hover:underline">Edit</Link>
          </div>
          <PriceBreakdown price={price} />
          {price.errors.length > 0 && (
            <ul className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{price.errors.map((e) => <li key={e}>{e}</li>)}</ul>
          )}
          <button className="btn-primary w-full py-3 text-base" disabled={pending || price.errors.length > 0 || !settings.orderingOpen}>
            {pending ? "Sending…" : "Send order request"}
          </button>
        </div>
      </aside>
    </form>
  );
}
