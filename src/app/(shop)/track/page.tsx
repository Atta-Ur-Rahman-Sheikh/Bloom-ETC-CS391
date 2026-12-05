import type { Metadata } from "next";
import { FindOrderForm } from "./FindOrderForm";
import { PageHeader } from "@/components/Fun";
import { FlowerDoodle, SparkleDoodle } from "@/components/Doodles";

export const metadata: Metadata = { title: "Track your order" };

export default function TrackPage() {
  return (
    <div className="relative mx-auto max-w-lg px-4 py-16">
      <FlowerDoodle className="absolute -right-4 top-10 h-20 w-20 animate-spin-slow" color="#8fd3ff" />
      <SparkleDoodle className="absolute left-0 top-2 h-10 w-10 animate-float" />
      <PageHeader title="Where's my bouquet?" kicker="🔎 track" color="bg-sky">
        Pop in the order code from your confirmation and the mobile number you ordered with.
      </PageHeader>
      <FindOrderForm />
    </div>
  );
}
