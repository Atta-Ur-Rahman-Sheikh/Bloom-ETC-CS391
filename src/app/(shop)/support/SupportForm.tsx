"use client";
import { useActionState } from "react";
import { submitSupport, type FormState } from "@/app/actions";
import { SUPPORT_TOPICS } from "@/lib/constants";

export function SupportForm({ orderCode }: { orderCode: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitSupport, null);
  const fe = state?.fieldErrors ?? {};
  const v = state?.values ?? {};

  if (state?.ok)
    return (
      <div className="card self-start animate-pop-in bg-mint p-8 text-center shadow-pop-lg">
        <p className="text-5xl">💌</p>
        <p className="mt-3 font-display text-3xl">Got it, thank you!</p>
        <p className="mt-2">We usually reply within a few hours during the day.</p>
      </div>
    );

  return (
    <form action={action} className="card space-y-4 self-start p-6 shadow-pop-lg">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">Your name</label>
          <input id="name" name="name" className="input" defaultValue={v.name} />
          {fe.name && <p className="mt-1.5 w-fit rounded-full border-2 border-ink bg-tomato px-2.5 py-0.5 text-xs font-bold">{fe.name}</p>}
        </div>
        <div>
          <label htmlFor="contact" className="label">Phone or email</label>
          <input id="contact" name="contact" className="input" defaultValue={v.contact} />
          {fe.contact && <p className="mt-1.5 w-fit rounded-full border-2 border-ink bg-tomato px-2.5 py-0.5 text-xs font-bold">{fe.contact}</p>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="orderCode" className="label">Order code (if any)</label>
          <input id="orderCode" name="orderCode" className="input uppercase" defaultValue={v.orderCode ?? orderCode} placeholder="BLM-XXXXX" />
        </div>
        <div>
          <label htmlFor="topic" className="label">Topic</label>
          <select id="topic" name="topic" className="input" defaultValue={v.topic ?? (orderCode ? "ORDER" : "OTHER")}>
            {SUPPORT_TOPICS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="message" className="label">Message</label>
        <textarea id="message" name="message" rows={5} className="input" defaultValue={v.message} placeholder="Include a payment transaction ID here if you've paid by transfer." />
        {fe.message && <p className="mt-1.5 w-fit rounded-full border-2 border-ink bg-tomato px-2.5 py-0.5 text-xs font-bold">{fe.message}</p>}
      </div>
      <button className="btn-primary w-full py-3 text-lg" disabled={pending}>{pending ? "Sending…" : "Send message ✉️"}</button>
    </form>
  );
}
