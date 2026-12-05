import { formatPKR, type PriceResult } from "@/lib/pricing";

/** Itemised price, drawn as a little paper receipt. */
export function PriceBreakdown({ price, budget, note }: { price: PriceResult; budget?: number; note?: string }) {
  const over = budget !== undefined && price.subtotal > budget;
  return (
    <div className="receipt text-sm">
      <p className="mb-2 text-center font-display text-lg tracking-widest">~ RECEIPT ~</p>
      <ul className="space-y-1.5 font-medium">
        {price.lines.map((l, i) => (
          <li key={i} className="flex justify-between gap-3">
            <span>
              {l.label}
              {l.qty > 1 && <span className="text-muted"> × {l.qty}</span>}
            </span>
            <span className="tabular-nums">{formatPKR(l.amount)}</span>
          </li>
        ))}
        {price.lines.length === 0 && <li className="text-center text-muted">Nothing here yet… 🌱</li>}
        {price.deliveryFee > 0 && (
          <li className="flex justify-between gap-3">
            <span>Delivery</span>
            <span className="tabular-nums">{formatPKR(price.deliveryFee)}</span>
          </li>
        )}
      </ul>
      <div className="mt-3 flex items-baseline justify-between border-t-[3px] border-dashed border-ink pt-3">
        <span className="font-bold">Estimated total</span>
        <span key={price.total} className={`inline-block animate-bump font-display text-3xl tabular-nums ${over ? "text-rose-600" : "text-ink"}`}>
          {formatPKR(price.total)}
        </span>
      </div>
      {budget !== undefined && (
        <p className={`mt-2 rounded-full border-2 border-ink px-3 py-1 text-center text-xs font-bold ${over ? "bg-tomato" : "bg-mint"}`}>
          {over ? `${formatPKR(price.subtotal - budget)} over your budget 😬` : `${formatPKR(budget - price.subtotal)} left in your budget 🎉`}
        </p>
      )}
      <p className="mt-3 text-xs text-muted">{note ?? "We confirm availability and the final price before you pay."}</p>
    </div>
  );
}
