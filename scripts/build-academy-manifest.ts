import fs from "node:fs";
import path from "node:path";
import { getAcademySubjectModulesFromDisk } from "../src/lib/content/academy";
import {
  generateAcademyGradeSubjectParams,
  getAcademyRouteCatalog,
} from "../src/lib/content/academyRouteIndex";

const outRoot = path.join(process.cwd(), "generated", "academy");
const moduleMap: Record<string, string> = {};
const lessonMap: Record<string, string> = {};

function parseNumericPrefix(input: string): { num?: number; rest: string } {
  const m = input.match(/^\s*(\d+)\s*[-_.\s]+(.*)$/);
  if (!m) return { rest: input };
  const num = Number(m[1]);
  return { num: Number.isNaN(num) ? undefined : num, rest: m[2] ?? "" };
}

function moduleUrlSlugFromDisk(dirName: string): string {
  const { rest } = parseNumericPrefix(dirName);
  return (rest || dirName).trim();
}

let written = 0;

for (const { grade, subject } of generateAcademyGradeSubjectParams()) {
  const modules = getAcademySubjectModulesFromDisk(grade, subject);
  if (modules.length === 0) continue;

  const dir = path.join(outRoot, grade);
  fs.mkdirSync(dir, { recursive: true });
  const outPath = path.join(dir, `${subject}-index.json`);
  fs.writeFileSync(outPath, JSON.stringify(modules, null, 0), "utf8");
  written += 1;
}

// Module URL slug → on-disk folder name (avoids runtime directory scans).
for (const { grade, subject, module } of getAcademyRouteCatalog().lessons) {
  const subjectDir = path.join(process.cwd(), "content", "academy", grade, subject);
  if (!fs.existsSync(subjectDir)) continue;
  for (const entry of fs.readdirSync(subjectDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (moduleUrlSlugFromDisk(entry.name) === module) {
      moduleMap[`${grade}/${subject}/${module}`] = entry.name;
      break;
    }
  }
}

fs.mkdirSync(path.join(process.cwd(), "generated"), { recursive: true });
fs.writeFileSync(
  path.join(process.cwd(), "generated", "academy-module-map.json"),
  JSON.stringify(moduleMap),
  "utf8",
);

function lessonUrlAliases(lessonSlug: string): string[] {
  const aliases = new Set<string>([lessonSlug]);
  const { rest } = parseNumericPrefix(lessonSlug);
  const trimmed = (rest || "").trim();
  if (trimmed && trimmed !== lessonSlug) aliases.add(trimmed);
  const suffix = lessonSlug.match(/-([^-/]+)$/);
  if (suffix?.[1]) aliases.add(suffix[1]);
  return [...aliases];
}

for (const route of getAcademyRouteCatalog().lessons) {
  for (const alias of lessonUrlAliases(route.lesson)) {
    lessonMap[`${route.grade}/${route.subject}/${route.module}/${alias}`] =
      route.lesson;
  }
}

fs.writeFileSync(
  path.join(process.cwd(), "generated", "academy-lesson-map.json"),
  JSON.stringify(lessonMap),
  "utf8",
);

console.log(
  `Wrote ${written} subject index manifest(s), ${Object.keys(moduleMap).length} module map entries, and ${Object.keys(lessonMap).length} lesson aliases.`,
);