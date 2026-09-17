"use client";

import { useSearchParams } from "next/navigation";
import CourseIndexClient, {
  type CourseIndexModule,
} from "../components/CourseIndexClient";
import CourseSyllabusView from "../components/CourseSyllabusView";
import CourseExtrasView from "../components/CourseExtrasView";
import type {
  CourseExtraKind,
  CourseExtrasFile,
} from "@/lib/content/courseExtrasTypes";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/learn";
import { syllabusTrackFromModules } from "@/lib/content/syllabusFromModules";

export default function GenerativeAILLMsClient({
  topics,
  view = "theory",
  extras = null,
}: {
  topics: LearnTopicMeta[];
  view?: AcademyIndexView;
  extras?: CourseExtrasFile | null;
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

  const theoryModules: CourseIndexModule[] = moduleKeys.map(
    (key, moduleIndex) => {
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
    },
  );

  const showSyllabus = view === "syllabus";
  const showExtras = isCourseExtraKind(view);
  const extrasKind: CourseExtraKind | null = showExtras
    ? (view as CourseExtraKind)
    : null;
  const extrasCopy: Record<
    CourseExtraKind,
    { title: string; description: string }
  > = {
    labs: {
      title: "Labs",
      description:
        "Hands-on practicals that reinforce the course material. Open a lab when it’s ready.",
    },
    quizzes: {
      title: "Quizzes",
      description:
        "Short checks to lock in what you’ve learned. New quizzes appear here as they’re published.",
    },
    resources: {
      title: "Resources",
      description:
        "Cheatsheets, links, and extra files that support this course.",
    },
  };
  const baseHref = "/learn/generative-ai-llms";
  const syllabusCopy = {
    title: "Syllabus",
    description:
      "Course roadmap through Generative AI & LLMs. Click a lesson to open it.",
  };

  return (
    <CourseIndexClient
      sidebarKicker="Generative AI"
      sidebarTitle="Module Index"
      progressPct={10}
      sidebarNav={[
        {
          label: "Syllabus",
          icon: "list_alt",
          href: `${baseHref}?view=syllabus`,
          active: view === "syllabus",
        },
        {
          label: "Theory",
          icon: "menu_book",
          href: baseHref,
          active: view === "theory",
        },
        {
          label: "Lectures",
          icon: "video_library",
          href: baseHref,
        },
        {
          label: "Labs",
          icon: "terminal",
          href: `${baseHref}?view=labs`,
          active: view === "labs",
        },
        {
          label: "Quizzes",
          icon: "quiz",
          href: `${baseHref}?view=quizzes`,
          active: view === "quizzes",
        },
        {
          label: "Resources",
          icon: "folder_open",
          href: `${baseHref}?view=resources`,
          active: view === "resources",
        },
      ]}
      courseMetaKickerLeft={
        showSyllabus || showExtras ? "" : "Modern Track"
      }
      courseMetaKickerRight={
        showSyllabus || showExtras ? "" : "RAG • LLMs • Prompting"
      }
      courseTitle={
        showSyllabus || showExtras ? "" : "Generative AI & LLMs"
      }
      courseDescription={
        showSyllabus || showExtras
          ? ""
          : "Learn Large Language Models, prompt engineering, RAG fundamentals, and how to build knowledge-grounded GenAI systems."
      }
      modules={showSyllabus || showExtras ? [] : theoryModules}
      sidebarFullHeight
      fullBleed
      sidebarBackHref="/learn"
      mainMaxWidthClassName={
        showSyllabus || showExtras ? "max-w-4xl" : undefined
      }
      mainOverride={
        showExtras && extrasKind ? (
          <CourseExtrasView
            kind={extrasKind}
            title={extrasCopy[extrasKind].title}
            description={extrasCopy[extrasKind].description}
            items={extras?.items ?? []}
            courseLabel="Generative AI"
          />
        ) : showSyllabus ? (
          <CourseSyllabusView
            title={syllabusCopy.title}
            description={syllabusCopy.description}
            tracks={[
              syllabusTrackFromModules(theoryModules, {
                title: syllabusCopy.title,
                description: syllabusCopy.description,
                phaseTitle: "Generative AI & LLMs",
              }),
            ]}
            activeTrackId="main"
          />
        ) : undefined
      }
    />
  );
}
