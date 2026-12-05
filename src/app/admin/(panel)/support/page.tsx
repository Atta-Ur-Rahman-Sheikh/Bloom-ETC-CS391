import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { SUPPORT_TOPICS } from "@/lib/constants";
import { fmtDateTime } from "@/lib/format";
import { toggleSupport } from "@/app/admin/actions";

async function SupportAdminContent() {
  await requireAdmin();
  const requests = await db.supportRequest.findMany({ orderBy: [{ resolved: "asc" }, { createdAt: "desc" }], take: 200 });
  const codes = requests.map((r) => r.orderCode).filter((c): c is string => !!c);
  const orders = await db.order.findMany({ where: { code: { in: codes } }, select: { id: true, code: true } });

  return (
    <div>
      <h1 className="h-display text-3xl">Support requests</h1>
      <div className="mt-6 space-y-3">
        {requests.map((r) => {
          const order = orders.find((o) => o.code === r.orderCode);
          return (
            <div key={r.id} className={`card p-4 ${r.resolved ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="badge bg-rose-50 text-rose-700">{SUPPORT_TOPICS.find((t) => t.key === r.topic)?.label ?? r.topic}</span>
                <b>{r.name}</b>
                <span className="text-muted">{r.contact}</span>
                {r.orderCode && (order ? <Link href={`/admin/orders/${order.id}`} className="font-mono text-rose-600 hover:underline">{r.orderCode}</Link> : <span className="font-mono text-muted">{r.orderCode} (not found)</span>)}
                <span className="ml-auto text-xs text-muted">{fmtDateTime(r.createdAt)}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm">{r.message}</p>
              <form action={toggleSupport} className="mt-2">
                <input type="hidden" name="id" value={r.id} />
                <button className="text-xs font-semibold text-rose-600 hover:underline">{r.resolved ? "Reopen" : "Mark resolved"}</button>
              </form>
            </div>
          );
        })}
        {!requests.length && <p className="card p-8 text-center text-muted">No support requests yet.</p>}
      </div>
    </div>
  );
}

export default function SupportAdmin() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SupportAdminContent />
    </Suspense>
  );
}
