"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db, getCatalog, getSettings } from "@/lib/db";
import { priceOrder, type OrderSelection } from "@/lib/pricing";
import { CARD_MESSAGE_MAX } from "@/lib/constants";
import { newOrderCode, normalizePhone, trackToken } from "@/lib/tokens";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: boolean;
  /** What the user typed, echoed back so the form can be refilled after an error. */
  values?: Record<string, string>;
} | null;

function echo(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [k, v] of formData) if (typeof v === "string" && k !== "selection") values[k] = v;
  return values;
}

const selectionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("READY"), bouquetId: z.string().min(1), addOnIds: z.array(z.string()).max(10) }),
  z.object({
    kind: z.literal("CUSTOM"),
    stems: z.record(z.string(), z.number().int().min(0).max(100)),
    wrappingId: z.string().min(1),
    addOnIds: z.array(z.string()).max(10),
  }),
]);

const opt = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

const orderSchema = z
  .object({
    customerName: z.string().trim().min(2, "Please enter your name").max(80),
    phone: z
      .string()
      .trim()
      .transform(normalizePhone)
      .refine((p) => /^03\d{9}$/.test(p), "Enter a valid mobile number, e.g. 0300 1234567"),
    email: z
      .string()
      .trim()
      .max(120)
      .refine((v) => !v || /^\S+@\S+\.\S+$/.test(v), "Enter a valid email or leave it blank")
      .transform((v) => v || null),
    recipientName: opt(80),
    cardMessage: opt(CARD_MESSAGE_MAX),
    location: opt(160),
    notes: opt(400),
    method: z.enum(["PICKUP", "DELIVERY"]),
    slotId: z.string().min(1, "Please choose a time slot"),
    paymentMethod: z.enum(["CASH", "JAZZCASH", "EASYPAISA"]),
    paymentRef: opt(60),
    substitutionAllowed: z.boolean(),
    agree: z.literal(true, { error: "Please accept the order policy" }),
  })
  .superRefine((v, ctx) => {
    if (v.method === "DELIVERY" && !v.location)
      ctx.addIssue({ code: "custom", path: ["location"], message: "Tell us where to deliver (hostel and room)" });
  });

export async function placeOrder(prev: FormState, formData: FormData): Promise<FormState> {
  const res = await placeOrderInner(prev, formData);
  return res && { ...res, values: echo(formData) };
}

async function placeOrderInner(_prev: FormState, formData: FormData): Promise<FormState> {
  let selection: OrderSelection;
  try {
    selection = selectionSchema.parse(JSON.parse(String(formData.get("selection") ?? "")));
  } catch {
    return { error: "Your bouquet selection is missing. Please choose a bouquet again." };
  }

  const parsed = orderSchema.safeParse({
    customerName: formData.get("customerName") ?? "",
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    recipientName: formData.get("recipientName") ?? "",
    cardMessage: formData.get("cardMessage") ?? "",
    location: formData.get("location") ?? "",
    notes: formData.get("notes") ?? "",
    method: formData.get("method"),
    slotId: formData.get("slotId") ?? "",
    paymentMethod: formData.get("paymentMethod"),
    paymentRef: formData.get("paymentRef") ?? "",
    substitutionAllowed: formData.get("substitutionAllowed") === "on",
    agree: formData.get("agree") === "on",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      fieldErrors[k] ??= issue.message;
    }
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }
  const input = parsed.data;

  const settings = await getSettings();
  if (!settings.orderingOpen) return { error: "Ordering is paused right now. Please check back soon." };
  if (input.method === "PICKUP" && !settings.pickupEnabled) return { error: "Pickup is not available right now." };
  if (input.method === "DELIVERY" && !settings.deliveryEnabled) return { error: "Delivery is not available right now." };

  // Re-price on the server from the live catalogue; never trust client totals.
  const catalog = await getCatalog();
  const price = priceOrder(selection, catalog, { method: input.method, deliveryFee: settings.deliveryFee });
  if (price.errors.length) return { error: price.errors.join(" ") };

  const slot = await db.slot.findUnique({
    where: { id: input.slotId },
    include: { _count: { select: { orders: { where: { status: { not: "CANCELLED" } } } } } },
  });
  const earliest = Date.now() + settings.minLeadHours * 3600_000;
  if (!slot || !slot.active || slot.method !== input.method || slot.start.getTime() < earliest)
    return { error: "That time slot is no longer available. Please pick another.", fieldErrors: { slotId: "Pick another slot" } };
  if (slot._count.orders >= slot.capacity)
    return { error: "That time slot just filled up. Please pick another.", fieldErrors: { slotId: "Slot is full" } };

  let code = newOrderCode();
  for (let i = 0; i < 5 && (await db.order.findUnique({ where: { code } })); i++) code = newOrderCode();

  await db.order.create({
    data: {
      code,
      kind: selection.kind,
      itemsJson: JSON.stringify({ selection, lines: price.lines }),
      summary: price.summary,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      recipientName: input.recipientName,
      cardMessage: input.cardMessage,
      location: input.method === "DELIVERY" ? input.location : null,
      notes: input.notes,
      substitutionAllowed: input.substitutionAllowed,
      method: input.method,
      slotId: slot.id,
      subtotal: price.subtotal,
      deliveryFee: price.deliveryFee,
      total: price.total,
      estimatedCost: price.estimatedCost,
      paymentMethod: input.paymentMethod,
      paymentRef: input.paymentMethod === "CASH" ? null : input.paymentRef,
      events: { create: { status: "REQUESTED", note: "Order placed online" } },
    },
  });

  redirect(`/track/${code}?k=${trackToken(code)}&new=1`);
}

export async function findOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const code = String(formData.get("code") ?? "")
    .trim()
    .toUpperCase()
    .replace(/^(BLM)?-?/, "BLM-");
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const order = await db.order.findUnique({ where: { code }, select: { code: true, phone: true } });
  if (!order || order.phone !== phone) return { error: "We couldn't find an order with that code and phone number." };
  redirect(`/track/${order.code}?k=${trackToken(order.code)}`);
}

const supportSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  contact: z.string().trim().min(5, "Enter a phone number or email").max(120),
  orderCode: z
    .string()
    .trim()
    .max(20)
    .transform((v) => v.toUpperCase() || null),
  topic: z.enum(["ORDER", "CANCEL", "DAMAGED", "OTHER"]),
  message: z.string().trim().min(5, "Tell us a little more").max(1500),
});

export async function submitSupport(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = echo(formData);
  const parsed = supportSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { error: "Please fix the highlighted fields.", fieldErrors, values };
  }
  await db.supportRequest.create({ data: parsed.data });
  return { ok: true };
}
