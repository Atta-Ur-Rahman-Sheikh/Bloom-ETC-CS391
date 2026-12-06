import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatPKR } from "@/lib/pricing";
import { fmtDateTime, fmtSlot } from "@/lib/format";
import { StatusBadge } from "../StatusBadge";

async function OrdersPageContent({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const orders = await db.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ code: { contains: q.toUpperCase() } }, { customerName: { contains: q } }, { phone: { contains: q } }] } : {}),
    },
    include: { slot: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  const counts = await db.order.groupBy({ by: ["status"], _count: true });
  const count = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div>
      <h1 className="h-display text-3xl">Orders</h1>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link href="/admin/orders" className={`chip ${!status ? "chip-on" : ""}`}>All</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s.key} href={`/admin/orders?status=${s.key}`} className={`chip ${status === s.key ? "chip-on" : ""}`}>
            {s.label} <span className="text-muted">{count(s.key)}</span>
          </Link>
        ))}
        <form className="ml-auto">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Search code, name, phone" className="input w-60 py-1.5" />
        </form>
      </div>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-left text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Items</th>
              <th className="p-3">Handover</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-cream">
                <td className="p-3">
                  <Link href={`/admin/orders/${o.id}`} className="font-mono font-semibold text-rose-600 hover:underline">{o.code}</Link>
                  <span className="block text-xs text-muted">{fmtDateTime(o.createdAt)}</span>
                </td>
                <td className="p-3">{o.customerName}<span className="block text-xs text-muted">{o.phone}</span></td>
                <td className="max-w-xs truncate p-3 text-muted" title={o.summary}>{o.summary}</td>
                <td className="p-3 text-xs">
                  {o.method === "PICKUP" ? "Pickup" : "Delivery"}
                  <span className="block text-muted">{o.slot ? fmtSlot(o.slot.start, o.slot.end) : "–"}</span>
                </td>
                <td className="p-3 text-right tabular-nums">{formatPKR(o.total)}</td>
                <td className="p-3 text-xs">
                  <span className={o.paymentStatus === "PAID" ? "font-semibold text-sage-600" : "text-muted"}>{o.paymentStatus.toLowerCase()}</span>
                  <span className="block text-muted">{o.paymentMethod.toLowerCase()}</span>
                </td>
                <td className="p-3"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {!orders.length && (
              <tr><td colSpan={7} className="p-8 text-center text-muted">No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function OrdersPage(props: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OrdersPageContent {...props} />
    </Suspense>
  );
}
