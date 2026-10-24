import type { Metadata } from "next";
import { Suspense } from "react";
import { LabExplorer } from "./LabExplorer";

export const metadata: Metadata = {
  title: "AI & STEM Interactive Laboratory | Theory of Intelligence",
  description:
    "33+ interactive visual workstations bridging high school mathematics, physics, and computing directly to frontier neural networks, transformers, and LLMs.",
};

export default function AiLabPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#f7f9fb]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" />
        </div>
      }
    >
      <LabExplorer />
    </Suspense>
  );
}
