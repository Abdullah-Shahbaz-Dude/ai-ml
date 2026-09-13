"use client";

import { useSearchParams } from "next/navigation";
import CourseIndexClient from "../components/CourseIndexClient";

import type { LearnTopicMeta } from "@/lib/content/learn";

export default function GenerativeAILLMsClient({
  topics,
}: {
  topics: LearnTopicMeta[];
}) {
  const searchParams = useSearchParams();

  const grouped = topics.reduce<Record<string, LearnTopicMeta[]>>((acc, t) => {
    const cat = t.frontmatter.category ?? "general";
    (acc[cat] ??= []).push(t);
    return acc;
  }, {});

  const categoryOrder = [
    "rag-fundamentals",
    "large-language-models",
    "prompt-engineering",
    "fine-tuning-adaptation",
    "generative-applications",
    "general",
  ];

  const moduleKeys = Array.from(
    new Set([...categoryOrder, ...Object.keys(grouped)]),
  )
    .filter((k) => (grouped[k]?.length ?? 0) > 0)
    .sort((a, b) => {
      const aVals = (grouped[a] ?? [])
        .map((t) => t.frontmatter.categoryOrder)
        .filter((n): n is number => typeof n === "number" && !Number.isNaN(n));
      const bVals = (grouped[b] ?? [])
        .map((t) => t.frontmatter.categoryOrder)
        .filter((n): n is number => typeof n === "number" && !Number.isNaN(n));

      const aExplicit = aVals.length > 0 ? Math.min(...aVals) : undefined;
      const bExplicit = bVals.length > 0 ? Math.min(...bVals) : undefined;
      if (typeof aExplicit === "number" || typeof bExplicit === "number") {
        return (aExplicit ?? 1e9) - (bExplicit ?? 1e9);
      }

      const aIdx = categoryOrder.indexOf(a);
      const bIdx = categoryOrder.indexOf(b);
      if (aIdx !== -1 || bIdx !== -1)
        return (aIdx === -1 ? 1e9 : aIdx) - (bIdx === -1 ? 1e9 : bIdx);

      return a.localeCompare(b);
    });

  const categoryParam =
    searchParams.get("category") ?? moduleKeys[0] ?? "general";

  const titleForCategory = (key: string) => {
    if (key === "rag-fundamentals") return "RAG Fundamentals";
    if (key === "large-language-models") return "Large Language Models";
    if (key === "prompt-engineering") return "Prompt Engineering";
    if (key === "fine-tuning-adaptation") return "Fine-tuning & Adaptation";
    if (key === "generative-applications") return "Generative Applications";
    return key
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  const modules = moduleKeys.map((key, moduleIndex) => {
    const items = grouped[key] ?? [];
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
    return {
      numberLabel: String(moduleIndex + 1).padStart(2, "0"),
      title: titleForCategory(key),
      open: key === categoryParam,
      lessons: sortedItems.map((t, lessonIndex) => ({
        label: `LESSON ${moduleIndex + 1}.${t.frontmatter.order ?? lessonIndex + 1}`,
        title: t.frontmatter.title || t.slug,
        href: `/learn/generative-ai-llms/${key}/${t.slug}`,
      })),
    };
  });

  return (
    <CourseIndexClient
      sidebarKicker="Generative AI"
      sidebarTitle="Module Index"
      progressPct={10}
      sidebarNav={[
        {
          label: "Syllabus",
          icon: "menu_book",
          href: "/learn/generative-ai-llms",
          active: true,
        },
        {
          label: "Lectures",
          icon: "video_library",
          href: "/learn/generative-ai-llms",
        },
        { label: "Labs", icon: "terminal", href: "/learn/generative-ai-llms" },
        { label: "Quizzes", icon: "quiz", href: "/learn/generative-ai-llms" },
        {
          label: "Resources",
          icon: "folder_open",
          href: "/learn/generative-ai-llms",
        },
      ]}
      courseMetaKickerLeft="Modern Track"
      courseMetaKickerRight="RAG • LLMs • Prompting"
      courseTitle="Generative AI & LLMs"
      courseDescription="Learn Large Language Models, prompt engineering, RAG fundamentals, and how to build knowledge-grounded GenAI systems."
      modules={modules}
      sidebarFullHeight
      fullBleed
      sidebarBackHref="/learn"
    />
  );
}
