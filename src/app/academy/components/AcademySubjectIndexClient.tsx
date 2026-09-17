"use client";

import CourseIndexClient, {
  type CourseIndexModule,
} from "../../learn/components/CourseIndexClient";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { AcademyVideosFile } from "@/lib/content/academyVideos";
import { useAcademyHeaderLabel } from "./AcademyShell";
import AcademyLecturesView from "./AcademyLecturesView";

type Props = {
  grade: string;
  subjectTitle: string;
  subjectKicker: string;
  modules: CourseIndexModule[];
  subjectSlug: string;
  activeView?: AcademyIndexView;
  videos?: AcademyVideosFile | null;
};

const VIEW_COPY: Record<
  AcademyIndexView,
  { title: string; description: string; emptyMessage?: string }
> = {
  theory: {
    title: "Theory",
    description:
      "Chapter notes and explanations, in the same order as your textbook.",
    emptyMessage: "No theory is available for this course yet.",
  },
  exercise: {
    title: "Exercise",
    description: "Textbook practice questions, grouped by chapter.",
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
      "Watch unit-by-unit video lessons. Cards link to each lesson; attach YouTube IDs anytime.",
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

export default function AcademySubjectIndexClient({
  grade,
  subjectTitle,
  subjectKicker,
  modules,
  subjectSlug,
  activeView = "theory",
  videos = null,
}: Props) {
  const baseHref = `/academy/${grade}/${subjectSlug}`;
  const isPhysics = subjectSlug === "physics";
  const showExerciseNav =
    isPhysics || subjectSlug === "math" || subjectSlug === "computer";
  const showExamplesNav = showExerciseNav;
  const copy = VIEW_COPY[activeView];
  const showChapterCount =
    activeView === "theory" ||
    activeView === "exercise" ||
    activeView === "examples" ||
    activeView === "lectures";
  const showLecturesGallery =
    activeView === "lectures" && videos != null && modules.length > 0;

  useAcademyHeaderLabel(
    showChapterCount
      ? `${modules.length} ${modules.length === 1 ? "Chapter" : "Chapters"}`
      : "",
  );

  const theoryItem = {
    label: "Theory",
    icon: "menu_book",
    href: baseHref,
    active: activeView === "theory",
  };

  const exerciseItem = showExerciseNav
    ? {
        label: "Exercise",
        icon: "fitness_center",
        href: isPhysics ? `${baseHref}?exercise=all` : `${baseHref}?view=exercise`,
        active: activeView === "exercise",
      }
    : null;

  const syllabusItem = {
    label: "Syllabus",
    icon: "list_alt",
    href: `${baseHref}?view=syllabus`,
    active: activeView === "syllabus",
  };

  const examplesItem = showExamplesNav
    ? {
        label: "Examples",
        icon: "lightbulb",
        href: `${baseHref}?view=examples`,
        active: activeView === "examples",
      }
    : null;

  const placeholderItems = [
    {
      label: "Lectures",
      icon: "video_library",
      href: `${baseHref}?view=lectures`,
      active: activeView === "lectures",
    },
    {
      label: "Labs",
      icon: "terminal",
      href: `${baseHref}?view=labs`,
      active: activeView === "labs",
    },
    {
      label: "Quizzes",
      icon: "quiz",
      href: `${baseHref}?view=quizzes`,
      active: activeView === "quizzes",
    },
    {
      label: "Resources",
      icon: "folder_open",
      href: `${baseHref}?view=resources`,
      active: activeView === "resources",
    },
  ];

  return (
    <CourseIndexClient
      sidebarKicker={subjectKicker}
      sidebarTitle={subjectTitle}
      progressPct={0}
      sidebarNav={[
        syllabusItem,
        theoryItem,
        ...(examplesItem ? [examplesItem] : []),
        ...(exerciseItem ? [exerciseItem] : []),
        ...placeholderItems,
      ]}
      courseMetaKickerLeft=""
      courseMetaKickerRight=""
      courseTitle={copy.title}
      courseDescription={copy.description}
      modules={showLecturesGallery ? [] : modules}
      sidebarFullHeight
      moduleColumns={1}
      emptyMessage={copy.emptyMessage}
      mainMaxWidthClassName={showLecturesGallery ? "max-w-4xl" : undefined}
      mainOverride={
        showLecturesGallery && videos ? (
          <AcademyLecturesView
            modules={modules}
            videos={videos}
            courseTitle={copy.title}
            courseDescription={copy.description}
          />
        ) : undefined
      }
    />
  );
}
