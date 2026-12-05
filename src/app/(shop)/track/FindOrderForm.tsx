"use client";
import { useActionState } from "react";
import { findOrder, type FormState } from "@/app/actions";

export function FindOrderForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(findOrder, null);
  return (
    <form action={action} className="card mt-6 space-y-4 p-5">
      <div>
        <label htmlFor="code" className="label">Order code</label>
        <input id="code" name="code" className="input uppercase" placeholder="BLM-XXXXX" defaultValue={state?.values?.code} required />
      </div>
      <div>
        <label htmlFor="phone" className="label">Mobile number</label>
        <input id="phone" name="phone" className="input" inputMode="tel" placeholder="0300 1234567" defaultValue={state?.values?.phone} required />
      </div>
      {state?.error && <p className="text-sm text-rose-600" role="alert">{state.error}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Looking…" : "Find my order"}</button>
    </form>
  );
}
