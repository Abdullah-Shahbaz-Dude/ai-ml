import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import VisualArchitectureGraphClient from "../components/VisualArchitectureGraphClient";
import {
  getMilestoneById,
  AIML_PHASES,
} from "../data/roadmapData";

export const metadata: Metadata = buildPageMetadata({
  title: "Visual Architecture Graph",
  description:
    "Interactive visual learning pathway architecture and flowcharts from STEM foundations through frontier AI.",
  path: "/roadmap/visual",
  keywords: ["Visual AI Roadmap", "Learning Flowchart", "AI Architecture"],
});

interface PageProps {
  searchParams?: Promise<{ phase?: string }>;
}

export default async function VisualRoadmapIndexPage({ searchParams }: PageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const phaseId = resolvedSearchParams?.phase || "phase-python";
  const milestone = getMilestoneById(phaseId) || AIML_PHASES[0];

  return <VisualArchitectureGraphClient initialMilestone={milestone} />;
}
