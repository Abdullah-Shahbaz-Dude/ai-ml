"use client";

import LessonMarkdown from "../../ai-ml/components/LessonMarkdown";
import { slugifyHeading } from "@/lib/slugifyHeading";

type Props = {
  markdown: string;
  hideSimulations?: boolean;
  collapseSimulationsByDefault?: boolean;
};

export default function AcademyLessonMarkdownClient({
  markdown,
  hideSimulations = false,
  collapseSimulationsByDefault = false,
}: Props) {
  const headingId = (text: string) => slugifyHeading(text);

  return (
    <LessonMarkdown
      markdown={markdown}
      headingId={headingId}
      hideSimulations={hideSimulations}
      collapseSimulationsByDefault={collapseSimulationsByDefault}
    />
  );
}
