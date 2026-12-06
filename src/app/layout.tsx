import type { Metadata, Viewport } from "next";
import { Fredoka, Lilita_One } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"] });
const lilita = Lilita_One({ variable: "--font-lilita", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: "Bloom: flowers for GIKI", template: "%s · Bloom" },
  description:
    "Choose or build a bouquet, see the price as you go, and pick it up on campus or have it delivered to your hostel.",
};

export const viewport: Viewport = { themeColor: "#ff8fb8" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fredoka.variable} ${lilita.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
