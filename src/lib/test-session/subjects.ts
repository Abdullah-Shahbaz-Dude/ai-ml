import { academyAbs, academyExists, academyReaddirSync } from "@/lib/content/academyPaths";
import type { AcademySubjectSlug, GradeId, SubjectOption } from "./types";

const SUBJECT_LABELS: Record<AcademySubjectSlug, string> = {
  physics: "Physics",
  math: "Mathematics",
  computer: "Computer Science",
  chemistry: "Chemistry",
  biology: "Biology",
};

const SUBJECT_ORDER: AcademySubjectSlug[] = [
  "physics",
  "math",
  "computer",
  "chemistry",
  "biology",
];

export function isGradeId(value: string): value is GradeId {
  return value === "9th" || value === "10th" || value === "11th" || value === "12th";
}

export function isAcademySubjectSlug(value: string): value is AcademySubjectSlug {
  return (
    value === "physics" ||
    value === "math" ||
    value === "computer" ||
    value === "chemistry" ||
    value === "biology"
  );
}

export function subjectLabel(slug: AcademySubjectSlug): string {
  return SUBJECT_LABELS[slug];
}

export function examPrepSubjectId(
  slug: AcademySubjectSlug,
): "math" | "physics" | "chemistry" | "cs" | null {
  if (slug === "computer") return "cs";
  if (slug === "biology") return null;
  return slug;
}

export function classLevelFromGrade(grade: GradeId): "9" | "10" | "11" | "12" {
  return grade.replace("th", "") as "9" | "10" | "11" | "12";
}

export function listAcademySubjects(grade: GradeId): SubjectOption[] {
  const base = academyAbs(grade);
  if (!academyExists(base)) return [];
  const present = new Set(
    academyReaddirSync(base)
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
      .map((entry) => entry.name),
  );

  return SUBJECT_ORDER.filter((slug) => present.has(slug)).map((slug) => ({
    slug,
    label: SUBJECT_LABELS[slug],
  }));
}

export function gradeLabel(grade: GradeId): string {
  switch (grade) {
    case "9th":
      return "Class 9th (Matric Part I)";
    case "10th":
      return "Class 10th (Matric Part II)";
    case "11th":
      return "1st Year / FSc Part 1";
    case "12th":
      return "2nd Year / FSc Part 2";
  }
}
