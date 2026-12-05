import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db, getSettings } from "@/lib/db";
import { trackToken } from "@/lib/tokens";
import { ORDER_STATUSES, paymentLabel, statusLabel } from "@/lib/constants";
import { fmtDateTime, fmtSlot } from "@/lib/format";
import { formatPKR, type PriceLine } from "@/lib/pricing";
import { ClearDraft } from "./ClearDraft";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const FLOW = ORDER_STATUSES.filter((s) => s.key !== "CANCELLED");

async function OrderPageContent({ params, searchParams }: PageProps<"/track/[code]">) {
  const { code } = await params;
  const sp = await searchParams;
  if (sp.k !== trackToken(code)) notFound();

  const [order, settings] = await Promise.all([
    db.order.findUnique({ where: { code }, include: { slot: true, events: { orderBy: { createdAt: "asc" } } } }),
    getSettings(),
  ]);
  if (!order) notFound();

  const { lines } = JSON.parse(order.itemsJson) as { lines: PriceLine[] };
  const cancelled = order.status === "CANCELLED";
  const stepIndex = FLOW.findIndex((s) => s.key === order.status);
  const current = ORDER_STATUSES.find((s) => s.key === order.status);
  const isNew = sp.new === "1";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {isNew && <ClearDraft />}
      {isNew && (
        <div className="card mb-6 border-sage-500 bg-sage-50 p-5">
          <p className="font-serif text-2xl text-sage-700">Thank you! Your order request is in. 🌸</p>
          <p className="mt-1 text-sm text-sage-700">
            We&apos;ll check availability with our florist and confirm shortly. <b>Bookmark this page</b> to follow your order. You
            can also find it any time using code <b>{order.code}</b> and your phone number.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="h-display text-4xl">Order {order.code}</h1>
        <span className={`badge ${cancelled ? "bg-ink/10 text-ink" : "bg-rose-100 text-rose-700"}`}>{statusLabel(order.status)}</span>
      </div>
      <p className="mt-1 text-sm text-muted">Placed {fmtDateTime(order.createdAt)}</p>

      {!cancelled && (
        <ol className="mt-8 grid grid-cols-5 gap-1">
          {FLOW.map((s, i) => (
            <li key={s.key} className="text-center">
              <div className={`h-1.5 rounded-full ${i <= stepIndex ? "bg-rose-600" : "bg-line"}`} />
              <p className={`mt-2 text-[11px] sm:text-xs ${i <= stepIndex ? "font-semibold text-ink" : "text-muted"}`}>{s.label}</p>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 rounded-xl bg-paper p-3 text-sm text-muted">{current?.hint}</p>
      {order.customerNote && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          <b>Message from Bloom:</b> {order.customerNote}
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-serif text-xl">What you ordered</h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            {lines.map((l, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span className="text-muted">{l.label}{l.qty > 1 && ` × ${l.qty}`}</span>
                <span className="tabular-nums">{formatPKR(l.amount)}</span>
              </li>
            ))}
            {order.deliveryFee > 0 && (
              <li className="flex justify-between"><span className="text-muted">Delivery</span><span>{formatPKR(order.deliveryFee)}</span></li>
            )}
          </ul>
          <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold">
            <span>Total</span><span className="font-serif text-xl">{formatPKR(order.total)}</span>
          </div>
          {order.cardMessage && (
            <blockquote className="mt-4 rounded-lg bg-cream p-3 font-serif text-sm italic">“{order.cardMessage}”</blockquote>
          )}
          <p className="mt-3 text-xs text-muted">
            Substitutions: {order.substitutionAllowed ? "allowed (similar flower, equal or higher value)" : "contact me first"}
          </p>
        </section>

        <section className="space-y-6">
          <div className="card p-5">
            <h2 className="font-serif text-xl">{order.method === "PICKUP" ? "Pickup" : "Delivery"}</h2>
            <p className="mt-2 text-sm">{order.slot ? fmtSlot(order.slot.start, order.slot.end) : "Time to be confirmed"}</p>
            <p className="mt-1 text-sm text-muted">{order.method === "PICKUP" ? settings.pickupPoint : order.location}</p>
          </div>
          <div className="card p-5">
            <h2 className="font-serif text-xl">Payment</h2>
            <p className="mt-2 text-sm">
              {paymentLabel(order.paymentMethod)} ·{" "}
              <span className={order.paymentStatus === "PAID" ? "font-semibold text-sage-600" : "font-semibold text-rose-600"}>
                {order.paymentStatus === "PAID" ? "Paid" : order.paymentStatus === "REFUNDED" ? "Refunded" : "Not paid yet"}
              </span>
            </p>
            {order.paymentStatus === "UNPAID" && !cancelled && (
              <div className="mt-3 rounded-lg bg-cream p-3 text-sm text-muted">
                {order.status === "REQUESTED" ? (
                  <p>Please wait until we confirm availability before paying.</p>
                ) : order.paymentMethod === "CASH" ? (
                  <p>Please have {formatPKR(order.total)} ready at handover.</p>
                ) : (
                  <>
                    <p>
                      Send <b className="text-ink">{formatPKR(order.total)}</b> to{" "}
                      <b className="text-ink">{order.paymentMethod === "JAZZCASH" ? settings.jazzcashNumber : settings.easypaisaNumber}</b> ({settings.accountTitle}) with
                      reference <b className="text-ink">{order.code}</b>.
                    </p>
                    <p className="mt-1">Then send us the transaction ID through the help page so we can mark it paid.</p>
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {order.events.length > 0 && (
        <section className="mt-8">
          <h2 className="font-serif text-xl">History</h2>
          <ul className="mt-3 space-y-2 border-l-2 border-line pl-4 text-sm">
            {order.events.map((e) => (
              <li key={e.id}>
                <span className="font-medium">{statusLabel(e.status)}</span>
                <span className="text-muted"> · {fmtDateTime(e.createdAt)}</span>
                {e.note && <p className="text-muted">{e.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 text-sm text-muted">
        Need to change or cancel?{" "}
        <Link href={`/support?order=${order.code}`} className="font-medium text-rose-600 underline">Contact us</Link> or call{" "}
        {settings.supportPhone}.
      </p>
    </div>
  );
}

export default function OrderPage(props: PageProps<"/track/[code]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OrderPageContent {...props} />
    </Suspense>
  );
}
