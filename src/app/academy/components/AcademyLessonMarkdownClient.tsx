"use client";

import dynamic from "next/dynamic";
import { memo } from "react";
import { slugifyHeading } from "@/lib/slugifyHeading";

const LessonMarkdown = dynamic(
  () => import("../../ai-ml/components/LessonMarkdown"),
  {
    loading: () => (
      <p className="text-sm text-slate-500 animate-pulse">Loading lesson content…</p>
    ),
  },
);

type Props = {
  markdown: string;
  hideSimulations?: boolean;
  collapseSimulationsByDefault?: boolean;
};

const AcademyLessonMarkdownClient = memo(function AcademyLessonMarkdownClient({
  markdown,
  hideSimulations = false,
  collapseSimulationsByDefault = false,
}: Props) {
  return (
    <LessonMarkdown
      markdown={markdown}
      headingId={slugifyHeading}
      hideSimulations={hideSimulations}
      collapseSimulationsByDefault={collapseSimulationsByDefault}
    />
  );
});

export default AcademyLessonMarkdownClient;
