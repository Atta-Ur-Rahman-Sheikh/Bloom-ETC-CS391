import "server-only";
import { io } from "next/cache";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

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
