import type { DashboardGradeId, DashboardBoardId } from "./types";
export const DASHBOARD_TOOL_PATHS = {
  "ai-tutor": "/ai-tutor",
  "focus-rooms": "/focus-rooms",
  "test-session": "/test-session",
  "mistakes": "/mistakes",
  "academy": "/academy",
  "parent-report": "/parent-report",
} as const;
export type DashboardTool = keyof typeof DASHBOARD_TOOL_PATHS;
export function isDashboardTool(value: string): value is DashboardTool {
  return Object.hasOwn(DASHBOARD_TOOL_PATHS, value);
}
export type StudyScope = { grade: DashboardGradeId; board: DashboardBoardId };
export function readStudyScope(grade: unknown, board: unknown): StudyScope | undefined {
  if (grade !== "9th" && grade !== "10th" && grade !== "11th" && grade !== "12th") return undefined;
  return {grade,board:board === "fbise" ? "fbise" : "punjab"};
}
export function dashboardToolHref(href: string, signedIn: boolean, scope?: StudyScope): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const url = new URL(href,"https://internal.invalid");
  const isTool = Object.values(DASHBOARD_TOOL_PATHS).some(value => value === url.pathname);
  if (signedIn && isTool) url.pathname = "/dashboard/tools" + url.pathname;
  if (scope && (isTool || url.pathname === "/academy/exam-prep")) {
    url.searchParams.set("grade",scope.grade);
    url.searchParams.set("board",scope.board);
  }
  if (scope && url.pathname === "/academy") url.pathname = "/academy/" + scope.grade;
  return url.pathname + url.search + url.hash;
}
export function dashboardAcademySubjectHref(scope: StudyScope, subject: string): string {
  return `/dashboard/tools/academy/${scope.board}/${scope.grade}/${subject}`;
}

export function dashboardMockPapersHref(scope: StudyScope, paperSlug?: string): string {
  const params = new URLSearchParams({ grade:scope.grade, board:scope.board, view:"mock-papers" });
  if (paperSlug) params.set("paper", paperSlug);
  return "/dashboard/tools/test-session?" + params.toString();
}

export function classMatches(value: unknown, grade: DashboardGradeId): boolean {
  return typeof value === "string" && value.trim().toLowerCase().replace(/th$/,"") === grade.replace(/th$/,"");
}
export function boardMatches(value: unknown, board: DashboardBoardId): boolean {
  if (typeof value !== "string") return false;
  const normal=value.toLowerCase();
  return board === "fbise" ? normal.includes("fbise") || normal.includes("federal") : normal.includes("punjab") || normal === "bise";
}
export type StudentSection = "overview" | "progress" | "tools" | "parent";
export function isStudentSection(value: unknown): value is StudentSection {
  return value === "overview" || value === "progress" || value === "tools" || value === "parent";
}
