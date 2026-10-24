"use client";

import { useMemo } from "react";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import type { LearnVideosFile } from "@/lib/content/learnVideos";
import type { CourseExtrasFile } from "@/lib/content/courseExtrasTypes";
import TrackEditorialClient, {
  type TrackCategory,
} from "../components/TrackEditorialClient";

type Props = {
  topics: LearnTopicMeta[];
  view?: AcademyIndexView;
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
};

const CATEGORY_META: Record<string, { label: string; description: string }> = {
  "rag-fundamentals": {
    label: "RAG Fundamentals",
    description:
      "Dense vector embeddings, chunking strategies, hybrid retrieval, and re-ranking pipelines.",
  },
  "large-language-models": {
    label: "Large Language Models",
    description:
      "Byte-Pair Encoding tokenization, transformer decoder blocks, and sampling temperature mechanics.",
  },
  "prompt-engineering": {
    label: "Prompt Engineering & Reasoning",
    description:
      "Chain-of-thought, ReAct agent patterns, structured schema extraction, and systemic evaluation.",
  },
  "fine-tuning-adaptation": {
    label: "Fine-Tuning & Parameter Efficiency",
    description:
      "Instruction tuning, LoRA, QLoRA, DPO alignment, and parameter-efficient domain adaptation.",
  },
  "generative-applications": {
    label: "Production GenAI Systems",
    description:
      "Agentic workflows, tool use, memory architectures, caching, and guardrails.",
  },
};

const DEFAULT_CATEGORIES = [
  "rag-fundamentals",
  "large-language-models",
  "prompt-engineering",
  "fine-tuning-adaptation",
  "generative-applications",
];

export default function GenerativeAILLMsClient({
  topics,
  view = "theory",
  videos = null,
  extras = null,
}: Props) {
  const categories: TrackCategory[] = useMemo(() => {
    const grouped = topics.reduce<Record<string, LearnTopicMeta[]>>((acc, t) => {
      const cat = t.frontmatter.category ?? "rag-fundamentals";
      (acc[cat] ??= []).push(t);
      return acc;
    }, {});

    const orderedKeys = Array.from(
      new Set([...DEFAULT_CATEGORIES, ...Object.keys(grouped)]),
    ).filter((k) => (grouped[k]?.length ?? 0) > 0 || DEFAULT_CATEGORIES.includes(k));

    return orderedKeys.map((key, i) => {
      const items = grouped[key] ?? [];
      const meta = CATEGORY_META[key] || {
        label: key
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" "),
        description: `Explore essential units in ${key}.`,
      };

      const sortedItems = [...items].sort((a, b) => {
        const aOrder = a.frontmatter.order;
        const bOrder = b.frontmatter.order;
        if (typeof aOrder === "number" || typeof bOrder === "number") {
          return (aOrder ?? 1e9) - (bOrder ?? 1e9);
        }
        const aTitle = a.frontmatter.title || a.slug;
        const bTitle = b.frontmatter.title || b.slug;
        return aTitle.localeCompare(bTitle);
      });

      // If empty, provide curated starter chapters
      const lessons =
        sortedItems.length > 0
          ? sortedItems.map((t, j) => ({
              label: `LESSON ${i + 1}.${t.frontmatter.order ?? j + 1}`,
              title: t.frontmatter.title || t.slug,
              description: t.frontmatter.description,
              href: `/ai-ml/generative-ai-llms/${key}/${t.slug}`,
            }))
          : [
              {
                label: `LESSON ${i + 1}.1`,
                title: `${meta.label} Architecture Foundations`,
                description: meta.description,
                href: `/ai-ml/generative-ai-llms/${key}/overview`,
              },
            ];

      return {
        slug: key,
        label: meta.label,
        description: meta.description,
        lessons,
      };
    });
  }, [topics]);

  return (
    <TrackEditorialClient
      trackNum="07"
      trackBadge="TRACK 07 • FRONTIER AI"
      headlineLine1="HARNESS"
      headlineLine2Main="FRONTIER"
      headlineLine2Italic="intelligence."
      headlineLine3="FROM FIRST PRINCIPLES."
      subtitle="Implement modern LLM systems: tokenization mechanics, dense vector embeddings, semantic chunking, Retrieval-Augmented Generation (RAG), and agentic tool invocation."
      metrics={{
        stat1Value: 25,
        stat1Label: "Frontier Units",
        stat2Value: "5 Stacks",
        stat2Label: "RAG • LLMs • Prompts • LoRA • Agents",
        stat3Value: "100%",
        stat3Label: "Vector & RAG Sandboxes",
        stat4Label: "Completed Frontier Units",
      }}
      baseHref="/ai-ml/generative-ai-llms"
      categories={categories}
      view={view}
      videos={videos}
      extras={extras}
      workstationCallout={{
        badge: "Vector Search & RAG Sandbox",
        title: "Test Cosine Similarity & Dense Embedding Spaces.",
        description:
          "Chunk documents, project text into high-dimensional embedding spaces, inspect top-k cosine similarity distances, and observe context retrieval synthesis live.",
        primaryActionLabel: "Start RAG Foundations",
        primaryActionHref: "/ai-ml/generative-ai-llms/rag-fundamentals/01-what-is-rag",
        secondaryActionLabel: "Explore All AI Labs",
        secondaryActionHref: "/ai-lab",
      }}
    />
  );
}
