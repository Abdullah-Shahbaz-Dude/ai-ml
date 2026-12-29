"use client";

import dynamic from "next/dynamic";
import { memo } from "react";
import { slugifyHeading } from "@/lib/slugifyHeading";
import styles from "./AcademicReading.module.css";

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
  variant?: "classic" | "academic";
};

const AcademyLessonMarkdownClient = memo(function AcademyLessonMarkdownClient({
  markdown,
  hideSimulations = false,
  collapseSimulationsByDefault = false,
  variant = "classic",
}: Props) {
  const body = (
    <LessonMarkdown
      markdown={markdown}
      headingId={slugifyHeading}
      hideSimulations={hideSimulations}
      collapseSimulationsByDefault={collapseSimulationsByDefault}
      variant={variant}
    />
  );
  return variant === "academic" ? <div className={styles.reading} data-academic-reading>{body}</div> : body;
});

export default AcademyLessonMarkdownClient;
