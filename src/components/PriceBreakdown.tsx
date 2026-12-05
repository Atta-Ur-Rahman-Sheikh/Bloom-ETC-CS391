import { formatPKR, type PriceResult } from "@/lib/pricing";

export function PriceBreakdown({ price, budget, note }: { price: PriceResult; budget?: number; note?: string }) {
  const over = budget !== undefined && price.subtotal > budget;
  return (
    <div className="text-sm">
      <ul className="space-y-1.5">
        {price.lines.map((l, i) => (
          <li key={i} className="flex justify-between gap-3">
            <span className="text-muted">
              {l.label}
              {l.qty > 1 && <span className="text-muted/70"> × {l.qty}</span>}
            </span>
            <span className="tabular-nums">{formatPKR(l.amount)}</span>
          </li>
        ))}
        {price.lines.length === 0 && <li className="text-muted">Nothing selected yet.</li>}
        {price.deliveryFee > 0 && (
          <li className="flex justify-between gap-3">
            <span className="text-muted">Delivery</span>
            <span className="tabular-nums">{formatPKR(price.deliveryFee)}</span>
          </li>
        )}
      </ul>
      <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
        <span className="font-semibold">Estimated total</span>
        <span className={`font-serif text-2xl tabular-nums ${over ? "text-rose-600" : "text-ink"}`}>{formatPKR(price.total)}</span>
      </div>
      {budget !== undefined && (
        <p className={`mt-1 text-xs ${over ? "text-rose-600" : "text-sage-600"}`}>
          {over ? `${formatPKR(price.subtotal - budget)} over your budget` : `${formatPKR(budget - price.subtotal)} left in your budget`}
        </p>
      )}
      <p className="mt-2 text-xs text-muted">{note ?? "We confirm availability and the final price before you pay."}</p>
    </div>
  );
}
