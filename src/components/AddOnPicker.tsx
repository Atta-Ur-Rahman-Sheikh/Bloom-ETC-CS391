"use client";
import { formatPKR } from "@/lib/pricing";

type AddOn = { id: string; name: string; description: string; price: number; available: boolean };

const EMOJI: [RegExp, string][] = [
  [/card|note/i, "💌"],
  [/choc/i, "🍫"],
  [/teddy|bear/i, "🧸"],
  [/balloon/i, "🎈"],
  [/candle/i, "🕯️"],
];
const emojiFor = (n: string) => EMOJI.find(([re]) => re.test(n))?.[1] ?? "🎁";

export function AddOnPicker({ addOns, value, onChange }: { addOns: AddOn[]; value: string[]; onChange: (ids: string[]) => void }) {
  const list = addOns.filter((a) => a.available);
  if (!list.length) return null;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {list.map((a) => {
        const on = value.includes(a.id);
        return (
          <label
            key={a.id}
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border-[3px] border-ink p-3 transition-all ${
              on ? "-rotate-1 bg-sun shadow-pop" : "bg-paper shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop"
            }`}
          >
            <input
              type="checkbox"
              className="sr-only"
              checked={on}
              onChange={() => onChange(on ? value.filter((x) => x !== a.id) : [...value, a.id])}
            />
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-[2.5px] border-ink bg-paper text-xl transition ${on ? "animate-bump" : ""}`}>
              {on ? "✓" : emojiFor(a.name)}
            </span>
            <span className="flex-1 text-sm">
              <span className="flex justify-between gap-2 font-bold">
                {a.name} <span>+{formatPKR(a.price)}</span>
              </span>
              {a.description && <span className="text-xs text-muted">{a.description}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}
