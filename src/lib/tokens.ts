import "server-only";
import { createHmac, randomInt } from "node:crypto";

/** Private tracking-link token for an order, so the link works without a login. */
export function trackToken(code: string) {
  const s = process.env.SESSION_SECRET ?? "";
  return createHmac("sha256", `track:${s}`).update(code).digest("base64url").slice(0, 16);
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L

export function newOrderCode() {
  let s = "";
  for (let i = 0; i < 5; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `BLM-${s}`;
}

/** Normalises Pakistani phone numbers so "+92 300 1234567" and "03001234567" match. */
export function normalizePhone(p: string) {
  const d = p.replace(/\D/g, "");
  if (d.startsWith("92")) return "0" + d.slice(2);
  return d;
}
