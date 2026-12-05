/**
 * Pilot unit economics, following the business model's contribution logic:
 *   contribution = what the customer pays for the product
 *                  − supplier cost (flowers, wrapping, add-ons)
 *                  − payment/other allowance (2% of the total)
 * The delivery fee is treated as a pass-through that covers delivery cost.
 */
export const PAYMENT_ALLOWANCE = 0.02;

type O = { status: string; paymentStatus: string; subtotal: number; total: number; estimatedCost: number };

export function contribution(o: Pick<O, "subtotal" | "total" | "estimatedCost">) {
  return o.subtotal - o.estimatedCost - Math.round(o.total * PAYMENT_ALLOWANCE);
}

export function monthMetrics(orders: O[], monthlyFixedCost: number) {
  const live = orders.filter((o) => o.status !== "CANCELLED");
  const completed = live.filter((o) => o.status === "COMPLETED");
  const paid = live.filter((o) => o.paymentStatus === "PAID");
  const revenue = completed.reduce((s, o) => s + o.total, 0);
  const contrib = completed.reduce((s, o) => s + contribution(o), 0);
  const avgContribution = completed.length ? contrib / completed.length : null;
  const breakEvenOrders = avgContribution && avgContribution > 0 ? Math.ceil(monthlyFixedCost / avgContribution) : null;
  return {
    placed: live.length,
    cancelled: orders.length - live.length,
    completed: completed.length,
    paid: paid.length,
    revenue,
    contribution: contrib,
    avgContribution,
    avgOrder: completed.length ? revenue / completed.length : null,
    breakEvenOrders,
    profitAfterFixed: contrib - monthlyFixedCost,
  };
}
