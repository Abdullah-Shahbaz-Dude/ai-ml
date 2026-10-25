import React from "react";
import type { Metadata } from "next";
import VisualArchitectureGraphClient from "../components/VisualArchitectureGraphClient";
import {
  getMilestoneById,
  AIML_PHASES,
} from "../data/roadmapData";

export const metadata: Metadata = {
  title: "Visual Architecture Graph | Theory of Intelligence",
  description: "Interactive visual learning pathway architecture and flowcharts.",
};

interface PageProps {
  searchParams?: Promise<{ phase?: string }>;
}

export default async function VisualRoadmapIndexPage({ searchParams }: PageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const phaseId = resolvedSearchParams?.phase || "phase-python";
  const milestone = getMilestoneById(phaseId) || AIML_PHASES[0];

  return <VisualArchitectureGraphClient initialMilestone={milestone} />;
}
