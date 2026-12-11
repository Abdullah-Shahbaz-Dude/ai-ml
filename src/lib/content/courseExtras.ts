import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type {
  CourseExtraItem,
  CourseExtraKind,
  CourseExtraStatus,
  CourseExtrasFile,
} from "@/lib/content/courseExtrasTypes";

const EMPTY: CourseExtrasFile = { items: [] };

function normalizeItem(raw: CourseExtraItem): CourseExtraItem {
  const href = String(raw.href ?? "").trim() || undefined;
  const status: CourseExtraStatus =
    raw.status === "available" || raw.status === "coming_soon"
      ? raw.status
      : href
        ? "available"
        : "coming_soon";

  return {
    id:
      String(raw.id ?? "").trim() ||
      String(raw.title ?? "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      "item",
    title: String(raw.title ?? "").trim() || "Untitled",
    description: String(raw.description ?? "").trim(),
    href,
    meta: String(raw.meta ?? "").trim() || undefined,
    badge: String(raw.badge ?? "").trim() || undefined,
    status,
  };
}

function readExtrasFile(absPath: string): CourseExtrasFile {
  if (!existsSync(absPath)) return EMPTY;
  try {
    const parsed = JSON.parse(readFileSync(absPath, "utf8")) as CourseExtrasFile;
    const items = Array.isArray(parsed.items)
      ? parsed.items.map(normalizeItem)
      : [];
    return { items };
  } catch {
    return EMPTY;
  }
}

export function getLearnExtras(
  course: string,
  kind: CourseExtraKind,
): CourseExtrasFile {
  const path = join(
    process.cwd(),
    "content",
    "learn",
    "extras",
    course,
    `${kind}.json`,
  );
  return readExtrasFile(path);
}

export function getAcademyExtras(
  grade: string,
  subject: string,
  kind: CourseExtraKind,
): CourseExtrasFile {
  const path = join(
    process.cwd(),
    "content",
    "academy",
    "extras",
    grade,
    subject,
    `${kind}.json`,
  );
  return readExtrasFile(path);
}

export function getAcademyExtrasAll(
  grade: string,
  subject: string,
): Record<CourseExtraKind, CourseExtrasFile> {
  return {
    labs: getAcademyExtras(grade, subject, "labs"),
    quizzes: getAcademyExtras(grade, subject, "quizzes"),
    resources: getAcademyExtras(grade, subject, "resources"),
  };
}
