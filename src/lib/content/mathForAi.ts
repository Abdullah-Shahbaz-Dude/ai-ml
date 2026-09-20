import {
  getLearnSectionTopics,
  type LearnTopicFrontmatter,
  type LearnTopicMeta,
} from "./ai-ml";

export type MathForAiFrontmatter = LearnTopicFrontmatter;
export type MathForAiTopicMeta = LearnTopicMeta;

export function getAllMathForAiTopics(): MathForAiTopicMeta[] {
  return getLearnSectionTopics("math-for-ai");
}

