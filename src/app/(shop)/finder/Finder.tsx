"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COLOR_FAMILIES, OCCASIONS, RECIPIENTS, STYLES } from "@/lib/constants";
import { suggestBouquets, suggestCustom, type FinderAnswers, type FinderBouquet } from "@/lib/finder";
import { formatPKR, type CatalogFlower, type CatalogWrapping } from "@/lib/pricing";
import { saveDraft } from "@/lib/draft";
import { BouquetVisual } from "@/components/BouquetCard";

type B = FinderBouquet & { description: string; colors: string; imageUrl: string | null };

const BUDGETS = [800, 1500, 2000, 2500, 3500];

export function Finder({
  bouquets,
  flowers,
  wrappings,
  card,
}: {
  bouquets: B[];
  flowers: CatalogFlower[];
  wrappings: CatalogWrapping[];
  card: { id: string; price: number } | null;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [a, setA] = useState<FinderAnswers>({
    occasion: "",
    recipient: "",
    budget: 2000,
    colors: [],
    style: "",
    includeCard: !!card,
  });
  const set = (patch: Partial<FinderAnswers>) => setA((x) => ({ ...x, ...patch }));
  const cardPrice = card?.price ?? 0;

  const steps = [
    {
      title: "What's the occasion?",
      done: !!a.occasion,
      body: (
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map((o) => (
            <button key={o.key} type="button" onClick={() => { set({ occasion: o.key }); setStep(1); }} className={`chip ${a.occasion === o.key ? "chip-on" : ""}`}>
              {o.emoji} {o.label}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "Who is it for?",
      done: !!a.recipient,
      body: (
        <div className="flex flex-wrap gap-2">
          {RECIPIENTS.map((r) => (
            <button key={r.key} type="button" onClick={() => { set({ recipient: r.key }); setStep(2); }} className={`chip ${a.recipient === r.key ? "chip-on" : ""}`}>
              {r.label}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "What's your budget?",
      done: a.budget > 0,
      body: (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <button key={b} type="button" onClick={() => set({ budget: b })} className={`chip ${a.budget === b ? "chip-on" : ""}`}>
                Up to {formatPKR(b)}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-3 text-sm text-muted">
            Or type an amount:
            <input type="number" min={300} step={100} className="input w-32 py-1.5" value={a.budget || ""} onChange={(e) => set({ budget: Number(e.target.value) })} />
          </label>
          {card && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="accent-rose-600" checked={a.includeCard} onChange={(e) => set({ includeCard: e.target.checked })} />
              Include a greeting card (+{formatPKR(cardPrice)})
            </label>
          )}
        </div>
      ),
    },
    {
      title: "Any colours they love?",
      done: true,
      body: (
        <div>
          <div className="flex flex-wrap gap-2">
            {COLOR_FAMILIES.map((c) => {
              const on = a.colors.includes(c.key);
              return (
                <button key={c.key} type="button" onClick={() => set({ colors: on ? a.colors.filter((x) => x !== c.key) : [...a.colors, c.key] })} className={`chip ${on ? "chip-on" : ""}`}>
                  <span className="h-4 w-4 rounded-full border border-line" style={{ background: c.hex }} /> {c.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted">Optional. Pick as many as you like, or skip.</p>
        </div>
      ),
    },
    {
      title: "Which style feels right?",
      done: true,
      body: (
        <div className="grid gap-2 sm:grid-cols-2">
          {[{ key: "", label: "No preference", hint: "Surprise me" }, ...STYLES].map((s) => (
            <button key={s.key} type="button" onClick={() => set({ style: s.key })} className={`rounded-xl border p-3 text-left transition ${a.style === s.key ? "border-rose-600 bg-rose-50" : "border-line bg-paper hover:border-rose-500"}`}>
              <p className="font-medium">{s.label}</p>
              <p className="text-xs text-muted">{s.hint}</p>
            </button>
          ))}
        </div>
      ),
    },
  ];

  const showResults = step >= steps.length;
  const results = showResults ? suggestBouquets(a, bouquets, cardPrice) : [];
  const custom = showResults ? suggestCustom(a, flowers, wrappings, cardPrice) : null;
  const addOnIds = a.includeCard && card ? [card.id] : [];

  if (showResults)
    return (
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl">Our suggestions</h2>
          <button type="button" className="text-sm text-muted hover:text-rose-600" onClick={() => setStep(0)}>← Change answers</button>
        </div>
        {results.length === 0 && (
          <div className="card mt-4 p-6 text-sm text-muted">
            None of our ready-made bouquets fit within {formatPKR(a.budget)}
            {a.includeCard ? " including a card" : ""}. Try a slightly higher budget, or build a smaller custom bouquet below.
          </div>
        )}
        <div className="mt-4 space-y-4">
          {results.map((r, i) => {
            const b = bouquets.find((x) => x.id === r.bouquet.id)!;
            return (
              <div key={b.id} className="card flex flex-col gap-4 p-4 sm:flex-row">
                <div className="aspect-square w-full shrink-0 rounded-xl bg-gradient-to-b from-rose-50 to-cream p-3 sm:w-36">
                  <BouquetVisual b={b} className="mx-auto h-full" />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl">
                      {i === 0 && <span className="badge mr-2 bg-rose-600 align-middle text-white">Best match</span>}
                      {b.name}
                    </h3>
                    <span className="font-semibold text-rose-600">{formatPKR(r.total)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{b.description}</p>
                  <ul className="mt-2 space-y-0.5 text-xs text-sage-700">
                    {r.reasons.map((x) => <li key={x}>✓ {x}</li>)}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      className="btn-primary py-2"
                      onClick={() => {
                        saveDraft({ kind: "READY", bouquetId: b.id, addOnIds });
                        router.push("/checkout");
                      }}
                    >
                      Order this{a.includeCard && card ? " with a card" : ""}
                    </button>
                    <Link href={`/bouquets/${b.slug}`} className="btn-secondary py-2">Details</Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {custom && (
          <div className="card mt-6 bg-gradient-to-br from-sage-50 to-paper p-5">
            <h3 className="font-serif text-xl">Or start from a custom bouquet</h3>
            <p className="mt-1 text-sm text-muted">
              We&apos;ve put together a mix of stems in your colours that fits around {formatPKR(custom.total)}. Adjust it
              however you like.
            </p>
            <Link
              className="btn-sage mt-3"
              href={`/build?stems=${Object.entries(custom.stems).map(([id, n]) => `${id}:${n}`).join(",")}&wrap=${custom.wrappingId}&budget=${a.budget}`}
            >
              Open in the builder
            </Link>
          </div>
        )}
        <p className="mt-6 text-xs text-muted">
          Suggestions come from simple matching rules over our live catalogue. They only include bouquets that are in stock
          and within your budget.
        </p>
      </div>
    );

  const cur = steps[step];
  return (
    <div className="mt-8">
      <div className="mb-6 flex gap-1.5">
        {steps.map((_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-rose-600" : "bg-line"}`} />
        ))}
      </div>
      <div className="card p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Question {step + 1} of {steps.length}</p>
        <h2 className="mt-1 font-serif text-2xl">{cur.title}</h2>
        <div className="mt-5">{cur.body}</div>
        <div className="mt-6 flex justify-between">
          <button type="button" className="btn-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
          <button type="button" className="btn-primary" disabled={!cur.done} onClick={() => setStep(step + 1)}>
            {step === steps.length - 1 ? "Show suggestions" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
