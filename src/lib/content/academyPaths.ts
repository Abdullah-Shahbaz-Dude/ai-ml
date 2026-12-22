import {
  existsSync,
  readdirSync,
  readFileSync,
  type Dirent,
} from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

/**
 * Academy content lives under content/academy. Keep the "content" and "academy"
 * literals in this file so Turbopack/NFT can scope fs traces to that directory
 * instead of treating every academy read as a whole-project glob.
 */
function academyPath(...segments: string[]): string {
  return path.join(process.cwd(), "content", "academy", ...segments);
}

/** Absolute path under content/academy. */
export function academyAbs(...segments: string[]): string {
  return academyPath(...segments);
}

export function academyExists(...segments: string[]): boolean {
  return existsSync(academyPath(...segments));
}

export function academyReaddirSync(...segments: string[]): Dirent[] {
  return readdirSync(academyPath(...segments), { withFileTypes: true });
}

export function academyReadUtf8Sync(...segments: string[]): string {
  return readFileSync(academyPath(...segments), "utf8");
}

export async function academyReaddir(...segments: string[]): Promise<Dirent[]> {
  return readdir(academyPath(...segments), { withFileTypes: true });
}

export async function academyReadUtf8(...segments: string[]): Promise<string> {
  return readFile(academyPath(...segments), "utf8");
}

export async function academyStat(...segments: string[]) {
  return stat(academyPath(...segments));
}

export async function resolveAcademyModuleDir(
  grade: string,
  subject: string,
  moduleParam: string,
): Promise<string> {
  try {
    const st = await academyStat(grade, subject, moduleParam);
    if (st.isDirectory()) return moduleParam;
  } catch {
    // ignore
  }

  try {
    const entries = await academyReaddir(grade, subject);
    const match = entries.find(
      (e) =>
        e.isDirectory() &&
        (e.name === moduleParam || e.name.endsWith(`-${moduleParam}`)),
    );
    if (match) return match.name;
  } catch {
    // ignore
  }

  return moduleParam;
}

export async function resolveAcademyLessonSlug(
  grade: string,
  subject: string,
  moduleDir: string,
  lessonParam: string,
): Promise<string> {
  try {
    const st = await academyStat(
      grade,
      subject,
      moduleDir,
      `${lessonParam}.mdx`,
    );
    if (st.isFile()) return lessonParam;
  } catch {
    // ignore
  }

  try {
    const entries = await academyReaddir(grade, subject, moduleDir);
    const match = entries.find(
      (e) =>
        e.isFile() &&
        e.name.endsWith(".mdx") &&
        e.name.replace(/\.mdx?$/, "").endsWith(`-${lessonParam}`),
    );
    if (match) return match.name.replace(/\.mdx?$/, "");
  } catch {
    // ignore
  }

  return lessonParam;
}
