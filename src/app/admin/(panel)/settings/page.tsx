import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/db";
import { saveSettings } from "@/app/admin/actions";

function T({ name, label, value, hint, type = "text" }: { name: string; label: string; value: string | number; hint?: string; type?: string }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} min={type === "number" ? 0 : undefined} defaultValue={value} className="input" />
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function C({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={checked} className="h-4 w-4 accent-rose-600" /> {label}
    </label>
  );
}

async function SettingsPageContent() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <form key={JSON.stringify(s)} action={saveSettings} className="max-w-3xl space-y-6">
      <h1 className="h-display text-3xl">Settings</h1>

      <section className="card space-y-4 p-5">
        <h2 className="font-serif text-xl">Ordering</h2>
        <div className="flex flex-wrap gap-6">
          <C name="orderingOpen" label="Accept new orders" checked={s.orderingOpen} />
          <C name="pickupEnabled" label="Offer pickup" checked={s.pickupEnabled} />
          <C name="deliveryEnabled" label="Offer delivery" checked={s.deliveryEnabled} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <T name="deliveryFee" label="Delivery fee (Rs)" value={s.deliveryFee} type="number" />
          <T name="minLeadHours" label="Minimum notice (hours)" value={s.minLeadHours} type="number" hint="Time to confirm with the florist." />
          <T name="monthlyFixedCost" label="Monthly fixed cost (Rs)" value={s.monthlyFixedCost} type="number" hint="Hosting, tools, promotion. Used for break-even." />
        </div>
        <T name="pickupPoint" label="Pickup point" value={s.pickupPoint} />
        <T name="deliveryArea" label="Delivery area" value={s.deliveryArea} />
        <T name="announcement" label="Home page announcement (optional)" value={s.announcement} hint="e.g. Order by Thursday for Valentine's Day!" />
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-serif text-xl">Payment details shown to customers</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <T name="jazzcashNumber" label="JazzCash number" value={s.jazzcashNumber} />
          <T name="easypaisaNumber" label="Easypaisa number" value={s.easypaisaNumber} />
          <T name="accountTitle" label="Account title" value={s.accountTitle} />
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-serif text-xl">Support contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <T name="supportPhone" label="Phone / WhatsApp" value={s.supportPhone} />
          <T name="supportEmail" label="Email" value={s.supportEmail} type="email" />
        </div>
      </section>

      <button className="btn-primary">Save settings</button>
    </form>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsPageContent />
    </Suspense>
  );
}
