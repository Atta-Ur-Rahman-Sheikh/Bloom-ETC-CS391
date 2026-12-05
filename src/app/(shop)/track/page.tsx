import type { Metadata } from "next";
import { FindOrderForm } from "./FindOrderForm";

export const metadata: Metadata = { title: "Track your order" };

export default function TrackPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="h-display text-4xl">Track your order</h1>
      <p className="mt-2 text-muted">Enter the order code from your confirmation and the mobile number you ordered with.</p>
      <FindOrderForm />
    </div>
  );
}
