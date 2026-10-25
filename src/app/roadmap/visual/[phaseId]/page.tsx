import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import VisualArchitectureGraphClient from "../../components/VisualArchitectureGraphClient";
import {
  getMilestoneById,
  getAllMilestoneIds,
  AIML_PHASES,
  isAimlPhase,
} from "../../data/roadmapData";

interface PageProps {
  params: Promise<{ phaseId: string }>;
}

export async function generateStaticParams() {
  const ids = getAllMilestoneIds();
  return ids.map((phaseId) => ({ phaseId }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { phaseId } = await params;
  const milestone = getMilestoneById(phaseId);

  if (!milestone) {
    return {
      title: "Visual Architecture Graph | Theory of Intelligence",
      description: "Interactive visual learning pathway architecture and flowcharts.",
    };
  }

  const title = isAimlPhase(milestone)
    ? `Phase ${milestone.num}: ${milestone.title} | Visual Architecture Graph`
    : `${milestone.levelName} | Visual Architecture Graph`;

  return {
    title,
    description: milestone.description,
  };
}

export default async function VisualRoadmapPage({ params }: PageProps) {
  const { phaseId } = await params;
  const milestone = getMilestoneById(phaseId) || AIML_PHASES[0];

  return <VisualArchitectureGraphClient initialMilestone={milestone} />;
}
