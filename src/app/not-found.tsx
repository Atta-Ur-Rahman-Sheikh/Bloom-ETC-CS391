import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-32 text-center">
      <p className="font-serif text-6xl text-rose-600">404</p>
      <p className="mt-3 text-lg">This page wilted.</p>
      <p className="text-sm text-muted">The link may be wrong, or the item may no longer exist.</p>
      <Link href="/" className="btn-primary mt-6">Back to Bloom</Link>
    </div>
  );
}
