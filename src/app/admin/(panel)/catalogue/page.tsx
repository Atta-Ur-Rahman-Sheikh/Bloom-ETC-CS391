import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getCatalog } from "@/lib/db";
import { formatPKR } from "@/lib/pricing";
import { deleteItem, saveItem } from "@/app/admin/actions";

type Kind = "flower" | "wrapping" | "addOn";
type Row = { id: string; name: string; price: number; cost: number; available: boolean; color?: string; hex?: string; maxStems?: number; description?: string };

const margin = (p: number, c: number) => (p ? `${Math.round(((p - c) / p) * 100)}%` : "–");

function ItemRow({ kind, item }: { kind: Kind; item?: Row }) {
  const formId = `${kind}-${item?.id ?? "new"}`;
  return (
    <tr className={item ? "" : "bg-cream/60"}>
      <td className="p-2">
        <form id={formId} action={saveItem}>
          <input type="hidden" name="kind" value={kind} />
          {item && <input type="hidden" name="id" value={item.id} />}
        </form>
        <input form={formId} name="name" defaultValue={item?.name} placeholder={item ? "" : "New item name"} className="input py-1.5" required />
      </td>
      {kind === "flower" && (
        <>
          <td className="p-2"><input form={formId} name="color" defaultValue={item?.color} placeholder="Red" className="input w-24 py-1.5" required /></td>
          <td className="p-2"><input form={formId} name="maxStems" type="number" min={1} defaultValue={item?.maxStems ?? 12} className="input w-20 py-1.5" /></td>
        </>
      )}
      {kind !== "addOn" && (
        <td className="p-2"><input form={formId} name="hex" type="color" defaultValue={item?.hex ?? "#f08bb0"} className="h-9 w-12 cursor-pointer rounded border border-line" /></td>
      )}
      {kind === "addOn" && (
        <td className="p-2"><input form={formId} name="description" defaultValue={item?.description} className="input py-1.5" /></td>
      )}
      <td className="p-2"><input form={formId} name="price" type="number" min={0} defaultValue={item?.price} className="input w-24 py-1.5" required /></td>
      <td className="p-2"><input form={formId} name="cost" type="number" min={0} defaultValue={item?.cost} className="input w-24 py-1.5" required /></td>
      <td className="p-2 text-xs text-muted">{item ? margin(item.price, item.cost) : ""}</td>
      <td className="p-2 text-center"><input form={formId} name="available" type="checkbox" defaultChecked={item?.available ?? true} className="h-4 w-4 accent-rose-600" /></td>
      <td className="whitespace-nowrap p-2 text-right">
        <button form={formId} className="btn-secondary px-3 py-1.5 text-xs">{item ? "Save" : "Add"}</button>
        {item && (
          <form action={deleteItem} className="inline">
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="id" value={item.id} />
            <button className="ml-1 px-2 py-1.5 text-xs text-muted hover:text-rose-600" title="Delete">✕</button>
          </form>
        )}
      </td>
    </tr>
  );
}

function ItemTable({ title, kind, items, hint }: { title: string; kind: Kind; items: Row[]; hint: string }) {
  return (
    <section className="card overflow-x-auto p-5">
      <h2 className="font-serif text-xl">{title}</h2>
      <p className="text-xs text-muted">{hint}</p>
      <table className="mt-3 w-full text-sm">
        <thead className="text-left text-xs uppercase tracking-wider text-muted">
          <tr>
            <th className="p-2">Name</th>
            {kind === "flower" && <><th className="p-2">Colour</th><th className="p-2">Max</th></>}
            {kind !== "addOn" && <th className="p-2">Swatch</th>}
            {kind === "addOn" && <th className="p-2">Description</th>}
            <th className="p-2">Price</th>
            <th className="p-2">Cost</th>
            <th className="p-2">Margin</th>
            <th className="p-2 text-center">On</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((i) => <ItemRow key={JSON.stringify(i)} kind={kind} item={i} />)}
          <ItemRow kind={kind} />
        </tbody>
      </table>
    </section>
  );
}

async function CataloguePageContent() {
  await requireAdmin();
  const c = await getCatalog();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="h-display text-3xl">Catalogue</h1>
        <p className="text-sm text-muted">
          Prices are what customers pay; costs are supplier estimates used for contribution reports (never shown to customers).
          Untick &ldquo;On&rdquo; to hide something immediately when the florist runs out.
        </p>
      </div>

      <section className="card overflow-x-auto p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl">Ready-made bouquets</h2>
          <Link href="/admin/catalogue/bouquets/new" className="btn-primary py-2">+ New bouquet</Link>
        </div>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted">
            <tr><th className="p-2">Name</th><th className="p-2">Price</th><th className="p-2">Cost</th><th className="p-2">Margin</th><th className="p-2">Status</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {c.bouquets.map((b) => (
              <tr key={b.id}>
                <td className="p-2">
                  <span className="mr-2 inline-flex gap-0.5 align-middle">
                    {b.colors.split(",").map((h, i) => <span key={i} className="h-3 w-3 rounded-full border border-line" style={{ background: h }} />)}
                  </span>
                  {b.name}
                </td>
                <td className="p-2 tabular-nums">{formatPKR(b.price)}</td>
                <td className="p-2 tabular-nums text-muted">{formatPKR(b.cost)}</td>
                <td className="p-2 text-xs text-muted">{margin(b.price, b.cost)}</td>
                <td className="p-2 text-xs">
                  {b.available ? <span className="text-sage-600">Available</span> : <span className="text-rose-600">Hidden</span>}
                  {b.featured && <span className="ml-2 text-muted">★ featured</span>}
                </td>
                <td className="p-2 text-right"><Link href={`/admin/catalogue/bouquets/${b.id}`} className="text-rose-600 hover:underline">Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <ItemTable title="Builder flowers" kind="flower" items={c.flowers} hint="Prices are per stem. Max = most stems of this flower in one bouquet." />
      <ItemTable title="Wrapping" kind="wrapping" items={c.wrappings} hint="Shown in the custom builder." />
      <ItemTable title="Add-ons" kind="addOn" items={c.addOns} hint="Offered with every order. An add-on with “card” in its name is used by the gift finder." />
    </div>
  );
}

export default function CataloguePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CataloguePageContent />
    </Suspense>
  );
}
