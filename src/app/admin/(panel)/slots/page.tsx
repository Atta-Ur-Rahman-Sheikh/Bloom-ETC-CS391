import { io } from "next/cache";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fmtDay, fmtTime, pkDateKey } from "@/lib/format";
import { deleteSlot, generateSlots, updateSlot } from "@/app/admin/actions";

async function SlotsPageContent() {
  await requireAdmin();
  await io();
  const now = new Date();
  const slots = await db.slot.findMany({
    where: { end: { gte: now } },
    orderBy: { start: "asc" },
    include: { _count: { select: { orders: { where: { status: { not: "CANCELLED" } } } } } },
  });
  const byDay = new Map<string, typeof slots>();
  for (const s of slots) {
    const k = pkDateKey(s.start);
    byDay.set(k, [...(byDay.get(k) ?? []), s]);
  }
  const tomorrow = pkDateKey(new Date(now.getTime() + 86400_000));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="h-display text-3xl">Pickup & delivery slots</h1>
        <p className="text-sm text-muted">Customers can only book active slots with space left, and only after the minimum notice set in Settings.</p>
      </div>

      <form action={generateSlots} className="card grid items-end gap-3 p-5 sm:grid-cols-3 lg:grid-cols-7">
        <h2 className="font-serif text-xl sm:col-span-3 lg:col-span-7">Add slots</h2>
        <div><label className="label" htmlFor="from">From date</label><input id="from" name="from" type="date" defaultValue={tomorrow} className="input" required /></div>
        <div><label className="label" htmlFor="days">For days</label><input id="days" name="days" type="number" min={1} max={31} defaultValue={7} className="input" required /></div>
        <div>
          <label className="label" htmlFor="method">Type</label>
          <select id="method" name="method" className="input"><option value="PICKUP">Pickup</option><option value="DELIVERY">Delivery</option></select>
        </div>
        <div><label className="label" htmlFor="start">Start</label><input id="start" name="start" type="time" defaultValue="17:00" className="input" required /></div>
        <div><label className="label" htmlFor="end">End</label><input id="end" name="end" type="time" defaultValue="19:00" className="input" required /></div>
        <div><label className="label" htmlFor="capacity">Max orders</label><input id="capacity" name="capacity" type="number" min={1} defaultValue={5} className="input" required /></div>
        <button className="btn-primary">Add slots</button>
      </form>

      {[...byDay.entries()].map(([day, list]) => (
        <section key={day} className="card p-5">
          <h2 className="font-serif text-lg">{fmtDay(list[0].start)}</h2>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {list.map((s) => (
              <div key={`${s.id}-${s.capacity}-${s.active}`} className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 text-sm ${s.active ? "border-line" : "border-dashed border-line opacity-60"}`}>
                <span className={`badge ${s.method === "PICKUP" ? "bg-sage-50 text-sage-700" : "bg-rose-50 text-rose-700"}`}>{s.method === "PICKUP" ? "Pickup" : "Delivery"}</span>
                <span className="font-medium">{fmtTime(s.start)} – {fmtTime(s.end)}</span>
                <span className="text-muted">{s._count.orders} booked</span>
                <form action={updateSlot} className="ml-auto flex items-center gap-2">
                  <input type="hidden" name="id" value={s.id} />
                  <label className="flex items-center gap-1 text-xs text-muted">max <input name="capacity" type="number" min={0} defaultValue={s.capacity} className="input w-16 px-2 py-1" /></label>
                  <label className="flex items-center gap-1 text-xs text-muted"><input name="active" type="checkbox" defaultChecked={s.active} className="accent-rose-600" /> open</label>
                  <button className="btn-secondary px-3 py-1 text-xs">Save</button>
                </form>
                <form action={deleteSlot}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="text-xs text-muted hover:text-rose-600" title={s._count.orders ? "Has orders: will be closed instead" : "Delete"}>✕</button>
                </form>
              </div>
            ))}
          </div>
        </section>
      ))}
      {!slots.length && <p className="card p-8 text-center text-muted">No upcoming slots. Add some above so customers can order.</p>}
    </div>
  );
}

export default function SlotsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SlotsPageContent />
    </Suspense>
  );
}
