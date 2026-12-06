"use client";
import type { OrderSelection } from "./pricing";

/** The bouquet being ordered is kept in the browser between pages (no account needed). */
const KEY = "bloom-draft-v1";

export function saveDraft(sel: OrderSelection) {
  localStorage.setItem(KEY, JSON.stringify(sel));
}

export function loadDraft(): OrderSelection | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as OrderSelection) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  localStorage.removeItem(KEY);
}
