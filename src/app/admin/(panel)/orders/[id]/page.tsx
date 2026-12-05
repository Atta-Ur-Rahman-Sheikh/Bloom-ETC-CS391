import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ORDER_STATUSES, PAYMENT_STATUSES, paymentLabel, statusLabel } from "@/lib/constants";
import { formatPKR, type PriceLine } from "@/lib/pricing";
import { fmtDateTime, fmtSlot } from "@/lib/format";
import { contribution } from "@/lib/metrics";
import { trackToken } from "@/lib/tokens";
import { updateOrder } from "@/app/admin/actions";
import { StatusBadge } from "../../StatusBadge";

async function OrderDetailContent({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { slot: true, events: { orderBy: { createdAt: "desc" } } } });
  if (!o) notFound();
  const { lines } = JSON.parse(o.itemsJson) as { lines: PriceLine[] };
  const waNumber = o.phone.replace(/^0/, "92");

  return (
    <div>
      <Link href="/admin/orders" className="text-sm text-muted hover:text-rose-600">← Orders</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="h-display font-mono text-3xl">{o.code}</h1>
        <StatusBadge status={o.status} />
        <Link href={`/track/${o.code}?k=${trackToken(o.code)}`} target="_blank" className="text-sm text-rose-600 hover:underline">
          Customer tracking page ↗
        </Link>
      </div>
      <p className="text-sm text-muted">Placed {fmtDateTime(o.createdAt)} · {o.kind === "CUSTOM" ? "Custom bouquet" : "Ready-made"}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="font-serif text-xl">Items (for the florist)</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {lines.map((l, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span>{l.qty > 1 && <b>{l.qty}× </b>}{l.label}</span>
                  <span className="tabular-nums text-muted">{formatPKR(l.amount)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              <p className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPKR(o.subtotal)}</span></p>
              <p className="flex justify-between"><span className="text-muted">Delivery fee</span><span>{formatPKR(o.deliveryFee)}</span></p>
              <p className="flex justify-between font-semibold"><span>Total charged</span><span>{formatPKR(o.total)}</span></p>
              <p className="flex justify-between text-xs text-muted"><span>Est. supplier cost</span><span>{formatPKR(o.estimatedCost)}</span></p>
              <p className="flex justify-between text-xs text-muted"><span>Est. contribution</span><span>{formatPKR(contribution(o))}</span></p>
            </div>
            <p className="mt-3 text-sm">
              Substitutions: <b className={o.substitutionAllowed ? "text-sage-600" : "text-rose-600"}>{o.substitutionAllowed ? "allowed" : "NOT allowed: contact customer first"}</b>
            </p>
            {o.cardMessage && (
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Card message{o.recipientName && ` (to ${o.recipientName})`}</p>
                <blockquote className="mt-1 rounded-lg bg-cream p-3 font-serif italic">“{o.cardMessage}”</blockquote>
              </div>
            )}
          </section>

          <section className="card grid gap-4 p-5 sm:grid-cols-2">
            <div>
              <h2 className="font-serif text-xl">Customer</h2>
              <p className="mt-2 text-sm">{o.customerName}</p>
              <p className="text-sm"><a href={`tel:${o.phone}`} className="text-rose-600">{o.phone}</a> · <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer" className="text-rose-600">WhatsApp</a></p>
              {o.email && <p className="text-sm text-muted">{o.email}</p>}
              {o.notes && <p className="mt-2 rounded-lg bg-cream p-2 text-sm">“{o.notes}”</p>}
            </div>
            <div>
              <h2 className="font-serif text-xl">{o.method === "PICKUP" ? "Pickup" : "Delivery"}</h2>
              <p className="mt-2 text-sm">{o.slot ? fmtSlot(o.slot.start, o.slot.end) : "–"}</p>
              {o.location && <p className="text-sm text-muted">{o.location}</p>}
              <p className="mt-2 text-sm">{paymentLabel(o.paymentMethod)}{o.paymentRef && <span className="text-muted"> · ref {o.paymentRef}</span>}</p>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="font-serif text-xl">History</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {o.events.map((e) => (
                <li key={e.id}>
                  <b>{statusLabel(e.status)}</b> <span className="text-muted">· {fmtDateTime(e.createdAt)}</span>
                  {e.note && <span className="block text-muted">{e.note}</span>}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* key remounts the form after each save so the fields show the saved values */}
        <form key={o.updatedAt.getTime()} action={updateOrder} className="card space-y-4 self-start p-5 lg:sticky lg:top-6">
          <input type="hidden" name="id" value={o.id} />
          <h2 className="font-serif text-xl">Update order</h2>
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={o.status} className="input">
              {ORDER_STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="paymentStatus">Payment</label>
              <select id="paymentStatus" name="paymentStatus" defaultValue={o.paymentStatus} className="input">
                {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s.toLowerCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="total">Final total (Rs)</label>
              <input id="total" name="total" type="number" min={0} defaultValue={o.total} className="input" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="paymentRef">Payment reference</label>
            <input id="paymentRef" name="paymentRef" defaultValue={o.paymentRef ?? ""} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="eventNote">Note for this update (shown in history)</label>
            <input id="eventNote" name="eventNote" className="input" placeholder="e.g. Florist confirmed, red roses in stock" />
          </div>
          <div>
            <label className="label" htmlFor="customerNote">Message on customer&apos;s tracking page</label>
            <textarea id="customerNote" name="customerNote" rows={2} defaultValue={o.customerNote ?? ""} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="adminNote">Internal note (team only)</label>
            <textarea id="adminNote" name="adminNote" rows={2} defaultValue={o.adminNote ?? ""} className="input" />
          </div>
          <button className="btn-primary w-full">Save changes</button>
          <p className="text-xs text-muted">The customer sees status, history notes and the tracking-page message, but not internal notes.</p>
        </form>
      </div>
    </div>
  );
}

export default function OrderDetail(props: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OrderDetailContent {...props} />
    </Suspense>
  );
}
