/** Turns catalogue data into the list of flower heads the 3D viewer draws. Pure, so server and client agree. */
export type FlowerType = "rose" | "lily" | "sunflower" | "carnation" | "daisy" | "filler";
export type Head = { hex: string; type: FlowerType };

export function flowerType(name: string): FlowerType {
  const n = name.toLowerCase();
  if (n.includes("sunflower")) return "sunflower";
  if (n.includes("lil")) return "lily";
  if (n.includes("carnation") || n.includes("lisianthus")) return "carnation";
  if (n.includes("chrysanth") || n.includes("daisy") || n.includes("gerbera")) return "daisy";
  if (n.includes("breath") || n.includes("filler")) return "filler";
  return "rose";
}

const KEYWORDS: [RegExp, FlowerType][] = [
  [/rose/i, "rose"],
  [/lil(y|ies)/i, "lily"],
  [/sunflower/i, "sunflower"],
  [/carnation/i, "carnation"],
  [/chrysanth|daisy|bloom/i, "daisy"],
  [/baby'?s breath/i, "filler"],
];

/** Heads for a ready-made bouquet, inferred from its colours and description. */
export function headsForBouquet(b: { name: string; description: string; colors: string; style: string; price: number }): Head[] {
  const colors = b.colors.split(",").map((c) => c.trim()).filter(Boolean);
  const text = `${b.name} ${b.description}`;
  const found = KEYWORDS.filter(([re]) => re.test(text)).map(([, t]) => t);
  const main = found.filter((t) => t !== "filler");
  const types: FlowerType[] = main.length ? main : ["rose", "carnation"];
  const count = b.style === "minimal" ? 1 : Math.max(7, Math.min(16, Math.round(b.price / 220)));
  const heads: Head[] = Array.from({ length: count }, (_, i) => ({
    hex: colors[i % colors.length] ?? "#ff8fb8",
    type: types[i % types.length],
  }));
  if (found.includes("filler") && count > 1)
    for (let i = 0; i < 3; i++) heads.splice(2 + i * 3, 0, { hex: "#fffdf8", type: "filler" });
  return heads;
}

/** Heads for a custom bouquet, interleaved so the colours mix. */
export function headsForStems(
  stems: Record<string, number>,
  flowers: { id: string; name: string; hex: string }[],
): Head[] {
  const groups = flowers
    .filter((f) => (stems[f.id] ?? 0) > 0)
    .map((f) => Array.from({ length: stems[f.id] }, () => ({ hex: f.hex, type: flowerType(f.name) })));
  const out: Head[] = [];
  for (let i = 0; groups.some((g) => g.length > i); i++) for (const g of groups) if (g[i]) out.push(g[i]);
  return out;
}

/** Add-ons the 3D viewer can draw next to the bouquet. */
export type ExtraKind = "card" | "chocolate" | "teddy" | "balloon";

export function extraKind(name: string): ExtraKind | null {
  const n = name.toLowerCase();
  if (/card|note/.test(n)) return "card";
  if (/choc/.test(n)) return "chocolate";
  if (/teddy|bear/.test(n)) return "teddy";
  if (/balloon/.test(n)) return "balloon";
  return null;
}

export function extrasFor(addOnIds: string[], addOns: { id: string; name: string }[]): ExtraKind[] {
  const out: ExtraKind[] = [];
  for (const id of addOnIds) {
    const k = extraKind(addOns.find((a) => a.id === id)?.name ?? "");
    if (k && !out.includes(k)) out.push(k);
  }
  return out;
}
