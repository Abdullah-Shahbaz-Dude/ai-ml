import type { Metadata } from "next";
import { Suspense } from "react";
import { buildPageMetadata } from "@/lib/seo";
import RoadmapHubClient from "./components/RoadmapHubClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Curriculum & Career Roadmap (Bedrock to Frontier AI)",
  description:
    "The unified pedagogical roadmap bridging secondary STEM foundations (Class 9th–12th) and production AI/ML engineering (Python, Math for AI, Deep Learning, Generative LLMs, and MLOps).",
  path: "/roadmap",
  keywords: [
    "AI Career Roadmap",
    "Machine Learning Study Plan",
    "STEM to AI Roadmap",
    "Deep Learning Prerequisites",
  ],
});

export default function RoadmapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#f7f9fb] dark:bg-[#000000]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" />
        </div>
      }
    >
      <RoadmapHubClient />
    </Suspense>
  );
}
