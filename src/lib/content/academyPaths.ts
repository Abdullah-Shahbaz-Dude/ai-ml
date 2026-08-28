import {
  existsSync,
  readdirSync,
  readFileSync,
  type Dirent,
} from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { sep } from "node:path";

function joinAbs(parts: string[]): string {
  let out = "";
  for (const part of parts) {
    if (!part) continue;
    if (!out) {
      out = part;
      continue;
    }
    const left = out.endsWith(sep) ? out.slice(0, -1) : out;
    const right = part.startsWith(sep) ? part.slice(1) : part;
    out = `${left}${sep}${right}`;
  }
  return out;
}

/** Absolute path under content/academy, built without path.join so bundlers do not glob the tree. */
export function academyAbs(...segments: string[]): string {
  return joinAbs([process.cwd(), "content", "academy", ...segments]);
}

export function academyJoin(baseAbs: string, ...segments: string[]): string {
  return joinAbs([baseAbs, ...segments]);
}

export function academyExists(absPath: string): boolean {
  return existsSync(absPath);
}

export function academyReaddirSync(absPath: string): Dirent[] {
  return readdirSync(absPath, { withFileTypes: true });
}

export function academyReadUtf8Sync(absPath: string): string {
  return readFileSync(absPath, "utf8");
}

export async function resolveAcademyModuleDir(
  grade: string,
  subject: string,
  moduleParam: string,
): Promise<string> {
  const baseDir = academyAbs(grade, subject);
  try {
    const st = await stat(academyAbs(grade, subject, moduleParam));
    if (st.isDirectory()) return moduleParam;
  } catch {
    // ignore
  }

  try {
    const entries = await readdir(baseDir, { withFileTypes: true });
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
  unitDirAbs: string,
  lessonParam: string,
): Promise<string> {
  try {
    const st = await stat(academyJoin(unitDirAbs, `${lessonParam}.mdx`));
    if (st.isFile()) return lessonParam;
  } catch {
    // ignore
  }

  try {
    const entries = await readdir(unitDirAbs, { withFileTypes: true });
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
