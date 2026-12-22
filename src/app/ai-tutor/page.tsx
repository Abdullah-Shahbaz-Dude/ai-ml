import { Suspense } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import AiTutorWorkstationClient from "./AiTutorWorkstationClient";

export const metadata: Metadata = buildPageMetadata({
  title: "TOI AI Tutor & Interactive Workstation",
  description:
    "Interactive first-principles AI companion and STEM tutor for Theory of Intelligence. Photo Doubt Solver with Punjab Board and Federal Board marking, mathematical derivations, and exam prep powered by Google Gemini.",
  path: "/ai-tutor",
  keywords: [
    "TOI Tutor",
    "AI STEM Companion",
    "Physics Problem Solver",
    "Calculus Step by Step",
    "AI Code Assistant",
    "Photo Doubt Solver",
    "Punjab Board BISE",
    "FBISE Federal Board",
  ],
});

export default function AiTutorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f7f9fb]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" />
        </div>
      }
    >
      <AiTutorWorkstationClient />
    </Suspense>
  );
}
