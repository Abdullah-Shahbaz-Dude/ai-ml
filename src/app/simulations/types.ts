import type { LessonSimAttrs } from "@/app/ai-ml/components/lessonSimTypes";

export type SimulationSource = {
  label: string;
  href?: string;
  grade: string;
  chapter: string;
  chapterTitle: string;
  placement: "lesson" | "worked example" | "exercise solution" | "question part" | "supporting explanation";
};

export type SimulationEntry = {
  id: string;
  title: string;
  attrs: LessonSimAttrs;
  type: string;
  sources: SimulationSource[];
  placements: number;
};
