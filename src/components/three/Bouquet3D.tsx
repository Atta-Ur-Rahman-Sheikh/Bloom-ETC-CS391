"use client";
import dynamic from "next/dynamic";
import type { BouquetSceneProps } from "./BouquetScene";
import { FlowerDoodle } from "../Doodles";

// three.js touches the browser on import, so the scene is loaded client-side only.
const Scene = dynamic(() => import("./BouquetScene"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center">
      <FlowerDoodle className="h-16 w-16 animate-spin-slow" />
    </div>
  ),
});

export function Bouquet3D({ hint = true, className = "", ...props }: BouquetSceneProps & { hint?: boolean; className?: string }) {
  return (
    <div className={`relative h-full w-full cursor-grab active:cursor-grabbing ${className}`}>
      <Scene {...props} />
      {hint && (
        <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border-2 border-ink bg-paper px-3 py-1 text-xs font-bold shadow-pop-sm">
          ↻ drag to spin
        </span>
      )}
    </div>
  );
}
