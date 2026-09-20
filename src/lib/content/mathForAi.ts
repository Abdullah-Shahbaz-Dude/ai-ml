import {
  getAiMlSectionTopics,
  type AiMlTopicFrontmatter,
  type LearnTopicMeta,
} from "./ai-ml";

export type MathForAiFrontmatter = AiMlTopicFrontmatter;
export type MathForAiTopicMeta = LearnTopicMeta;

export function getAllMathForAiTopics(): MathForAiTopicMeta[] {
  return getAiMlSectionTopics("math-for-ai");
}

