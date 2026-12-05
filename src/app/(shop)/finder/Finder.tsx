"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COLOR_FAMILIES, OCCASIONS, RECIPIENTS, STYLES } from "@/lib/constants";
import { suggestBouquets, suggestCustom, type FinderAnswers, type FinderBouquet } from "@/lib/finder";
import { formatPKR, type CatalogFlower, type CatalogWrapping } from "@/lib/pricing";
import { saveDraft } from "@/lib/draft";
import { BouquetVisual } from "@/components/BouquetCard";
import { FlowerDoodle } from "@/components/Doodles";

const Q_COLORS = ["bg-bubble", "bg-sun", "bg-mint", "bg-lilac", "bg-sky"];
const Q_EMOJI = ["🎉", "🥰", "💸", "🎨", "✨"];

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
            <label className="flex w-fit items-center gap-2 rounded-full border-[2.5px] border-ink bg-paper px-3 py-1.5 text-sm font-bold">
              <input type="checkbox" className="h-5 w-5 accent-[#ff8fb8]" checked={a.includeCard} onChange={(e) => set({ includeCard: e.target.checked })} />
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
                  <span className="h-5 w-5 rounded-full border-[2.5px] border-ink" style={{ background: c.hex }} /> {c.label}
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
            <button key={s.key} type="button" onClick={() => set({ style: s.key })} className={`rounded-2xl border-[3px] border-ink p-3 text-left transition-all ${a.style === s.key ? "-rotate-1 bg-sun shadow-pop" : "bg-paper shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop"}`}>
              <p className="font-display text-lg">{s.label}</p>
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
          <h2 className="h-display text-4xl">Ta-da! Our picks 🎁</h2>
          <button type="button" className="chip text-sm" onClick={() => setStep(0)}>← Change answers</button>
        </div>
        {results.length === 0 && (
          <div className="card mt-6 bg-sun p-6 font-semibold">
            None of our ready-made bouquets fit within {formatPKR(a.budget)}
            {a.includeCard ? " including a card" : ""}. Try a slightly higher budget, or build a smaller custom bouquet below.
          </div>
        )}
        <div className="mt-6 space-y-6">
          {results.map((r, i) => {
            const b = bouquets.find((x) => x.id === r.bouquet.id)!;
            return (
              <div key={b.id} className={`card card-hover flex animate-pop-in flex-col gap-4 p-4 sm:flex-row ${i % 2 ? "rotate-1" : "-rotate-1"}`} style={{ animationDelay: `${i * 120}ms`, ["--r" as string]: "0deg" }}>
                <div className={`aspect-square w-full shrink-0 rounded-2xl border-[3px] border-ink p-3 sm:w-40 ${Q_COLORS[i % Q_COLORS.length]}`}>
                  <BouquetVisual b={b} className="mx-auto h-full" />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl">
                      {i === 0 && <span className="sticker mr-2 rotate-[-4deg] bg-bubble align-middle text-sm">★ Best match</span>}
                      {b.name}
                    </h3>
                    <span className="sticker bg-paper">{formatPKR(r.total)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{b.description}</p>
                  <ul className="mt-2 space-y-0.5 text-sm font-semibold">
                    {r.reasons.map((x) => <li key={x}>💚 {x}</li>)}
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
          <div className="card relative mt-8 overflow-hidden bg-mint p-6">
            <FlowerDoodle className="absolute -right-6 -top-6 h-28 w-28 animate-spin-slow" color="#ffd23f" />
            <h3 className="relative font-display text-2xl">Or start from a custom bouquet</h3>
            <p className="relative mt-1 max-w-md text-sm">
              We&apos;ve put together a mix of stems in your colours that fits around {formatPKR(custom.total)}. Adjust it
              however you like.
            </p>
            <Link
              className="btn-sun relative mt-4"
              href={`/build?stems=${Object.entries(custom.stems).map(([id, n]) => `${id}:${n}`).join(",")}&wrap=${custom.wrappingId}&budget=${a.budget}`}
            >
              Open in the builder ✂️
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
    <div className="mt-10">
      <div className="mb-8 flex items-center gap-1">
        {steps.map((_, i) => (
          <div key={i} className="flex flex-1 items-center gap-1">
            <FlowerDoodle
              className={`h-9 w-9 shrink-0 transition-all duration-500 ${i <= step ? "scale-100 rotate-0" : "scale-75 -rotate-45 opacity-30 grayscale"}`}
              color={["#ff8fb8", "#ffd23f", "#7ee8c7", "#b9a3ff", "#8fd3ff"][i]}
            />
            {i < steps.length - 1 && (
              <span className="h-2 flex-1 overflow-hidden rounded-full border-2 border-ink bg-paper">
                <span className="block h-full bg-ink transition-all duration-500" style={{ width: i < step ? "100%" : "0%" }} />
              </span>
            )}
          </div>
        ))}
      </div>
      <div key={step} className="card animate-pop-in p-6 shadow-pop-lg md:p-8" style={{ ["--r" as string]: "0deg" }}>
        <div className="flex items-center gap-3">
          <span className={`grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-ink text-2xl shadow-pop-sm ${Q_COLORS[step]}`}>{Q_EMOJI[step]}</span>
          <p className="text-sm font-bold uppercase tracking-wider text-muted">Question {step + 1} of {steps.length}</p>
        </div>
        <h2 className="h-display mt-4 text-4xl">{cur.title}</h2>
        <div className="mt-6">{cur.body}</div>
        <div className="mt-8 flex justify-between">
          <button type="button" className="btn-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
          <button type="button" className="btn-primary" disabled={!cur.done} onClick={() => setStep(step + 1)}>
            {step === steps.length - 1 ? "Show my picks 🎁" : "Next →"}
          </button>
        </div>
      </div>
    </div>
  );
}
