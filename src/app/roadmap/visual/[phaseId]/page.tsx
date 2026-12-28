import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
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
    return buildPageMetadata({
      title: "Visual Architecture Graph",
      description: "Interactive visual learning pathway architecture and flowcharts.",
      path: `/roadmap/visual/${phaseId}`,
      noIndex: true,
    });
  }

  const title = isAimlPhase(milestone)
    ? `Phase ${milestone.num}: ${milestone.title} – Visual Roadmap`
    : `${milestone.levelName} – Visual Roadmap`;

  return buildPageMetadata({
    title,
    description: milestone.description,
    path: `/roadmap/visual/${milestone.id}`,
    keywords: [
      isAimlPhase(milestone) ? milestone.title : milestone.levelName,
      "Visual Roadmap",
      "AI Learning Path",
    ],
  });
}

export default async function VisualRoadmapPage({ params }: PageProps) {
  const { phaseId } = await params;
  const milestone = getMilestoneById(phaseId) || AIML_PHASES[0];

  return <VisualArchitectureGraphClient initialMilestone={milestone} />;
}
