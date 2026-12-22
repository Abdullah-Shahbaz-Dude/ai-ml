import {
  existsSync,
  readdirSync,
  readFileSync,
  type Dirent,
} from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

/**
 * Academy MDX/JSON is resolved at request time from content/academy.
 * turbopackIgnore keeps Next.js from globbing the academy tree (12k+ files)
 * during production builds. Runtime availability on Vercel is guaranteed by
 * outputFileTracingIncludes in next.config.ts.
 */
function academyPath(...segments: string[]): string {
  return path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "content",
    "academy",
    ...segments,
  );
}

/** Absolute path under content/academy. */
export function academyAbs(...segments: string[]): string {
  return academyPath(...segments);
}

export function academyExists(...segments: string[]): boolean {
  return existsSync(/* turbopackIgnore: true */ academyPath(...segments));
}

export function academyReaddirSync(...segments: string[]): Dirent[] {
  return readdirSync(/* turbopackIgnore: true */ academyPath(...segments), {
    withFileTypes: true,
  });
}

export function academyReadUtf8Sync(...segments: string[]): string {
  return readFileSync(
    /* turbopackIgnore: true */ academyPath(...segments),
    "utf8",
  );
}

export async function academyReaddir(...segments: string[]): Promise<Dirent[]> {
  return readdir(/* turbopackIgnore: true */ academyPath(...segments), {
    withFileTypes: true,
  });
}

export async function academyReadUtf8(...segments: string[]): Promise<string> {
  return readFile(/* turbopackIgnore: true */ academyPath(...segments), "utf8");
}

export async function academyStat(...segments: string[]) {
  return stat(/* turbopackIgnore: true */ academyPath(...segments));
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
