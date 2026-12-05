import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="w-full max-w-sm">
        <p className="text-center font-serif text-3xl text-rose-600">Bloom admin</p>
        <LoginForm />
      </div>
    </div>
  );
}
