import "server-only";
import { io } from "next/cache";
import { cache } from "react";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

/**
 * One Prisma client per request. Cloudflare Workers can't share a database connection between requests,
 * so the client is created lazily and memoised with React's per-request cache.
 */
const getClient = cache(
  () => new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL ?? "", maxUses: 1 }) }),
);

/** Use like a normal PrismaClient: `db.order.findMany(...)`. Each access resolves to this request's client. */
export const db = new Proxy({} as PrismaClient, {
  get(_, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export async function getSettings() {
  return (
    (await db.settings.findUnique({ where: { id: "main" } })) ??
    (await db.settings.create({ data: { id: "main" } }))
  );
}

export async function getCatalog() {
  const [bouquets, flowers, wrappings, addOns] = await Promise.all([
    db.bouquet.findMany({ orderBy: [{ sortOrder: "asc" }, { price: "asc" }] }),
    db.flower.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    db.wrapping.findMany({ orderBy: [{ sortOrder: "asc" }, { price: "asc" }] }),
    db.addOn.findMany({ orderBy: [{ sortOrder: "asc" }, { price: "asc" }] }),
  ]);
  return { bouquets, flowers, wrappings, addOns };
}

/** Catalogue safe to send to the browser: supplier costs are zeroed out. */
export async function getPublicCatalog() {
  const c = await getCatalog();
  const strip = <T extends { cost: number }>(xs: T[]) => xs.map((x) => ({ ...x, cost: 0 }));
  return {
    bouquets: strip(c.bouquets),
    flowers: strip(c.flowers),
    wrappings: strip(c.wrappings),
    addOns: strip(c.addOns),
  };
}

export const split = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

/** Active slots that are far enough ahead to book, with how many orders each already has. */
export async function getBookableSlots(minLeadHours: number) {
  await io();
  const earliest = new Date(Date.now() + minLeadHours * 3600_000);
  return db.slot.findMany({
    where: { active: true, start: { gte: earliest } },
    orderBy: { start: "asc" },
    include: { _count: { select: { orders: { where: { status: { not: "CANCELLED" } } } } } },
    take: 80,
  });
}
