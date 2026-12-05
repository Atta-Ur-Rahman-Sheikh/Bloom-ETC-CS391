import { Suspense } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db, split } from "@/lib/db";
import { COLOR_FAMILIES, OCCASIONS, STYLES } from "@/lib/constants";
import { deleteBouquet, saveBouquet } from "@/app/admin/actions";
import { BouquetVisual } from "@/components/BouquetCard";

async function EditBouquetContent({ params }: PageProps<"/admin/catalogue/bouquets/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const b = id === "new" ? null : await db.bouquet.findUnique({ where: { id } });
  if (id !== "new" && !b) notFound();
  const occ = b ? split(b.occasions) : [];

  return (
    <div className="max-w-3xl">
      <Link href="/admin/catalogue" className="text-sm text-muted hover:text-rose-600">← Catalogue</Link>
      <h1 className="h-display mt-2 text-3xl">{b ? `Edit ${b.name}` : "New bouquet"}</h1>

      <form action={saveBouquet} className="card mt-6 space-y-5 p-6">
        {b && <input type="hidden" name="id" value={b.id} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Name</label>
            <input id="name" name="name" defaultValue={b?.name} className="input" required />
          </div>
          <div>
            <label className="label" htmlFor="slug">URL slug</label>
            <input id="slug" name="slug" defaultValue={b?.slug} className="input" placeholder="auto from name" pattern="[a-z0-9-]*" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={3} defaultValue={b?.description} className="input" required />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="price">Customer price (Rs)</label>
            <input id="price" name="price" type="number" min={0} defaultValue={b?.price} className="input" required />
          </div>
          <div>
            <label className="label" htmlFor="cost">Supplier cost (Rs)</label>
            <input id="cost" name="cost" type="number" min={0} defaultValue={b?.cost} className="input" required />
          </div>
          <div>
            <label className="label" htmlFor="sortOrder">Sort order</label>
            <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={b?.sortOrder ?? 0} className="input" />
          </div>
        </div>
        <div>
          <p className="label">Occasions</p>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((o) => (
              <label key={o.key} className="chip has-[:checked]:border-rose-600 has-[:checked]:bg-rose-50">
                <input type="checkbox" name="occasions" value={o.key} defaultChecked={occ.includes(o.key)} className="accent-rose-600" /> {o.label}
              </label>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="style">Style</label>
            <select id="style" name="style" defaultValue={b?.style ?? "classic"} className="input">
              {STYLES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="colorTags">Colour families (for the gift finder)</label>
            <input id="colorTags" name="colorTags" defaultValue={b?.colorTags} className="input" placeholder={COLOR_FAMILIES.map((c) => c.key).slice(0, 3).join(",")} />
            <p className="mt-1 text-xs text-muted">Comma-separated: {COLOR_FAMILIES.map((c) => c.key).join(", ")}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="colors">Illustration colours (hex)</label>
              <input id="colors" name="colors" defaultValue={b?.colors} className="input font-mono" placeholder="#c81d3a,#f7f3ee" />
            </div>
            <div>
              <label className="label" htmlFor="imageUrl">Photo URL (optional, replaces the illustration)</label>
              <input id="imageUrl" name="imageUrl" type="url" defaultValue={b?.imageUrl ?? ""} className="input" placeholder="https://…" />
            </div>
          </div>
          {b && (
            <div className="aspect-square rounded-xl bg-rose-50 p-2">
              <BouquetVisual b={b} className="h-full w-full" />
            </div>
          )}
        </div>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="available" defaultChecked={b?.available ?? true} className="accent-rose-600" /> Available</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={b?.featured ?? false} className="accent-rose-600" /> Featured on home page</label>
        </div>
        <button className="btn-primary">Save bouquet</button>
      </form>

      {b && (
        <form action={deleteBouquet} className="mt-4">
          <input type="hidden" name="id" value={b.id} />
          <button className="text-sm text-muted hover:text-rose-600">Delete this bouquet</button>
          <span className="ml-2 text-xs text-muted">(Past orders keep their own copy of the details.)</span>
        </form>
      )}
    </div>
  );
}

export default function EditBouquet(props: PageProps<"/admin/catalogue/bouquets/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditBouquetContent {...props} />
    </Suspense>
  );
}
