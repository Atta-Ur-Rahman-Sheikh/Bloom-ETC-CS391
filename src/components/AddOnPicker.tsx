"use client";
import { formatPKR } from "@/lib/pricing";

type AddOn = { id: string; name: string; description: string; price: number; available: boolean };

export function AddOnPicker({ addOns, value, onChange }: { addOns: AddOn[]; value: string[]; onChange: (ids: string[]) => void }) {
  const list = addOns.filter((a) => a.available);
  if (!list.length) return null;
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {list.map((a) => {
        const on = value.includes(a.id);
        return (
          <label key={a.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${on ? "border-rose-600 bg-rose-50" : "border-line hover:border-rose-500"}`}>
            <input
              type="checkbox"
              className="mt-0.5 accent-rose-600"
              checked={on}
              onChange={() => onChange(on ? value.filter((x) => x !== a.id) : [...value, a.id])}
            />
            <span className="flex-1 text-sm">
              <span className="flex justify-between gap-2 font-medium">
                {a.name} <span className="text-muted">+{formatPKR(a.price)}</span>
              </span>
              {a.description && <span className="text-xs text-muted">{a.description}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}
