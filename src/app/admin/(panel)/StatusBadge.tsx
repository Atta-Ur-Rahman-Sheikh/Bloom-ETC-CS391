import { statusLabel } from "@/lib/constants";

const COLORS: Record<string, string> = {
  REQUESTED: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PREPARING: "bg-purple-100 text-purple-800",
  READY: "bg-rose-100 text-rose-700",
  COMPLETED: "bg-sage-50 text-sage-700",
  CANCELLED: "bg-ink/10 text-ink/70",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${COLORS[status] ?? "bg-line"}`}>{statusLabel(status)}</span>;
}
