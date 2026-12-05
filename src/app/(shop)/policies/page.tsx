import type { Metadata } from "next";

export const metadata: Metadata = { title: "Order policy" };

// Draft policy for the pilot, based on the business model's exception-handling
// rules. The team should review it before launch.
const SECTIONS = [
  {
    h: "How ordering works",
    p: [
      "Placing an order on Bloom sends an order request. We check availability with our partner florist and confirm the final price and your time slot before you pay.",
      "We buy flowers only for confirmed orders, which is why we need some notice (shown at checkout).",
    ],
  },
  {
    h: "Substitutions",
    p: [
      "Flowers are natural and seasonal. If you allow substitutions, the florist may replace an unavailable flower with a similar one of equal or higher value in the same colour family.",
      "If you don't allow substitutions, we'll contact you before going ahead. If we can't reach you in time, we'll cancel the order at no charge.",
    ],
  },
  {
    h: "Cancellations",
    p: [
      "You can cancel free of charge until your order is marked as 'Being prepared'.",
      "After that, the flowers have already been bought, so we may refund only the delivery fee and any add-ons that haven't been used.",
    ],
  },
  {
    h: "Late, damaged or wrong orders",
    p: [
      "If your bouquet is damaged, noticeably different from what you ordered, or more than 30 minutes late for your slot, contact us the same day through the help page with your order code (a photo helps).",
      "Depending on the problem, we'll offer a replacement, a partial refund, or a full refund.",
    ],
  },
  {
    h: "Failed delivery or missed pickup",
    p: [
      "If the recipient can't be reached at the delivery location, we'll call you and hold the bouquet at the pickup point until the end of the day.",
      "Bouquets that aren't collected on the day can't be refunded, because flowers don't keep.",
    ],
  },
  {
    h: "Your information",
    p: [
      "We use your name, phone number and delivery location only to fulfil and support your order. We don't sell or share them, except with the florist or delivery person when that's needed to complete the order.",
    ],
  },
];

export default function PoliciesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="h-display text-4xl">Orders, refunds & substitutions</h1>
      <p className="mt-2 text-sm text-muted">Pilot policy. It may change as we learn from our first orders.</p>
      <div className="mt-8 space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.h}>
            <h2 className="font-serif text-2xl">{s.h}</h2>
            {s.p.map((t) => <p key={t} className="mt-2 text-muted">{t}</p>)}
          </section>
        ))}
      </div>
    </div>
  );
}
