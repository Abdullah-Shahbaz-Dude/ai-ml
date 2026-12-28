import type { ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { academyMarkdownNeedsClientRuntime } from "@/lib/content/academyMarkdownRuntime";
import AcademyLessonMarkdownClient from "./AcademyLessonMarkdownClient";

const remarkPlugins: ComponentProps<typeof ReactMarkdown>["remarkPlugins"] = [
  remarkGfm,
  remarkMath,
];
const rehypePlugins: ComponentProps<typeof ReactMarkdown>["rehypePlugins"] = [
  [rehypeKatex, { strict: false }],
];

type Props = {
  markdown: string;
  hideSimulations?: boolean;
  collapseSimulationsByDefault?: boolean;
};

/** Server component: static markdown/HTML at build time unless sim directives are present. */
export default function AcademyLessonMarkdown({
  markdown,
  hideSimulations,
  collapseSimulationsByDefault,
}: Props) {
  const body = (markdown || "").trim();
  if (!body) return null;

  if (academyMarkdownNeedsClientRuntime(body)) {
    return (
      <AcademyLessonMarkdownClient
        markdown={body}
        hideSimulations={hideSimulations}
        collapseSimulationsByDefault={collapseSimulationsByDefault}
      />
    );
  }

  return (
    <div className="fp-lesson-markdown prose prose-slate max-w-none dark:prose-invert">
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins}>
        {body}
      </ReactMarkdown>
    </div>
  );
}