export type CourseExtraKind = "labs" | "quizzes" | "resources";

export type CourseExtraStatus = "available" | "coming_soon";

export type CourseExtraItem = {
  id: string;
  title: string;
  description: string;
  href?: string;
  meta?: string;
  badge?: string;
  status?: CourseExtraStatus;
};

export type CourseExtrasFile = {
  items: CourseExtraItem[];
};

export function isCourseExtraKind(value: string): value is CourseExtraKind {
  return value === "labs" || value === "quizzes" || value === "resources";
}
