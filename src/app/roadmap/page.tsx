import type { Metadata } from "next";
import { Suspense } from "react";
import RoadmapHubClient from "./components/RoadmapHubClient";

export const metadata: Metadata = {
  title: "Curriculum & Career Roadmap | Theory of Intelligence",
  description:
    "The unified pedagogical roadmap bridging secondary STEM foundations (Class 9th–12th) and production AI/ML engineering (Python, Math for AI, Deep Learning, Generative LLMs, and MLOps).",
};

export default function RoadmapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#f7f9fb]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" />
        </div>
      }
    >
      <RoadmapHubClient />
    </Suspense>
  );
}
