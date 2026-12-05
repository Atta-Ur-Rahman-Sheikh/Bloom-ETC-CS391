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
      <div className="card self-start bg-sage-50 p-8 text-center">
        <p className="font-serif text-2xl text-sage-700">Thanks, we&apos;ve got your message.</p>
        <p className="mt-2 text-sm text-sage-700">We usually reply within a few hours during the day.</p>
      </div>
    );

  return (
    <form action={action} className="card space-y-4 self-start p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">Your name</label>
          <input id="name" name="name" className="input" defaultValue={v.name} />
          {fe.name && <p className="mt-1 text-xs text-rose-600">{fe.name}</p>}
        </div>
        <div>
          <label htmlFor="contact" className="label">Phone or email</label>
          <input id="contact" name="contact" className="input" defaultValue={v.contact} />
          {fe.contact && <p className="mt-1 text-xs text-rose-600">{fe.contact}</p>}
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
        {fe.message && <p className="mt-1 text-xs text-rose-600">{fe.message}</p>}
      </div>
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
