import type { Metadata } from "next";
import { PageHeader } from "@/components/Fun";
import { Reveal } from "@/components/Reveal";

const ICONS = ["🧾", "🔁", "✋", "🥀", "📦", "🔒"];
const BGS = ["bg-bubble", "bg-sun", "bg-mint", "bg-lilac", "bg-sky", "bg-tomato"];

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
    <div className="mx-auto max-w-3xl px-4 py-12">
      <PageHeader title="Orders, refunds & substitutions" kicker="📜 the fine print (but friendly)" color="bg-lilac">
        Pilot policy. It may change as we learn from our first orders.
      </PageHeader>
      <div className="mt-10 space-y-6">
        {SECTIONS.map((s, i) => (
          <Reveal key={s.h} delay={60}>
            <section className={`card flex gap-4 p-5 ${i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}>
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-[3px] border-ink text-2xl shadow-pop-sm ${BGS[i % BGS.length]}`}>{ICONS[i % ICONS.length]}</span>
              <div>
                <h2 className="font-display text-2xl">{s.h}</h2>
                {s.p.map((t) => <p key={t} className="mt-2 text-muted">{t}</p>)}
              </div>
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
