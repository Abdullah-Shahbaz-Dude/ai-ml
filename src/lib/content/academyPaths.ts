import {
  existsSync,
  readdirSync,
  readFileSync,
  type Dirent,
} from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

let moduleDirMapCache: Record<string, string> | null | undefined;
let lessonSlugMapCache: Record<string, string> | null | undefined;

function getModuleDirMap(): Record<string, string> | null {
  if (moduleDirMapCache !== undefined) return moduleDirMapCache;
  const mapPath = path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "generated",
    "academy-module-map.json",
  );
  try {
    if (!existsSync(/* turbopackIgnore: true */ mapPath)) {
      moduleDirMapCache = null;
      return null;
    }
    moduleDirMapCache = JSON.parse(
      readFileSync(/* turbopackIgnore: true */ mapPath, "utf8"),
    ) as Record<string, string>;
    return moduleDirMapCache;
  } catch {
    moduleDirMapCache = null;
    return null;
  }
}

function getLessonSlugMap(): Record<string, string> | null {
  if (lessonSlugMapCache !== undefined) return lessonSlugMapCache;
  const mapPath = path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "generated",
    "academy-lesson-map.json",
  );
  try {
    if (!existsSync(/* turbopackIgnore: true */ mapPath)) {
      lessonSlugMapCache = null;
      return null;
    }
    lessonSlugMapCache = JSON.parse(
      readFileSync(/* turbopackIgnore: true */ mapPath, "utf8"),
    ) as Record<string, string>;
    return lessonSlugMapCache;
  } catch {
    lessonSlugMapCache = null;
    return null;
  }
}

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

function publicPath(...segments: string[]): string {
  return path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "public",
    ...segments,
  );
}

/** Absolute path under content/academy. */
export function academyAbs(...segments: string[]): string {
  return academyPath(...segments);
}

/** Absolute path under public/, guarded with turbopackIgnore so bundlers do not glob public assets. */
export function publicAbs(...segments: string[]): string {
  return publicPath(...segments);
}

export function publicExists(...segments: string[]): boolean {
  return existsSync(/* turbopackIgnore: true */ publicPath(...segments));
}

export async function publicReaddir(...segments: string[]): Promise<Dirent[]> {
  return readdir(/* turbopackIgnore: true */ publicPath(...segments), {
    withFileTypes: true,
  });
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

export async function academyTryReadUtf8(
  ...segments: string[]
): Promise<string | null> {
  if (!academyExists(...segments)) return null;
  try {
    return await academyReadUtf8(...segments);
  } catch {
    return null;
  }
}

export async function resolveAcademyModuleDir(
  grade: string,
  subject: string,
  moduleParam: string,
): Promise<string> {
  const mapKey = `${grade}/${subject}/${moduleParam}`;
  const mapped = getModuleDirMap()?.[mapKey];
  if (mapped && academyExists(grade, subject, mapped)) {
    return mapped;
  }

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
  const lessonMap = getLessonSlugMap();
  if (lessonMap) {
    const moduleUrl =
      moduleDir.replace(/^\s*\d+\s*[-_.\s]+/, "").trim() || moduleDir;
    const mapped =
      lessonMap[`${grade}/${subject}/${moduleUrl}/${lessonParam}`] ??
      lessonMap[`${grade}/${subject}/${moduleDir}/${lessonParam}`];
    if (mapped && academyExists(grade, subject, moduleDir, `${mapped}.mdx`)) {
      return mapped;
    }
  }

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