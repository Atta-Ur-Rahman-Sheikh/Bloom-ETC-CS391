"use client";
import { useEffect } from "react";
import { clearDraft } from "@/lib/draft";

/** Empties the saved bouquet once an order has been placed. */
export function ClearDraft() {
  useEffect(() => clearDraft(), []);
  return null;
}
