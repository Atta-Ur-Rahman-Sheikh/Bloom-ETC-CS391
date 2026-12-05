import Link from "next/link";
import { BouquetArt } from "./BouquetArt";
import { formatPKR } from "@/lib/pricing";

export type CardBouquet = {
  slug: string;
  name: string;
  description: string;
  price: number;
  colors: string;
  imageUrl: string | null;
  available: boolean;
};

export function BouquetVisual({ b, className = "" }: { b: Pick<CardBouquet, "slug" | "name" | "colors" | "imageUrl">; className?: string }) {
  if (b.imageUrl)
    // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs from any host
    return <img src={b.imageUrl} alt={b.name} className={`h-full w-full object-cover ${className}`} />;
  const colors = b.colors.split(",");
  return <BouquetArt colors={Array.from({ length: 11 }, (_, i) => colors[i % colors.length])} seed={b.slug} className={className} />;
}

export function BouquetCard({ b }: { b: CardBouquet }) {
  return (
    <Link href={`/bouquets/${b.slug}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-square bg-gradient-to-b from-rose-50 to-cream p-6">
        <BouquetVisual b={b} className="mx-auto h-full transition group-hover:scale-[1.03]" />
        {!b.available && <span className="badge absolute left-3 top-3 bg-ink/80 text-white">Unavailable</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-lg">{b.name}</h3>
          <span className="whitespace-nowrap font-semibold text-rose-600">{formatPKR(b.price)}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{b.description}</p>
      </div>
    </Link>
  );
}
