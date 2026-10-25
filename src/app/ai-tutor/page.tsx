import { Suspense } from "react";
import type { Metadata } from "next";
import AiTutorWorkstationClient from "./AiTutorWorkstationClient";

export const metadata: Metadata = {
  title: "TOI Workstation | Theory of Intelligence",
  description:
    "Interactive first-principles AI companion and STEM tutor for Theory of Intelligence. Mathematical derivations, code analysis, and exam prep powered by Google Gemini.",
};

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
