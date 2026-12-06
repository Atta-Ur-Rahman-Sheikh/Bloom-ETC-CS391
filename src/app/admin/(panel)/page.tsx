import { io } from "next/cache";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db, getSettings } from "@/lib/db";
import { monthMetrics } from "@/lib/metrics";
import { formatPKR } from "@/lib/pricing";
import { fmtSlot, pkDateKey } from "@/lib/format";
import { StatusBadge } from "./StatusBadge";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 font-serif text-3xl tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

async function DashboardContent() {
  await requireAdmin();
  const settings = await getSettings();
  await io();
  const now = new Date();
  // Month boundaries in Pakistan time.
  const ym = pkDateKey(now).slice(0, 7);
  const monthStart = new Date(`${ym}-01T00:00:00+05:00`);

  const [monthOrders, pending, upcoming, openSupport, allTime] = await Promise.all([
    db.order.findMany({ where: { createdAt: { gte: monthStart } } }),
    db.order.findMany({ where: { status: "REQUESTED" }, orderBy: { createdAt: "asc" }, include: { slot: true } }),
    db.order.findMany({
      where: { status: { in: ["CONFIRMED", "PREPARING", "READY"] } },
      include: { slot: true },
      orderBy: { slot: { start: "asc" } },
      take: 10,
    }),
    db.supportRequest.count({ where: { resolved: false } }),
    db.order.findMany({ where: { status: { not: "CANCELLED" } }, select: { status: true, paymentStatus: true, subtotal: true, total: true, estimatedCost: true } }),
  ]);
  const m = monthMetrics(monthOrders, settings.monthlyFixedCost);
  const all = monthMetrics(allTime, 0);

  const pilot = [
    { label: "At least 10 genuine paid orders", ok: all.paid >= 10, detail: `${all.paid} paid so far` },
    {
      label: "Positive contribution per order",
      ok: (all.avgContribution ?? 0) > 0,
      detail: all.avgContribution === null ? "No completed orders yet" : `${formatPKR(all.avgContribution)} average`,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="h-display text-3xl">Dashboard</h1>
          <p className="text-sm text-muted">This month so far ({ym})</p>
        </div>
        {!settings.orderingOpen && <span className="badge bg-rose-100 text-rose-700">Ordering is paused</span>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Orders placed" value={String(m.placed)} hint={`${m.completed} handed over · ${m.cancelled} cancelled`} />
        <Stat label="Revenue (handed over)" value={formatPKR(m.revenue)} hint={m.avgOrder ? `Avg order ${formatPKR(m.avgOrder)}` : undefined} />
        <Stat label="Est. contribution" value={formatPKR(m.contribution)} hint={m.avgContribution ? `${formatPKR(m.avgContribution)} per order` : "After supplier cost & 2% allowance"} />
        <Stat
          label="Break-even"
          value={m.breakEvenOrders ? `${m.completed} / ${m.breakEvenOrders}` : "–"}
          hint={`Orders needed to cover ${formatPKR(settings.monthlyFixedCost)} fixed cost. ${m.profitAfterFixed >= 0 ? "Covered ✓" : `${formatPKR(-m.profitAfterFixed)} to go`}`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-xl">Needs confirming ({pending.length})</h2>
            <Link href="/admin/orders?status=REQUESTED" className="text-sm text-rose-600">All →</Link>
          </div>
          <p className="text-xs text-muted">Check availability with the florist, then confirm or contact the customer.</p>
          <ul className="mt-3 divide-y divide-line">
            {pending.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-rose-600">
                  <span className="min-w-0">
                    <span className="font-mono text-sm">{o.code}</span> <span className="text-sm">{o.customerName}</span>
                    <span className="block truncate text-xs text-muted">{o.summary}</span>
                  </span>
                  <span className="shrink-0 text-right text-xs text-muted">
                    {o.slot ? fmtSlot(o.slot.start, o.slot.end) : "–"}
                    <span className="block font-semibold text-ink">{formatPKR(o.total)}</span>
                  </span>
                </Link>
              </li>
            ))}
            {!pending.length && <li className="py-3 text-sm text-muted">Nothing waiting. 🎉</li>}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="font-serif text-xl">Upcoming handovers</h2>
          <ul className="mt-3 divide-y divide-line">
            {upcoming.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-rose-600">
                  <span>
                    <span className="font-mono text-sm">{o.code}</span> <span className="text-sm">{o.customerName}</span>
                    <span className="block text-xs text-muted">{o.method === "PICKUP" ? "Pickup" : `Delivery · ${o.location}`}</span>
                  </span>
                  <span className="text-right text-xs">
                    <StatusBadge status={o.status} />
                    <span className="mt-1 block text-muted">{o.slot ? fmtSlot(o.slot.start, o.slot.end) : "–"}</span>
                  </span>
                </Link>
              </li>
            ))}
            {!upcoming.length && <li className="py-3 text-sm text-muted">No confirmed orders coming up.</li>}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-serif text-xl">Pilot success criteria</h2>
          <p className="text-xs text-muted">From the feasibility study. On-time rate and satisfaction are measured outside the app.</p>
          <ul className="mt-3 space-y-2 text-sm">
            {pilot.map((p) => (
              <li key={p.label} className="flex items-start gap-2">
                <span className={p.ok ? "text-sage-600" : "text-muted"}>{p.ok ? "✓" : "○"}</span>
                <span>{p.label} <span className="text-muted">({p.detail})</span></span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="font-serif text-xl">Support</h2>
          <p className="mt-2 text-sm">
            {openSupport ? (
              <Link href="/admin/support" className="font-semibold text-rose-600">{openSupport} open request{openSupport > 1 ? "s" : ""} →</Link>
            ) : (
              <span className="text-muted">No open requests.</span>
            )}
          </p>
        </section>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
