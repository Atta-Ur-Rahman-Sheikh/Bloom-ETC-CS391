"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";
import type { FormState } from "@/app/actions";

// ---------- helpers ----------
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const int = (f: FormData, k: string) => {
  const n = Math.round(Number(f.get(k)));
  if (!Number.isFinite(n) || n < 0) throw new Error(`${k} must be a non-negative number`);
  return n;
};
const bool = (f: FormData, k: string) => f.get(k) === "on";
const done = () => revalidatePath("/", "layout");

// ---------- auth ----------
export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!checkPassword(str(formData, "password"))) return { error: "Wrong password." };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

// ---------- orders ----------
export async function updateOrder(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const order = await db.order.findUniqueOrThrow({ where: { id } });

  const status = str(formData, "status");
  const paymentStatus = str(formData, "paymentStatus");
  if (!ORDER_STATUSES.some((s) => s.key === status)) throw new Error("Invalid status");
  if (!(PAYMENT_STATUSES as readonly string[]).includes(paymentStatus)) throw new Error("Invalid payment status");

  const total = int(formData, "total");
  const eventNote = str(formData, "eventNote") || null;
  const events: { status: string; note: string | null }[] = [];
  if (status !== order.status) events.push({ status, note: eventNote });
  else if (eventNote) events.push({ status, note: eventNote });
  if (paymentStatus !== order.paymentStatus)
    events.push({ status, note: `Payment marked ${paymentStatus.toLowerCase()}` });
  if (total !== order.total)
    events.push({ status, note: `Final price updated to Rs ${total.toLocaleString("en-PK")}` });

  await db.order.update({
    where: { id },
    data: {
      status,
      paymentStatus,
      total,
      paymentRef: str(formData, "paymentRef") || null,
      adminNote: str(formData, "adminNote") || null,
      customerNote: str(formData, "customerNote") || null,
      events: { create: events },
    },
  });
  done();
}

// ---------- catalogue ----------
export async function saveBouquet(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const name = str(formData, "name");
  if (!name) throw new Error("Name is required");
  const slug =
    str(formData, "slug") ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const data = {
    name,
    slug,
    description: str(formData, "description"),
    price: int(formData, "price"),
    cost: int(formData, "cost"),
    colors: str(formData, "colors") || "#f08bb0",
    colorTags: str(formData, "colorTags"),
    occasions: formData.getAll("occasions").map(String).join(","),
    style: str(formData, "style") || "classic",
    imageUrl: str(formData, "imageUrl") || null,
    available: bool(formData, "available"),
    featured: bool(formData, "featured"),
    sortOrder: int(formData, "sortOrder"),
  };
  if (id) await db.bouquet.update({ where: { id }, data });
  else await db.bouquet.create({ data });
  done();
  redirect("/admin/catalogue");
}

export async function deleteBouquet(formData: FormData) {
  await requireAdmin();
  await db.bouquet.delete({ where: { id: str(formData, "id") } });
  done();
  redirect("/admin/catalogue");
}

type ItemKind = "flower" | "wrapping" | "addOn";

export async function saveItem(formData: FormData) {
  await requireAdmin();
  const kind = str(formData, "kind") as ItemKind;
  const id = str(formData, "id");
  const base = {
    name: str(formData, "name"),
    price: int(formData, "price"),
    cost: int(formData, "cost"),
    available: bool(formData, "available"),
  };
  if (!base.name) throw new Error("Name is required");

  if (kind === "flower") {
    const data = { ...base, color: str(formData, "color"), hex: str(formData, "hex") || "#f08bb0", maxStems: int(formData, "maxStems") || 12 };
    if (id) await db.flower.update({ where: { id }, data });
    else await db.flower.create({ data });
  } else if (kind === "wrapping") {
    const data = { ...base, hex: str(formData, "hex") || "#c9a27a" };
    if (id) await db.wrapping.update({ where: { id }, data });
    else await db.wrapping.create({ data });
  } else if (kind === "addOn") {
    const data = { ...base, description: str(formData, "description") };
    if (id) await db.addOn.update({ where: { id }, data });
    else await db.addOn.create({ data });
  } else throw new Error("Unknown item kind");
  done();
}

export async function deleteItem(formData: FormData) {
  await requireAdmin();
  const kind = str(formData, "kind") as ItemKind;
  const id = str(formData, "id");
  if (kind === "flower") await db.flower.delete({ where: { id } });
  else if (kind === "wrapping") await db.wrapping.delete({ where: { id } });
  else if (kind === "addOn") await db.addOn.delete({ where: { id } });
  done();
}

// ---------- slots ----------
export async function generateSlots(formData: FormData) {
  await requireAdmin();
  const from = str(formData, "from"); // YYYY-MM-DD
  const days = Math.min(31, Math.max(1, int(formData, "days")));
  const method = str(formData, "method");
  const startTime = str(formData, "start"); // HH:MM
  const endTime = str(formData, "end");
  const capacity = Math.max(1, int(formData, "capacity"));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime))
    throw new Error("Invalid date or time");
  if (method !== "PICKUP" && method !== "DELIVERY") throw new Error("Invalid method");

  const data = [];
  for (let d = 0; d < days; d++) {
    const day = new Date(`${from}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() + d);
    const ymd = day.toISOString().slice(0, 10);
    const start = new Date(`${ymd}T${startTime}:00+05:00`);
    const end = new Date(`${ymd}T${endTime}:00+05:00`);
    if (end <= start) throw new Error("End time must be after start time");
    data.push({ start, end, method, capacity });
  }
  await db.slot.createMany({ data });
  done();
}

export async function updateSlot(formData: FormData) {
  await requireAdmin();
  await db.slot.update({
    where: { id: str(formData, "id") },
    data: { capacity: Math.max(0, int(formData, "capacity")), active: bool(formData, "active") },
  });
  done();
}

export async function deleteSlot(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const used = await db.order.count({ where: { slotId: id } });
  if (used) await db.slot.update({ where: { id }, data: { active: false } });
  else await db.slot.delete({ where: { id } });
  done();
}

// ---------- support ----------
export async function toggleSupport(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const r = await db.supportRequest.findUniqueOrThrow({ where: { id } });
  await db.supportRequest.update({ where: { id }, data: { resolved: !r.resolved } });
  done();
}

// ---------- settings ----------
export async function saveSettings(formData: FormData) {
  await requireAdmin();
  const data = {
    orderingOpen: bool(formData, "orderingOpen"),
    pickupEnabled: bool(formData, "pickupEnabled"),
    deliveryEnabled: bool(formData, "deliveryEnabled"),
    deliveryFee: int(formData, "deliveryFee"),
    minLeadHours: int(formData, "minLeadHours"),
    monthlyFixedCost: int(formData, "monthlyFixedCost"),
    pickupPoint: str(formData, "pickupPoint"),
    deliveryArea: str(formData, "deliveryArea"),
    jazzcashNumber: str(formData, "jazzcashNumber"),
    easypaisaNumber: str(formData, "easypaisaNumber"),
    accountTitle: str(formData, "accountTitle"),
    supportPhone: str(formData, "supportPhone"),
    supportEmail: str(formData, "supportEmail"),
    announcement: str(formData, "announcement"),
  };
  await db.settings.upsert({ where: { id: "main" }, update: data, create: { id: "main", ...data } });
  done();
}
