"use client";

import LessonMarkdown from "../../ai-ml/components/LessonMarkdown";
import { slugifyHeading } from "@/lib/slugifyHeading";

type Props = {
  markdown: string;
};

export default function AcademyLessonMarkdownClient({ markdown }: Props) {
  const headingId = (text: string) => slugifyHeading(text);

  return <LessonMarkdown markdown={markdown} headingId={headingId} />;
}
