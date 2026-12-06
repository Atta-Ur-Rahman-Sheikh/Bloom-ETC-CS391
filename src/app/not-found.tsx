import Link from "next/link";
import { FlowerDoodle, SparkleDoodle } from "@/components/Doodles";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-28 text-center">
      <div className="relative">
        <FlowerDoodle className="h-36 w-36 rotate-[200deg] animate-wiggle grayscale-[40%]" />
        <SparkleDoodle className="absolute -right-6 -top-2 h-10 w-10 animate-float" />
      </div>
      <p className="h-display mt-6 text-8xl">404</p>
      <p className="mt-2 font-display text-2xl">This page doesn&apos;t exist</p>
      <p className="mt-1 text-muted">The link may be wrong, or the item may no longer exist.</p>
      <Link href="/" className="btn-primary mt-8 px-7 py-3 text-lg">Back to Bloom</Link>
    </div>
  );
}
