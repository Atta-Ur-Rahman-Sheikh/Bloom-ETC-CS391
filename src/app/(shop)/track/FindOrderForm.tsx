"use client";
import { useActionState } from "react";
import { findOrder, type FormState } from "@/app/actions";

export function FindOrderForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(findOrder, null);
  return (
    <form action={action} className="card mt-8 -rotate-1 space-y-4 p-6 shadow-pop-lg">
      <div>
        <label htmlFor="code" className="label">Order code</label>
        <input id="code" name="code" className="input font-display uppercase tracking-widest" placeholder="BLM-XXXXX" defaultValue={state?.values?.code} required />
      </div>
      <div>
        <label htmlFor="phone" className="label">Mobile number</label>
        <input id="phone" name="phone" className="input" inputMode="tel" placeholder="0300 1234567" defaultValue={state?.values?.phone} required />
      </div>
      {state?.error && (
        <p className="animate-pop-in rounded-2xl border-[3px] border-ink bg-tomato p-3 text-sm font-bold" role="alert">🙈 {state.error}</p>
      )}
      <button className="btn-primary w-full py-3 text-lg" disabled={pending}>{pending ? "Looking…" : "Find my order 🔎"}</button>
    </form>
  );
}
