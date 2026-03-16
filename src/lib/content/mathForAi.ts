import {
  getLearnSectionTopics,
  type LearnTopicFrontmatter,
  type LearnTopicMeta,
} from "./learn";

export type MathForAiFrontmatter = LearnTopicFrontmatter;
export type MathForAiTopicMeta = LearnTopicMeta;

export function getAllMathForAiTopics(): MathForAiTopicMeta[] {
  return getLearnSectionTopics("math-for-ai");
}

