"use client";

import { memo } from "react";
import LessonMarkdown from "../../ai-ml/components/LessonMarkdown";
import { slugifyHeading } from "@/lib/slugifyHeading";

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
