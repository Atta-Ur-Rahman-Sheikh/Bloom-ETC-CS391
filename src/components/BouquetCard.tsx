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

const TINTS = ["bg-bubble", "bg-mint", "bg-sun", "bg-lilac", "bg-sky", "bg-tomato"];

export function BouquetVisual({ b, className = "" }: { b: Pick<CardBouquet, "slug" | "name" | "colors" | "imageUrl">; className?: string }) {
  if (b.imageUrl)
    // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs from any host
    return <img src={b.imageUrl} alt={b.name} className={`h-full w-full object-cover ${className}`} />;
  const colors = b.colors.split(",");
  return <BouquetArt colors={Array.from({ length: 11 }, (_, i) => colors[i % colors.length])} seed={b.slug} className={className} />;
}

export function BouquetCard({ b, index = 0 }: { b: CardBouquet; index?: number }) {
  const tint = TINTS[index % TINTS.length];
  const tilt = index % 2 ? "rotate-1" : "-rotate-1";
  return (
    <Link href={`/bouquets/${b.slug}`} className={`card group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-2 hover:rotate-0 hover:shadow-pop-lg ${tilt}`}>
      <div className={`relative aspect-square border-b-[3px] border-ink ${tint} p-5`}>
        <div
          className="absolute inset-0 opacity-25"
          style={{ backgroundImage: "radial-gradient(#1d1626 1.5px, transparent 1.5px)", backgroundSize: "16px 16px" }}
        />
        <BouquetVisual b={b} className="relative mx-auto h-full transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
        <span className="sticker absolute -right-1 top-3 rotate-6 bg-paper text-base transition group-hover:rotate-12">{formatPKR(b.price)}</span>
        {!b.available && <span className="sticker absolute bottom-3 left-3 -rotate-3 bg-ink text-paper">Sold out 😢</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-2xl tracking-wide">{b.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{b.description}</p>
        <span className="mt-auto pt-3 text-sm font-bold text-rose-700 transition group-hover:translate-x-1">Peek inside →</span>
      </div>
    </Link>
  );
}
