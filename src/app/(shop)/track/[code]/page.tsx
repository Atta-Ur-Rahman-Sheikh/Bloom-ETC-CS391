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
import { Confetti } from "@/components/Confetti";
import { FlowerDoodle } from "@/components/Doodles";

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

  const STEP_ICONS = ["📝", "✅", "✂️", "🎀", "💐"];
  const STEP_BG = ["bg-bubble", "bg-sun", "bg-mint", "bg-lilac", "bg-sky"];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      {isNew && <ClearDraft />}
      {isNew && <Confetti />}
      {isNew && (
        <div className="card relative mb-8 animate-pop-in overflow-hidden bg-mint p-6 shadow-pop-lg" style={{ ["--r" as string]: "-1deg" }}>
          <FlowerDoodle className="absolute -right-6 -top-6 h-28 w-28 animate-spin-slow" color="#ffd23f" />
          <p className="relative font-display text-3xl">Yay! Your order request is in 🌸</p>
          <p className="relative mt-2 max-w-xl">
            We&apos;ll check availability with our florist and confirm shortly. <b>Bookmark this page</b> to follow along. You
            can also find it any time with code <b>{order.code}</b> and your phone number.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-muted">Order</p>
          <h1 className="h-display text-5xl">{order.code}</h1>
          <p className="mt-1 text-sm text-muted">Placed {fmtDateTime(order.createdAt)}</p>
        </div>
        <span className={`sticker rotate-3 text-lg ${cancelled ? "bg-ink text-paper" : STEP_BG[Math.max(0, stepIndex)]}`}>
          {statusLabel(order.status)}
        </span>
      </div>

      {!cancelled && (
        <ol className="card mt-8 grid grid-cols-5 gap-1 p-4 sm:p-6">
          {FLOW.map((s, i) => {
            const done = i <= stepIndex;
            const now = i === stepIndex;
            return (
              <li key={s.key} className="relative flex flex-col items-center text-center">
                {i < FLOW.length - 1 && (
                  <span className="absolute left-1/2 top-6 h-1.5 w-full -translate-y-1/2 overflow-hidden rounded-full border-2 border-ink bg-paper sm:top-7">
                    <span className="block h-full bg-ink transition-all" style={{ width: i < stepIndex ? "100%" : "0%" }} />
                  </span>
                )}
                <span
                  className={`relative z-10 grid h-12 w-12 place-items-center rounded-full border-[3px] border-ink text-xl transition sm:h-14 sm:w-14 sm:text-2xl ${
                    done ? `${STEP_BG[i]} shadow-pop-sm` : "bg-paper opacity-50 grayscale"
                  } ${now ? "animate-wiggle" : ""}`}
                >
                  {STEP_ICONS[i]}
                </span>
                <p className={`mt-2 text-[11px] leading-tight sm:text-sm ${done ? "font-bold" : "text-muted"}`}>{s.label}</p>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-4 rounded-2xl border-[3px] border-dashed border-ink bg-paper p-4 font-semibold">💬 {current?.hint}</p>
      {order.customerNote && (
        <div className="mt-3 rounded-2xl border-[3px] border-ink bg-sun p-4 shadow-pop-sm">
          <b>Message from Bloom:</b> {order.customerNote}
        </div>
      )}

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="font-display text-2xl">What you ordered</h2>
          <div className="receipt mt-3 -rotate-1 text-sm">
            <p className="mb-2 text-center font-display text-lg tracking-widest">~ BLOOM ~</p>
            <ul className="space-y-1.5 font-medium">
              {lines.map((l, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span>{l.label}{l.qty > 1 && <span className="text-muted"> × {l.qty}</span>}</span>
                  <span className="tabular-nums">{formatPKR(l.amount)}</span>
                </li>
              ))}
              {order.deliveryFee > 0 && (
                <li className="flex justify-between"><span>Delivery</span><span>{formatPKR(order.deliveryFee)}</span></li>
              )}
            </ul>
            <div className="mt-3 flex items-baseline justify-between border-t-[3px] border-dashed border-ink pt-3">
              <span className="font-bold">Total</span><span className="font-display text-3xl">{formatPKR(order.total)}</span>
            </div>
            {order.cardMessage && (
              <blockquote className="mt-4 rotate-1 rounded-xl border-[2.5px] border-ink bg-bubble/40 p-3 text-sm font-semibold italic">💌 “{order.cardMessage}”</blockquote>
            )}
            <p className="mt-3 text-xs text-muted">
              Substitutions: {order.substitutionAllowed ? "allowed (similar flower, equal or higher value)" : "contact me first"}
            </p>
          </div>
        </section>

        <section className="space-y-6">
          <div className="card bg-sky/40 p-5">
            <h2 className="font-display text-2xl">{order.method === "PICKUP" ? "🏫 Pickup" : "🛵 Delivery"}</h2>
            <p className="mt-2 font-semibold">{order.slot ? fmtSlot(order.slot.start, order.slot.end) : "Time to be confirmed"}</p>
            <p className="mt-1 text-sm text-muted">{order.method === "PICKUP" ? settings.pickupPoint : order.location}</p>
          </div>
          <div className="card p-5">
            <h2 className="font-display text-2xl">💸 Payment</h2>
            <p className="mt-2 text-sm">
              {paymentLabel(order.paymentMethod)}{" "}
              <span className={`badge ml-1 ${order.paymentStatus === "PAID" ? "bg-mint" : order.paymentStatus === "REFUNDED" ? "bg-lilac" : "bg-tomato"}`}>
                {order.paymentStatus === "PAID" ? "Paid" : order.paymentStatus === "REFUNDED" ? "Refunded" : "Not paid yet"}
              </span>
            </p>
            {order.paymentStatus === "UNPAID" && !cancelled && (
              <div className="mt-3 rounded-2xl border-[2.5px] border-dashed border-ink bg-cream p-3 text-sm">
                {order.status === "REQUESTED" ? (
                  <p>Please wait until we confirm availability before paying.</p>
                ) : order.paymentMethod === "CASH" ? (
                  <p>Please have {formatPKR(order.total)} ready at handover.</p>
                ) : (
                  <>
                    <p>
                      Send <b>{formatPKR(order.total)}</b> to{" "}
                      <b>{order.paymentMethod === "JAZZCASH" ? settings.jazzcashNumber : settings.easypaisaNumber}</b> ({settings.accountTitle}) with
                      reference <b>{order.code}</b>.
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
        <section className="mt-10">
          <h2 className="font-display text-2xl">History</h2>
          <ul className="mt-4 space-y-3 border-l-[3px] border-dashed border-ink pl-6">
            {order.events.map((e) => (
              <li key={e.id} className="relative">
                <span className="absolute -left-[34px] top-1 h-4 w-4 rounded-full border-[3px] border-ink bg-bubble" />
                <span className="font-bold">{statusLabel(e.status)}</span>
                <span className="text-sm text-muted"> · {fmtDateTime(e.createdAt)}</span>
                {e.note && <p className="text-sm text-muted">{e.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 rounded-2xl border-[3px] border-ink bg-paper p-4 text-sm shadow-pop-sm">
        Need to change or cancel?{" "}
        <Link href={`/support?order=${order.code}`} className="font-bold underline decoration-bubble decoration-[3px] underline-offset-2">Contact us</Link> or call{" "}
        <b>{settings.supportPhone}</b>.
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
