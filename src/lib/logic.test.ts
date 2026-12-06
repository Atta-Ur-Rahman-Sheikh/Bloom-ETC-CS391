import { describe, expect, it } from "vitest";
import { priceOrder, type Catalog } from "./pricing";
import { suggestBouquets, suggestCustom, type FinderAnswers, type FinderBouquet } from "./finder";
import { contribution, monthMetrics } from "./metrics";
import { ARRANGEMENT_FEE } from "./constants";

const catalog: Catalog = {
  bouquets: [
    { id: "b1", slug: "red", name: "Red Dozen", price: 2400, cost: 1450, available: true },
    { id: "b2", slug: "off", name: "Sold Out", price: 1000, cost: 500, available: false },
  ],
  flowers: [
    { id: "f1", name: "Rose", color: "Red", hex: "#f00", price: 150, cost: 90, maxStems: 24, available: true },
    { id: "f2", name: "Lily", color: "White", hex: "#fff", price: 220, cost: 140, maxStems: 8, available: true },
    { id: "f3", name: "Tulip", color: "Pink", hex: "#f8c", price: 300, cost: 200, maxStems: 5, available: false },
  ],
  wrappings: [{ id: "w1", name: "Kraft", hex: "#c9a27a", price: 120, cost: 60, available: true }],
  addOns: [{ id: "a1", name: "Greeting card", price: 100, cost: 40, available: true }],
};

describe("priceOrder", () => {
  it("prices a ready-made bouquet with add-ons and delivery", () => {
    const r = priceOrder({ kind: "READY", bouquetId: "b1", addOnIds: ["a1", "a1"] }, catalog, { method: "DELIVERY", deliveryFee: 150 });
    expect(r.errors).toEqual([]);
    expect(r.subtotal).toBe(2500); // duplicate add-on counted once
    expect(r.total).toBe(2650);
    expect(r.estimatedCost).toBe(1490);
  });

  it("does not charge delivery for pickup", () => {
    const r = priceOrder({ kind: "READY", bouquetId: "b1", addOnIds: [] }, catalog, { method: "PICKUP", deliveryFee: 150 });
    expect(r.deliveryFee).toBe(0);
    expect(r.total).toBe(2400);
  });

  it("prices a custom bouquet per stem plus wrapping and arrangement", () => {
    const r = priceOrder({ kind: "CUSTOM", stems: { f1: 6, f2: 2 }, wrappingId: "w1", addOnIds: [] }, catalog, { method: "PICKUP", deliveryFee: 150 });
    expect(r.errors).toEqual([]);
    expect(r.subtotal).toBe(6 * 150 + 2 * 220 + 120 + ARRANGEMENT_FEE.price);
    expect(r.estimatedCost).toBe(6 * 90 + 2 * 140 + 60 + ARRANGEMENT_FEE.cost);
  });

  it("rejects unavailable items, too few stems and over-limit stems", () => {
    expect(priceOrder({ kind: "READY", bouquetId: "b2", addOnIds: [] }, catalog, { method: "PICKUP", deliveryFee: 0 }).errors).toHaveLength(1);
    expect(priceOrder({ kind: "CUSTOM", stems: { f1: 2 }, wrappingId: "w1", addOnIds: [] }, catalog, { method: "PICKUP", deliveryFee: 0 }).errors[0]).toMatch(/at least/);
    expect(priceOrder({ kind: "CUSTOM", stems: { f2: 9 }, wrappingId: "w1", addOnIds: [] }, catalog, { method: "PICKUP", deliveryFee: 0 }).errors[0]).toMatch(/At most 8/);
    expect(priceOrder({ kind: "CUSTOM", stems: { f3: 4 }, wrappingId: "w1", addOnIds: [] }, catalog, { method: "PICKUP", deliveryFee: 0 }).errors[0]).toMatch(/unavailable/);
  });

  it("ignores zero and negative stem counts", () => {
    const r = priceOrder({ kind: "CUSTOM", stems: { f1: 3, f2: 0, f3: -2 }, wrappingId: "w1", addOnIds: [] }, catalog, { method: "PICKUP", deliveryFee: 0 });
    expect(r.errors).toEqual([]);
    expect(r.lines.filter((l) => l.label.includes("Rose"))).toHaveLength(1);
  });
});

describe("gift finder", () => {
  const bouquets: FinderBouquet[] = [
    { id: "1", slug: "a", name: "Romantic Red", price: 2400, available: true, occasions: ["anniversary"], colorTags: ["red"], style: "romantic" },
    { id: "2", slug: "b", name: "Sunny", price: 1600, available: true, occasions: ["birthday"], colorTags: ["yellow"], style: "cheerful" },
    { id: "3", slug: "c", name: "Out", price: 1500, available: false, occasions: ["anniversary"], colorTags: ["red"], style: "romantic" },
    { id: "4", slug: "d", name: "Pricey", price: 5000, available: true, occasions: ["anniversary"], colorTags: ["red"], style: "romantic" },
  ];
  const base: FinderAnswers = { occasion: "anniversary", recipient: "partner", budget: 2600, colors: ["red"], style: "romantic", includeCard: true };

  it("ranks matches first and never suggests unavailable or over-budget bouquets", () => {
    const r = suggestBouquets(base, bouquets, 100);
    expect(r.map((s) => s.bouquet.id)).toEqual(["1", "2"]);
    expect(r[0].total).toBe(2500);
  });

  it("counts the card against the budget", () => {
    expect(suggestBouquets({ ...base, budget: 2450 }, bouquets, 100).map((s) => s.bouquet.id)).toEqual(["2"]);
  });

  it("builds a custom suggestion that stays within budget", () => {
    const c = suggestCustom({ ...base, budget: 1500, colors: ["red", "white"] }, catalog.flowers, catalog.wrappings, 100);
    expect(c).not.toBeNull();
    const r = priceOrder({ kind: "CUSTOM", stems: c!.stems, wrappingId: c!.wrappingId, addOnIds: ["a1"] }, catalog, { method: "PICKUP", deliveryFee: 0 });
    expect(r.errors).toEqual([]);
    expect(r.subtotal).toBeLessThanOrEqual(1500);
  });

  it("returns null when the budget can't cover a minimal bouquet", () => {
    expect(suggestCustom({ ...base, budget: 400 }, catalog.flowers, catalog.wrappings, 100)).toBeNull();
  });
});

describe("unit economics", () => {
  it("matches the business model's illustrative order", () => {
    // Rs 2,000 order, Rs 1,330 product cost (flowers 1,150 + packaging/card 180), 2% allowance = 40.
    expect(contribution({ subtotal: 2000, total: 2000, estimatedCost: 1330 })).toBe(630);
  });

  it("computes break-even from completed orders only", () => {
    const o = (status: string, paymentStatus = "PAID") => ({ status, paymentStatus, subtotal: 2000, total: 2000, estimatedCost: 1480 });
    const m = monthMetrics([o("COMPLETED"), o("COMPLETED"), o("REQUESTED", "UNPAID"), o("CANCELLED")], 8000);
    expect(m.placed).toBe(3);
    expect(m.cancelled).toBe(1);
    expect(m.completed).toBe(2);
    expect(m.avgContribution).toBe(480); // the business model's Rs 480 per order
    expect(m.breakEvenOrders).toBe(17); // 8000 / 480 ≈ 16.7 → 17
  });
});
