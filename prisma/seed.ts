/**
 * Seeds the pilot catalogue. Prices and costs are the planning assumptions
 * from the business model (average order ~Rs 2,000, flowers ~57% of price) and
 * must be replaced with real supplier quotations before launch.
 *
 * Run: npm run db:seed   (safe to re-run: it resets catalogue, slots and settings,
 * and only deletes orders when SEED_RESET_ORDERS=1)
 */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Seeding writes a lot, so prefer the direct (non-pooled) connection when there is one.
const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL || "" }),
});

const bouquets = [
  {
    slug: "crimson-classic",
    name: "Crimson Classic",
    description: "A dozen red roses wrapped in kraft paper with eucalyptus. The timeless way to say it.",
    price: 2400, cost: 1450,
    colors: "#c81d3a,#a3122b,#d6304c", colorTags: "red",
    occasions: "anniversary,birthday,apology,just-because", style: "romantic", featured: true,
  },
  {
    slug: "blush-whisper",
    name: "Blush Whisper",
    description: "Soft pink roses and carnations with baby's breath. Gentle, sweet and very photogenic.",
    price: 1900, cost: 1100,
    colors: "#f08bb0,#f7c6d6,#ffffff", colorTags: "pink,white",
    occasions: "birthday,anniversary,thank-you,just-because", style: "romantic", featured: true,
  },
  {
    slug: "sunny-side",
    name: "Sunny Side",
    description: "Sunflowers and yellow chrysanthemums. Guaranteed to brighten a hostel room.",
    price: 1600, cost: 900,
    colors: "#f6c445,#f08a3c,#f9dc6b", colorTags: "yellow,orange",
    occasions: "birthday,get-well,congrats,thank-you,just-because", style: "cheerful", featured: true,
  },
  {
    slug: "graduate-glory",
    name: "Graduate Glory",
    description: "White lilies, roses and a touch of gold ribbon for convocation day.",
    price: 2600, cost: 1550,
    colors: "#f7f3ee,#f6c445,#ffffff", colorTags: "white,yellow",
    occasions: "graduation,congrats,event", style: "elegant",
  },
  {
    slug: "pure-grace",
    name: "Pure Grace",
    description: "All-white roses and lilies. Calm, refined, and right for almost any occasion.",
    price: 2200, cost: 1300,
    colors: "#ffffff,#f7f3ee,#eae4da", colorTags: "white",
    occasions: "apology,thank-you,get-well,anniversary", style: "elegant",
  },
  {
    slug: "garden-party",
    name: "Garden Party",
    description: "A cheerful mix of seasonal blooms in pinks, purples and yellows.",
    price: 1800, cost: 1050,
    colors: "#f08bb0,#8e5bb5,#f6c445", colorTags: "pink,purple,yellow",
    occasions: "birthday,congrats,thank-you,just-because", style: "classic",
  },
  {
    slug: "single-stem",
    name: "Single Stem",
    description: "One long-stem rose with a ribbon and a mini card. Small gesture, big meaning.",
    price: 600, cost: 300,
    colors: "#c81d3a", colorTags: "red",
    occasions: "just-because,apology,anniversary", style: "minimal",
  },
  {
    slug: "society-centrepiece",
    name: "Society Centrepiece",
    description: "A large mixed arrangement for event stages, guests of honour and society dinners.",
    price: 3500, cost: 2150,
    colors: "#f7f3ee,#c81d3a,#8e5bb5", colorTags: "white,red,purple",
    occasions: "event,graduation,congrats", style: "classic",
  },
];

const flowers = [
  { name: "Rose", color: "Red", hex: "#c81d3a", price: 150, cost: 90, maxStems: 24 },
  { name: "Rose", color: "Pink", hex: "#f08bb0", price: 150, cost: 90, maxStems: 24 },
  { name: "Rose", color: "White", hex: "#f7f3ee", price: 160, cost: 95, maxStems: 24 },
  { name: "Rose", color: "Yellow", hex: "#f6c445", price: 150, cost: 90, maxStems: 24 },
  { name: "Lily", color: "White", hex: "#ffffff", price: 220, cost: 140, maxStems: 8 },
  { name: "Sunflower", color: "Yellow", hex: "#f2b51d", price: 200, cost: 120, maxStems: 6 },
  { name: "Carnation", color: "Pink", hex: "#f7a6c2", price: 90, cost: 50, maxStems: 15 },
  { name: "Carnation", color: "Red", hex: "#d6304c", price: 90, cost: 50, maxStems: 15 },
  { name: "Chrysanthemum", color: "Orange", hex: "#f08a3c", price: 100, cost: 55, maxStems: 12 },
  { name: "Lisianthus", color: "Purple", hex: "#8e5bb5", price: 130, cost: 80, maxStems: 10 },
  { name: "Baby's breath", color: "White", hex: "#fbfaf7", price: 60, cost: 30, maxStems: 6 },
];

const wrappings = [
  { name: "Kraft paper", hex: "#c9a27a", price: 120, cost: 60 },
  { name: "Blush tissue", hex: "#f4cbd6", price: 180, cost: 90 },
  { name: "Matte black", hex: "#2b2b2b", price: 200, cost: 100 },
  { name: "Gift box", hex: "#9b2c55", price: 450, cost: 250 },
];

const addOns = [
  { name: "Greeting card", description: "Printed card with your message", price: 100, cost: 40 },
  { name: "Chocolates", description: "Small box of assorted chocolates", price: 450, cost: 320 },
  { name: "Mini teddy", description: "Palm-sized plush bear", price: 500, cost: 330 },
  { name: "Balloon", description: "Foil 'Congrats' or 'Happy Birthday' balloon", price: 300, cost: 180 },
];

/** Creates pickup and delivery slots for the next `days` days. */
function makeSlots(days: number) {
  const slots: { start: Date; end: Date; method: string; capacity: number }[] = [];
  // Slot times are Pakistan time (UTC+5), whatever timezone the server runs in.
  const pkToday = new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
  for (let d = 1; d <= days; d++) {
    const day = new Date(`${pkToday}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() + d);
    const ymd = day.toISOString().slice(0, 10);
    const at = (h: number) => new Date(`${ymd}T${String(h).padStart(2, "0")}:00:00+05:00`);
    slots.push({ start: at(13), end: at(15), method: "PICKUP", capacity: 6 });
    slots.push({ start: at(17), end: at(19), method: "PICKUP", capacity: 6 });
    slots.push({ start: at(16), end: at(18), method: "DELIVERY", capacity: 4 });
    slots.push({ start: at(19), end: at(21), method: "DELIVERY", capacity: 4 });
  }
  return slots;
}

async function main() {
  if (process.env.SEED_RESET_ORDERS === "1") {
    await db.orderEvent.deleteMany();
    await db.order.deleteMany();
    await db.supportRequest.deleteMany();
  }
  await db.bouquet.deleteMany();
  await db.flower.deleteMany();
  await db.wrapping.deleteMany();
  await db.addOn.deleteMany();
  // Keep slots that already have orders attached.
  await db.slot.deleteMany({ where: { orders: { none: {} } } });

  await db.bouquet.createMany({ data: bouquets.map((b, i) => ({ ...b, sortOrder: i })) });
  await db.flower.createMany({ data: flowers.map((f, i) => ({ ...f, sortOrder: i })) });
  await db.wrapping.createMany({ data: wrappings.map((w, i) => ({ ...w, sortOrder: i })) });
  await db.addOn.createMany({ data: addOns.map((a, i) => ({ ...a, sortOrder: i })) });
  await db.slot.createMany({ data: makeSlots(14) });
  await db.settings.upsert({ where: { id: "main" }, update: {}, create: { id: "main" } });

  console.log(
    `Seeded ${bouquets.length} bouquets, ${flowers.length} flowers, ${wrappings.length} wrappings, ${addOns.length} add-ons, 14 days of slots.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
