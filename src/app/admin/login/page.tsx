import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";
import { FlowerDoodle } from "@/components/Doodles";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="w-full max-w-sm">
        <FlowerDoodle className="mx-auto h-20 w-20 animate-spin-slow" />
        <p className="h-display mt-3 text-center text-4xl">bloom admin</p>
        <LoginForm />
      </div>
    </div>
  );
}
