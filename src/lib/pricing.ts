/**
 * Deterministic pricing. The same function runs in the browser (live,
 * itemized price) and on the server (authoritative price when an order is
 * placed), so the customer never sees a number the server won't honour.
 */
import { ARRANGEMENT_FEE, CUSTOM_MAX_STEMS, CUSTOM_MIN_STEMS } from "./constants";

export type CatalogBouquet = {
  id: string;
  slug: string;
  name: string;
  price: number;
  cost: number;
  available: boolean;
};
export type CatalogFlower = {
  id: string;
  name: string;
  color: string;
  hex: string;
  price: number;
  cost: number;
  maxStems: number;
  available: boolean;
};
export type CatalogWrapping = { id: string; name: string; hex: string; price: number; cost: number; available: boolean };
export type CatalogAddOn = { id: string; name: string; price: number; cost: number; available: boolean };

export type Catalog = {
  bouquets: CatalogBouquet[];
  flowers: CatalogFlower[];
  wrappings: CatalogWrapping[];
  addOns: CatalogAddOn[];
};

export type Method = "PICKUP" | "DELIVERY";

export type OrderSelection =
  | { kind: "READY"; bouquetId: string; addOnIds: string[] }
  | { kind: "CUSTOM"; stems: Record<string, number>; wrappingId: string; addOnIds: string[] };

export type PriceLine = { label: string; qty: number; unit: number; amount: number };

export type PriceResult = {
  lines: PriceLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  estimatedCost: number;
  errors: string[];
  summary: string;
};

export function priceOrder(
  sel: OrderSelection,
  catalog: Catalog,
  opts: { method: Method; deliveryFee: number },
): PriceResult {
  const lines: PriceLine[] = [];
  const errors: string[] = [];
  let cost = 0;
  let summary = "";

  if (sel.kind === "READY") {
    const b = catalog.bouquets.find((x) => x.id === sel.bouquetId);
    if (!b) errors.push("That bouquet no longer exists.");
    else {
      if (!b.available) errors.push(`${b.name} is currently unavailable.`);
      lines.push({ label: b.name, qty: 1, unit: b.price, amount: b.price });
      cost += b.cost;
      summary = b.name;
    }
  } else {
    const w = catalog.wrappings.find((x) => x.id === sel.wrappingId);
    if (!w) errors.push("Please choose a wrapping.");
    else if (!w.available) errors.push(`${w.name} wrapping is currently unavailable.`);

    let totalStems = 0;
    const parts: string[] = [];
    for (const [flowerId, rawQty] of Object.entries(sel.stems)) {
      const qty = Math.floor(Number(rawQty));
      if (!qty || qty <= 0) continue;
      const f = catalog.flowers.find((x) => x.id === flowerId);
      if (!f) {
        errors.push("One of the selected flowers no longer exists.");
        continue;
      }
      if (!f.available) errors.push(`${f.color} ${f.name} is currently unavailable.`);
      if (qty > f.maxStems) errors.push(`At most ${f.maxStems} stems of ${f.color} ${f.name}.`);
      totalStems += qty;
      lines.push({ label: `${f.color} ${f.name}`, qty, unit: f.price, amount: f.price * qty });
      cost += f.cost * qty;
      parts.push(`${qty}× ${f.color} ${f.name}`);
    }
    if (totalStems < CUSTOM_MIN_STEMS) errors.push(`Choose at least ${CUSTOM_MIN_STEMS} stems.`);
    if (totalStems > CUSTOM_MAX_STEMS) errors.push(`A bouquet can have at most ${CUSTOM_MAX_STEMS} stems.`);

    if (w) {
      lines.push({ label: `${w.name} wrapping`, qty: 1, unit: w.price, amount: w.price });
      cost += w.cost;
    }
    lines.push({ label: "Arrangement & handling", qty: 1, unit: ARRANGEMENT_FEE.price, amount: ARRANGEMENT_FEE.price });
    cost += ARRANGEMENT_FEE.cost;
    summary = `Custom bouquet: ${parts.join(", ")}${w ? ` (${w.name})` : ""}`;
  }

  const seen = new Set<string>();
  for (const id of sel.addOnIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const a = catalog.addOns.find((x) => x.id === id);
    if (!a) {
      errors.push("One of the selected add-ons no longer exists.");
      continue;
    }
    if (!a.available) errors.push(`${a.name} is currently unavailable.`);
    lines.push({ label: a.name, qty: 1, unit: a.price, amount: a.price });
    cost += a.cost;
  }
  if (seen.size) summary += ` + ${seen.size} add-on${seen.size > 1 ? "s" : ""}`;

  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const deliveryFee = opts.method === "DELIVERY" ? opts.deliveryFee : 0;
  return { lines, subtotal, deliveryFee, total: subtotal + deliveryFee, estimatedCost: cost, errors, summary };
}

export function formatPKR(n: number) {
  return `Rs ${Math.round(n).toLocaleString("en-PK")}`;
}
