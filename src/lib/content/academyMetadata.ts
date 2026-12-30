import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { getAcademySubjectModules } from "./academy";
import type { SubjectTab } from "@/app/academy/components/AcademySubjectIndexClient";

export interface GradeSubjectConfig {
  slug: string;
  title: string;
  shortLabel: string;
  kicker: string;
}

export interface GradeMetaConfig {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  heroLine: string;
  subjects: GradeSubjectConfig[];
}

const GRADE_METAS: Record<string, GradeMetaConfig> = {
  "a-level": {
    id: "a-level",
    name: "Cambridge International AS & A-Level",
    shortName: "A-Level",
    badge: "CAMBRIDGE A-LEVEL • 9709 / 9702 / 9618 / 9231 / 9701",
    heroLine: "CAMBRIDGE AS & A-LEVEL (9709 / 9702) • RIGOROUS CURRICULUM",
    subjects: [
      {
        slug: "math",
        title: "Mathematics (9709)",
        shortLabel: "Math (9709)",
        kicker: "Cambridge AS & A-Level",
      },
      {
        slug: "further-math",
        title: "Further Mathematics (9231)",
        shortLabel: "Further Math (9231)",
        kicker: "Cambridge AS & A-Level",
      },
      {
        slug: "physics",
        title: "Physics (9702)",
        shortLabel: "Physics (9702)",
        kicker: "Cambridge AS & A-Level",
      },
      {
        slug: "computer",
        title: "Computer Science (9618)",
        shortLabel: "CS (9618)",
        kicker: "Cambridge AS & A-Level",
      },
      {
        slug: "chemistry",
        title: "Chemistry (9701)",
        shortLabel: "Chemistry (9701)",
        kicker: "Cambridge AS & A-Level",
      },
    ],
  },
  "o-level": {
    id: "o-level",
    name: "Cambridge International O-Level",
    shortName: "O-Level",
    badge: "CAMBRIDGE O-LEVEL • 4024 / 5054 / 2210 / 5070 / 5090",
    heroLine: "CAMBRIDGE O-LEVEL (4024 / 5054) • COMPREHENSIVE SECONDARY",
    subjects: [
      {
        slug: "math",
        title: "Mathematics D (4024)",
        shortLabel: "Math D (4024)",
        kicker: "Cambridge O-Level",
      },
      {
        slug: "physics",
        title: "Physics (5054)",
        shortLabel: "Physics (5054)",
        kicker: "Cambridge O-Level",
      },
      {
        slug: "computer",
        title: "Computer Science (2210)",
        shortLabel: "CS (2210)",
        kicker: "Cambridge O-Level",
      },
      {
        slug: "chemistry",
        title: "Chemistry (5070)",
        shortLabel: "Chemistry (5070)",
        kicker: "Cambridge O-Level",
      },
      {
        slug: "biology",
        title: "Biology (5090)",
        shortLabel: "Biology (5090)",
        kicker: "Cambridge O-Level",
      },
    ],
  },
  "11th": {
    id: "11th",
    name: "Class 11 (Intermediate / FSc Part I)",
    shortName: "Class 11",
    badge: "FSC / ICS PART I • FBISE & PUNJAB BOARDS",
    heroLine: "CLASS 11 (FSC / ICS PART I) • HIGHER SECONDARY STEM",
    subjects: [
      {
        slug: "math",
        title: "Mathematics (Class 11)",
        shortLabel: "Math",
        kicker: "Class 11",
      },
      {
        slug: "physics",
        title: "Physics (Class 11)",
        shortLabel: "Physics",
        kicker: "Class 11",
      },
      {
        slug: "computer",
        title: "Computer Science (Class 11)",
        shortLabel: "Computer",
        kicker: "Class 11",
      },
      {
        slug: "chemistry",
        title: "Chemistry (Class 11)",
        shortLabel: "Chemistry",
        kicker: "Class 11",
      },
      {
        slug: "biology",
        title: "Biology (Class 11)",
        shortLabel: "Biology",
        kicker: "Class 11",
      },
    ],
  },
  "12th": {
    id: "12th",
    name: "Class 12 (Intermediate / FSc Part II)",
    shortName: "Class 12",
    badge: "FSC / ICS PART II • FBISE & PUNJAB BOARDS",
    heroLine: "CLASS 12 (FSC / ICS PART II) • HIGHER SECONDARY STEM",
    subjects: [
      {
        slug: "math",
        title: "Mathematics (Class 12)",
        shortLabel: "Math",
        kicker: "Class 12",
      },
      {
        slug: "physics",
        title: "Physics (Class 12)",
        shortLabel: "Physics",
        kicker: "Class 12",
      },
      {
        slug: "computer",
        title: "Computer Science (Class 12)",
        shortLabel: "Computer",
        kicker: "Class 12",
      },
      {
        slug: "chemistry",
        title: "Chemistry (Class 12)",
        shortLabel: "Chemistry",
        kicker: "Class 12",
      },
      {
        slug: "biology",
        title: "Biology (Class 12)",
        shortLabel: "Biology",
        kicker: "Class 12",
      },
    ],
  },
  "9th": {
    id: "9th",
    name: "Class 9 (Matric Part I)",
    shortName: "Class 9",
    badge: "MATRIC PART I • FBISE & PUNJAB BOARDS",
    heroLine: "CLASS 9 (MATRIC PART I) • FOUNDATIONAL STEM",
    subjects: [
      {
        slug: "math",
        title: "Mathematics (Class 9)",
        shortLabel: "Math",
        kicker: "Class 9",
      },
      {
        slug: "physics",
        title: "Physics (Class 9)",
        shortLabel: "Physics",
        kicker: "Class 9",
      },
      {
        slug: "computer",
        title: "Computer Science (Class 9)",
        shortLabel: "Computer",
        kicker: "Class 9",
      },
      {
        slug: "chemistry",
        title: "Chemistry (Class 9)",
        shortLabel: "Chemistry",
        kicker: "Class 9",
      },
      {
        slug: "biology",
        title: "Biology (Class 9)",
        shortLabel: "Biology",
        kicker: "Class 9",
      },
    ],
  },
  "10th": {
    id: "10th",
    name: "Class 10 (Matric Part II)",
    shortName: "Class 10",
    badge: "MATRIC PART II • FBISE & PUNJAB BOARDS",
    heroLine: "CLASS 10 (MATRIC PART II) • SECONDARY BOARD PREP",
    subjects: [
      {
        slug: "math",
        title: "Mathematics (Class 10)",
        shortLabel: "Math",
        kicker: "Class 10",
      },
      {
        slug: "physics",
        title: "Physics (Class 10)",
        shortLabel: "Physics",
        kicker: "Class 10",
      },
      {
        slug: "computer",
        title: "Computer Science (Class 10)",
        shortLabel: "Computer",
        kicker: "Class 10",
      },
      {
        slug: "chemistry",
        title: "Chemistry (Class 10)",
        shortLabel: "Chemistry",
        kicker: "Class 10",
      },
      {
        slug: "biology",
        title: "Biology (Class 10)",
        shortLabel: "Biology",
        kicker: "Class 10",
      },
    ],
  },
};

/** Normalize aliases like class-11 -> 11th */
export function normalizeAcademyGrade(grade: string): string {
  const g = grade.toLowerCase().trim();
  if (g === "class-11" || g === "fsc-1" || g === "11") return "11th";
  if (g === "class-12" || g === "fsc-2" || g === "12") return "12th";
  if (g === "class-9" || g === "matric-1" || g === "9") return "9th";
  if (g === "class-10" || g === "matric-2" || g === "10") return "10th";
  if (g === "alevel" || g === "a_level") return "a-level";
  if (g === "olevel" || g === "o_level") return "o-level";
  return g;
}

/** Normalize subject aliases like mathematics -> math */
export function normalizeAcademySubjectSlug(subject: string): string {
  const s = subject.toLowerCase().trim();
  if (s === "mathematics" || s === "maths") return "math";
  if (s === "comp-sci" || s === "cs" || s === "comp") return "computer";
  if (s === "phy") return "physics";
  if (s === "chem") return "chemistry";
  if (s === "bio") return "biology";
  return s;
}

export function getAcademyGradeMeta(grade: string): GradeMetaConfig | null {
  const normalized = normalizeAcademyGrade(grade);
  return GRADE_METAS[normalized] || null;
}

export function getAcademySubjectMeta(
  grade: string,
  subjectSlug: string,
): { title: string; kicker: string; heroLine: string } {
  const normalizedGrade = normalizeAcademyGrade(grade);
  const normalizedSubject = normalizeAcademySubjectSlug(subjectSlug);
  const gradeMeta = GRADE_METAS[normalizedGrade];

  if (gradeMeta) {
    const subj = gradeMeta.subjects.find((s) => s.slug === normalizedSubject);
    if (subj) {
      return {
        title: subj.title,
        kicker: subj.kicker,
        heroLine: gradeMeta.heroLine,
      };
    }
  }

  // Capitalize nicely for fallbacks
  const humanSubject = normalizedSubject
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return {
    title: `${humanSubject} (${grade.toUpperCase()})`,
    kicker: gradeMeta ? gradeMeta.shortName : grade.toUpperCase(),
    heroLine: `${grade.toUpperCase()} • RIGOROUS CURRICULUM.`,
  };
}

export function getAcademySubjectTabs(
  grade: string,
  currentSubjectSlug?: string,
): SubjectTab[] {
  const normalizedGrade = normalizeAcademyGrade(grade);
  const gradeMeta = GRADE_METAS[normalizedGrade];
  if (!gradeMeta) return [];

  return gradeMeta.subjects.map((s) => {
    const modules = getAcademySubjectModules(grade, s.slug);
    const count = modules.reduce((acc, m) => acc + m.lessons.length, 0);
    return {
      slug: s.slug,
      label: s.shortLabel,
      count,
      href: `/academy/${grade}/${s.slug}`,
    };
  });
}

export function buildAcademySubjectMetadata(
  grade: string,
  subjectSlug: string,
): Metadata {
  const normalizedGrade = normalizeAcademyGrade(grade);
  const normalizedSubject = normalizeAcademySubjectSlug(subjectSlug);
  const { title, kicker } = getAcademySubjectMeta(grade, normalizedSubject);
  const gradeMeta = getAcademyGradeMeta(normalizedGrade);
  const gradeLabel = gradeMeta ? gradeMeta.name : `Class ${grade.toUpperCase()}`;

  const boardGrade = /^(9|10|11|12)th$/.test(normalizedGrade);
  const cleanTitle = boardGrade ? `${kicker} ${title.replace(/\s*\(Class \d+\)$/, "")}` : title;

  return buildPageMetadata({
    title: `${cleanTitle} – Notes & Solved Exercises`,
    description: boardGrade
      ? `${cleanTitle} chapter notes, examples and solved textbook exercises. Study the syllabus and practice available board exam questions.`
      : `${cleanTitle}: study chapter notes, worked examples and available practice questions.`,
    path: `/academy/${grade}/${normalizedSubject}`,
    keywords: [
      title,
      gradeLabel,
      kicker,
      `${title} solved exercises`,
      `${title} notes`,
      "FBISE",
      "Punjab Board",
    ],
  });
}
