/**
 * Rule-based gift finder. Scores the real catalogue against the customer's
 * answers. It only ever suggests items that exist, are available and fit the
 * budget, so it can't invent products, prices or stock.
 */
import { ARRANGEMENT_FEE, CUSTOM_MIN_STEMS } from "./constants";
import type { CatalogFlower, CatalogWrapping } from "./pricing";

export type FinderAnswers = {
  occasion: string;
  recipient: string;
  budget: number; // max PKR the customer wants to spend (before delivery)
  colors: string[]; // colour families; empty = no preference
  style: string; // style key or "" for no preference
  includeCard: boolean;
};

export type FinderBouquet = {
  id: string;
  slug: string;
  name: string;
  price: number;
  available: boolean;
  occasions: string[];
  colorTags: string[];
  style: string;
};

export type Suggestion = { bouquet: FinderBouquet; score: number; reasons: string[]; total: number };

/** Styles that tend to suit a recipient, used as a soft tie-breaker. */
const RECIPIENT_STYLES: Record<string, string[]> = {
  partner: ["romantic", "elegant"],
  friend: ["cheerful", "classic"],
  family: ["classic", "cheerful", "elegant"],
  teacher: ["elegant", "classic", "minimal"],
  colleague: ["classic", "minimal", "elegant"],
};

export function suggestBouquets(
  answers: FinderAnswers,
  bouquets: FinderBouquet[],
  cardPrice: number,
  limit = 3,
): Suggestion[] {
  const extra = answers.includeCard ? cardPrice : 0;
  const results: Suggestion[] = [];

  for (const b of bouquets) {
    if (!b.available) continue;
    const total = b.price + extra;
    if (total > answers.budget) continue;

    let score = 0;
    const reasons: string[] = [];
    if (b.occasions.includes(answers.occasion)) {
      score += 4;
      reasons.push("Designed for this occasion");
    }
    if (answers.style && b.style === answers.style) {
      score += 3;
      reasons.push("Matches the style you picked");
    } else if (!answers.style && RECIPIENT_STYLES[answers.recipient]?.includes(b.style)) {
      score += 1;
      reasons.push("A popular choice for this recipient");
    }
    const colorHits = answers.colors.filter((c) => b.colorTags.includes(c));
    if (colorHits.length) {
      score += 2 * colorHits.length;
      reasons.push(`Has the colours you like (${colorHits.join(", ")})`);
    }
    // Prefer options that use the budget well without going over.
    const use = total / answers.budget;
    if (use >= 0.6) score += 1;
    reasons.push(`Fits your budget with Rs ${(answers.budget - total).toLocaleString("en-PK")} to spare`);

    results.push({ bouquet: b, score, reasons, total });
  }

  return results.sort((a, b) => b.score - a.score || b.total - a.total).slice(0, limit);
}

/**
 * Builds a starting point for the custom builder: flowers in the preferred
 * colours, filled up within the budget. Returns null if nothing fits.
 */
export function suggestCustom(
  answers: FinderAnswers,
  flowers: CatalogFlower[],
  wrappings: CatalogWrapping[],
  cardPrice: number,
): { stems: Record<string, number>; wrappingId: string; total: number } | null {
  const wrap = wrappings.filter((w) => w.available).sort((a, b) => a.price - b.price)[0];
  if (!wrap) return null;
  let remaining = answers.budget - wrap.price - ARRANGEMENT_FEE.price - (answers.includeCard ? cardPrice : 0);

  const avail = flowers.filter((f) => f.available);
  const preferred = answers.colors.length
    ? avail.filter((f) => answers.colors.includes(f.color.toLowerCase()))
    : avail;
  const pool = (preferred.length ? preferred : avail).sort((a, b) => a.price - b.price);
  if (!pool.length) return null;

  // Round-robin one stem at a time across the pool so the bouquet is mixed.
  const stems: Record<string, number> = {};
  let total = 0;
  let added = true;
  while (added && total < 15) {
    added = false;
    for (const f of pool) {
      const have = stems[f.id] ?? 0;
      if (have >= f.maxStems || f.price > remaining) continue;
      stems[f.id] = have + 1;
      remaining -= f.price;
      total++;
      added = true;
      if (total >= 15) break;
    }
  }
  if (total < CUSTOM_MIN_STEMS) return null;
  return { stems, wrappingId: wrap.id, total: answers.budget - remaining };
}
