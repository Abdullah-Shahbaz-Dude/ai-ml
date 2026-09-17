"use client";

import CourseIndexClient, {
  type CourseIndexModule,
} from "../components/CourseIndexClient";
import type { AcademyTopicMeta } from "@/lib/content/academy";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/learn";
import type { LearnVideosFile } from "@/lib/content/learnVideos";
import AcademyLecturesView from "@/app/academy/components/AcademyLecturesView";
import {
  academyExerciseHref,
  academyPythonExercises,
  advancedLearnTopics,
  basicLearnTopics,
  basicLessonHref,
  intermediateLearnTopics,
  learnLessonHref,
} from "@/lib/content/learnPython";

type Props = {
  view: AcademyIndexView;
  learnTopics: LearnTopicMeta[];
  academyTopics: AcademyTopicMeta[];
  videos?: LearnVideosFile | null;
};

const VIEW_COPY: Record<
  AcademyIndexView,
  { title: string; description: string; emptyMessage?: string }
> = {
  theory: {
    title: "Theory",
    description:
      "Chapter notes and explanations, grouped by Basic, Intermediate, and Advanced.",
    emptyMessage: "No theory is available for this course yet.",
  },
  exercise: {
    title: "Exercise",
    description: "Textbook practice questions, grouped by level.",
    emptyMessage: "No exercises are available for this course yet.",
  },
  examples: {
    title: "Examples",
    description: "Worked examples that show how each idea is applied.",
    emptyMessage: "No examples are available for this course yet.",
  },
  syllabus: {
    title: "Syllabus",
    description: "The course outline will live here.",
  },
  lectures: {
    title: "Lectures",
    description:
      "Watch unit-by-unit video lessons. Attach YouTube IDs in the videos JSON anytime.",
    emptyMessage: "Lectures are coming soon.",
  },
  labs: {
    title: "Labs",
    description: "Lab work and practicals for this course will appear here.",
    emptyMessage: "Labs are coming soon.",
  },
  quizzes: {
    title: "Quizzes",
    description: "Short quizzes to check your understanding will appear here.",
    emptyMessage: "Quizzes are coming soon.",
  },
  resources: {
    title: "Resources",
    description: "Extra notes, files, and links for this course will appear here.",
    emptyMessage: "Resources are coming soon.",
  },
};

function theoryModules(learnTopics: LearnTopicMeta[]): CourseIndexModule[] {
  const basic = basicLearnTopics(learnTopics);
  const intermediate = intermediateLearnTopics(learnTopics);
  const advanced = advancedLearnTopics(learnTopics);

  return [
    {
      numberLabel: "01",
      title: "Basic Level",
      open: true,
      lessons: basic.map((t, i) => ({
        label: `LESSON ${i + 1}`,
        title: t.frontmatter.title || t.slug,
        href: basicLessonHref(t.slug),
      })),
    },
    {
      numberLabel: "02",
      title: "Intermediate",
      lessons: intermediate.map((t, i) => ({
        label: `LESSON ${i + 1}`,
        title: t.frontmatter.title || t.slug,
        href: learnLessonHref(t.frontmatter.category ?? "", t.slug),
      })),
    },
    {
      numberLabel: "03",
      title: "Advanced",
      lessons: advanced.map((t, i) => ({
        label: `LESSON ${i + 1}`,
        title: t.frontmatter.title || t.slug,
        href: learnLessonHref(t.frontmatter.category ?? "", t.slug),
      })),
    },
  ].filter((m) => m.lessons.length > 0);
}

function exerciseModules(academyTopics: AcademyTopicMeta[]): CourseIndexModule[] {
  const exercises = academyPythonExercises(academyTopics);
  if (exercises.length === 0) return [];
  return [
    {
      numberLabel: "01",
      title: "Basic Level",
      open: true,
      lessons: exercises.map((t, i) => ({
        label: `EXERCISE ${i + 1}`,
        title: t.frontmatter.title || t.slug,
        href: academyExerciseHref(t.slug),
      })),
    },
  ];
}

export default function PythonClient({
  view,
  learnTopics,
  academyTopics,
  videos = null,
}: Props) {
  const copy = VIEW_COPY[view];
  const theory = theoryModules(learnTopics);
  const modules =
    view === "theory"
      ? theory
      : view === "exercise"
        ? exerciseModules(academyTopics)
        : view === "lectures"
          ? theory
          : [];
  const showLecturesGallery =
    view === "lectures" && videos != null && theory.length > 0;

  const baseHref = "/learn/python";

  return (
    <CourseIndexClient
      sidebarKicker="Python"
      sidebarTitle="Python Programming"
      progressPct={0}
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
          label: "Examples",
          icon: "lightbulb",
          href: `${baseHref}?view=examples`,
          active: view === "examples",
        },
        {
          label: "Exercise",
          icon: "fitness_center",
          href: `${baseHref}?view=exercise`,
          active: view === "exercise",
        },
        {
          label: "Lectures",
          icon: "video_library",
          href: `${baseHref}?view=lectures`,
          active: view === "lectures",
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
      courseMetaKickerLeft=""
      courseMetaKickerRight=""
      courseTitle={copy.title}
      courseDescription={copy.description}
      modules={showLecturesGallery ? [] : modules}
      sidebarFullHeight
      fullBleed
      moduleColumns={1}
      emptyMessage={copy.emptyMessage}
      sidebarBackHref="/learn"
      mainMaxWidthClassName={showLecturesGallery ? "max-w-4xl" : undefined}
      mainOverride={
        showLecturesGallery && videos ? (
          <AcademyLecturesView
            modules={theory}
            videos={videos}
            courseTitle={copy.title}
            courseDescription={copy.description}
          />
        ) : undefined
      }
    />
  );
}
