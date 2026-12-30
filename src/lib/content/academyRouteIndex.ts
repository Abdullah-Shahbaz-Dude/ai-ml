import { isNationalBoardReader } from "./academicReader";
import {
  academyExists,
  academyReadUtf8Sync,
  academyReaddirSync,
} from "@/lib/content/academyPaths";
import { hasAuthoredQuestionSolution } from "./academySolutionStatus";
import { isAcademyAuxiliaryMdx } from "@/lib/content/academy";
import { ACADEMY_TRACKS, type AcademyTrackId } from "@/lib/content/academyTracks";
import {
  getAcademyGradeMeta,
  normalizeAcademyGrade,
} from "@/lib/content/academyMetadata";

type QuestionsManifest = {
  questions?: Array<{
    number: number;
    parts?: Array<{ label: string; text?: string }>;
  }>;
};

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

function listGradeDirs(): string[] {
  if (!academyExists()) return [];
  return academyReaddirSync()
    .filter((e) => e.isDirectory() && !e.name.startsWith("."))
    .map((e) => e.name);
}

function listSubjectDirs(grade: string): string[] {
  if (!academyExists(grade)) return [];
  return academyReaddirSync(grade)
    .filter((e) => e.isDirectory() && !e.name.startsWith("."))
    .map((e) => e.name);
}

function readQuestionsManifest(
  grade: string,
  subject: string,
  unitName: string,
  lessonSlug: string,
): QuestionsManifest | null {
  if (!academyExists(grade, subject, unitName, `${lessonSlug}.questions.json`)) {
    return null;
  }
  try {
    return JSON.parse(
      academyReadUtf8Sync(grade, subject, unitName, `${lessonSlug}.questions.json`),
    ) as QuestionsManifest;
  } catch {
    return null;
  }
}

function partSlugForLabel(label: string): string {
  const labelRaw = String(label ?? "").trim();
  const numeric = Number(labelRaw);
  if (Number.isFinite(numeric) && numeric > 0) {
    return `p${numeric}`;
  }
  const romanMap: Record<string, number> = {
    I: 1,
    V: 5,
    X: 10,
    L: 50,
    C: 100,
    D: 500,
    M: 1000,
  };
  const upper = labelRaw.toUpperCase();
  if (/^[IVXLCDM]+$/.test(upper)) {
    let total = 0;
    for (let i = 0; i < upper.length; i++) {
      const cur = romanMap[upper[i]] ?? 0;
      const next = i + 1 < upper.length ? romanMap[upper[i + 1]] ?? 0 : 0;
      if (next > cur) total -= cur;
      else total += cur;
    }
    if (total > 0) return `p${total}`;
  }
  return `p${encodeURIComponent(labelRaw.toLowerCase())}`;
}

export type AcademyLessonRouteParam = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
};

export type AcademyQuestionLegacyParam = AcademyLessonRouteParam & {
  q: string;
};

export type AcademyQuestionSlugParam = AcademyLessonRouteParam & {
  qSlug: string;
};

export type AcademyQuestionPartLegacyParam = AcademyQuestionLegacyParam & {
  part: string;
};

export type AcademyQuestionPartSlugParam = AcademyQuestionSlugParam & {
  pSlug: string;
};

export type AcademyRouteCatalog = {
  gradeSubject: Array<{ grade: string; subject: string }>;
  gradeSubjectShortcut: Array<{ grade: string }>;
  lessons: AcademyLessonRouteParam[];
  questionsLegacy: AcademyQuestionLegacyParam[];
  questionsLegacyTheory: AcademyQuestionLegacyParam[];
  questionsLegacyParts: AcademyQuestionPartLegacyParam[];
  questionsSlug: AcademyQuestionSlugParam[];
  questionsSlugTheory: AcademyQuestionSlugParam[];
  questionsSlugParts: AcademyQuestionPartSlugParam[];
  trackSubjects: Array<{ trackId: AcademyTrackId; subject: string }>;
  trackLessons: Array<{ trackId: AcademyTrackId; subject: string; module: string; lesson: string }>;
};

let catalogCache: AcademyRouteCatalog | null = null;

function buildAcademyRouteCatalog(): AcademyRouteCatalog {
  const gradeSubject: AcademyRouteCatalog["gradeSubject"] = [];
  const gradeSubjectShortcut: AcademyRouteCatalog["gradeSubjectShortcut"] = [];
  const lessons: AcademyLessonRouteParam[] = [];
  const questionsLegacy: AcademyQuestionLegacyParam[] = [];
  const questionsLegacyTheory: AcademyQuestionLegacyParam[] = [];
  const questionsLegacyParts: AcademyQuestionPartLegacyParam[] = [];
  const questionsSlug: AcademyQuestionSlugParam[] = [];
  const questionsSlugTheory: AcademyQuestionSlugParam[] = [];
  const questionsSlugParts: AcademyQuestionPartSlugParam[] = [];

  const shortcutGrades = new Set<string>();

  for (const grade of listGradeDirs()) {
    const normalizedGrade = normalizeAcademyGrade(grade);
    if (getAcademyGradeMeta(grade) && academyExists(grade)) {
      shortcutGrades.add(normalizedGrade);
    }

    for (const subject of listSubjectDirs(grade)) {
      if (!academyExists(grade, subject)) continue;

      gradeSubject.push({ grade, subject });

      const unitEntries = academyReaddirSync(grade, subject).filter(
        (e) => e.isDirectory() && !e.name.startsWith("."),
      );
      const hasNumberedUnits = unitEntries.some(
        (e) => parseNumericPrefix(e.name).num !== undefined,
      );

      for (const unit of unitEntries) {
        const { num: moduleNum } = parseNumericPrefix(unit.name);
        if (hasNumberedUnits && typeof moduleNum !== "number") continue;

        const moduleUrl = moduleUrlSlugFromDisk(unit.name);
        const lessonFiles = academyReaddirSync(grade, subject, unit.name).filter(
          (f) =>
            f.isFile() &&
            f.name.endsWith(".mdx") &&
            (!isAcademyAuxiliaryMdx(f.name) || ((subject === "physics" || subject === "computer") && isNationalBoardReader(grade, subject, unit.name) && f.name.startsWith("questions-"))),
        );

        for (const file of lessonFiles) {
          const lessonSlug = file.name.replace(/\.mdx?$/, "");
          const route: AcademyLessonRouteParam = {
            grade,
            subject,
            module: moduleUrl,
            lesson: lessonSlug,
          };

          const manifest = readQuestionsManifest(
            grade,
            subject,
            unit.name,
            lessonSlug,
          );
          const questionNumbers = [...new Set((manifest?.questions ?? [])
            .map((q) => q.number)
            .filter((n): n is number => Number.isInteger(n) && n > 0))];

          // Chapter-end question groups are auxiliary to the theory outline,
          // but their real manifests are used by Practice and direct question links.
          // Register canonical group/question URLs only: do not expand every
          // MCQ option into a separate page or generate legacy aliases.
          if (lessonSlug.startsWith("questions-")) {
            const publishedNumbers = questionNumbers.filter(qNum => {
              const path = [grade, subject, unit.name, lessonSlug, `q${qNum}`, "solution.mdx"];
              return academyExists(...path) && hasAuthoredQuestionSolution(academyReadUtf8Sync(...path));
            });
            if (publishedNumbers.length === 0) continue;
            lessons.push(route);
            for (const qNum of publishedNumbers) {
              questionsSlug.push({ ...route, qSlug: `q${qNum}` });
            }
            continue;
          }

          lessons.push(route);

          for (const qNum of questionNumbers) {
            const qStr = String(qNum);
            const qSlug = `q${qNum}`;
            const base = { grade, subject, module: moduleUrl, lesson: lessonSlug };

            questionsLegacy.push({ ...base, q: qStr });
            questionsLegacyTheory.push({ ...base, q: qStr });
            questionsSlug.push({ ...base, qSlug });
            questionsSlugTheory.push({ ...base, qSlug });

            const question = manifest?.questions?.find((x) => x.number === qNum);
            const parts = [...(question?.parts ?? [])];
            // Preserve a previous published extra-practice URL, without
            // adding an eighth part to the corrected printed exercise.
            if (grade === "11th" && subject === "math" && moduleUrl === "complex-numbers" &&
              lessonSlug === "exercise-1-5" && qNum === 2 && !parts.some(p => p.label.toLowerCase() === "viii") &&
              academyExists(grade, subject, unit.name, lessonSlug, "q2", "p-viii.mdx") &&
              hasAuthoredQuestionSolution(academyReadUtf8Sync(grade, subject, unit.name, lessonSlug, "q2", "p-viii.mdx"))) {
              parts.push({ label: "viii" });
            }
            for (const p of parts) {
              const partLabel = String(p.label ?? "").trim().toLowerCase();
              if (!partLabel) continue;
              questionsLegacyParts.push({ ...base, q: qStr, part: partLabel });
              const canonicalPartSlug = partSlugForLabel(p.label);
              questionsSlugParts.push({
                ...base,
                qSlug,
                pSlug: canonicalPartSlug,
              });
              // Retain the original letter-based URLs that older route
              // catalogs generated, while also serving the numeric links used
              // by the exercise and part navigation components.
              const legacyPartSlug = `p${encodeURIComponent(partLabel)}`;
              if (legacyPartSlug !== canonicalPartSlug) {
                questionsSlugParts.push({
                  ...base,
                  qSlug,
                  pSlug: legacyPartSlug,
                });
              }
            }
          }
        }
      }
    }
  }

  const trackSubjects: AcademyRouteCatalog["trackSubjects"] = [];
  const trackLessons: AcademyRouteCatalog["trackLessons"] = [];

  for (const trackId of Object.keys(ACADEMY_TRACKS) as AcademyTrackId[]) {
    const track = ACADEMY_TRACKS[trackId];
    for (const subj of track.subjects) {
      trackSubjects.push({ trackId, subject: subj.slug });
      if (!academyExists(track.grade, subj.slug)) continue;

      const unitEntries = academyReaddirSync(track.grade, subj.slug).filter(
        (e) => e.isDirectory() && !e.name.startsWith("."),
      );
      const hasNumberedUnits = unitEntries.some(
        (e) => parseNumericPrefix(e.name).num !== undefined,
      );

      for (const unit of unitEntries) {
        const { num: moduleNum } = parseNumericPrefix(unit.name);
        if (hasNumberedUnits && typeof moduleNum !== "number") continue;

        const moduleUrl = moduleUrlSlugFromDisk(unit.name);
        const lessonFiles = academyReaddirSync(
          track.grade,
          subj.slug,
          unit.name,
        ).filter(
          (f) =>
            f.isFile() &&
            f.name.endsWith(".mdx") &&
            !isAcademyAuxiliaryMdx(f.name),
        );

        for (const file of lessonFiles) {
          const lessonSlug = file.name.replace(/\.mdx?$/, "");
          trackLessons.push({
            trackId,
            subject: subj.slug,
            module: moduleUrl,
            lesson: lessonSlug,
          });
        }
      }
    }
  }

  // Dedupe shortcut grades
  const uniqueShortcut = Array.from(shortcutGrades).map((grade) => ({ grade }));

  return {
    gradeSubject,
    gradeSubjectShortcut: uniqueShortcut,
    lessons,
    questionsLegacy,
    questionsLegacyTheory,
    questionsLegacyParts,
    questionsSlug,
    questionsSlugTheory,
    questionsSlugParts,
    trackSubjects,
    trackLessons,
  };
}

export function getAcademyRouteCatalog(): AcademyRouteCatalog {
  if (!catalogCache) {
    catalogCache = buildAcademyRouteCatalog();
  }
  return catalogCache;
}

export function generateAcademyGradeSubjectParams() {
  return getAcademyRouteCatalog().gradeSubject;
}

export function generateAcademyLessonParams() {
  return getAcademyRouteCatalog().lessons;
}

export function generateAcademyQuestionLegacyParams() {
  return getAcademyRouteCatalog().questionsLegacy;
}

export function generateAcademyQuestionLegacyTheoryParams() {
  return getAcademyRouteCatalog().questionsLegacyTheory;
}

export function generateAcademyQuestionLegacyPartParams() {
  return getAcademyRouteCatalog().questionsLegacyParts;
}

export function generateAcademyQuestionSlugParams() {
  return getAcademyRouteCatalog().questionsSlug;
}

export function generateAcademyQuestionSlugTheoryParams() {
  return getAcademyRouteCatalog().questionsSlugTheory;
}

export function generateAcademyQuestionSlugPartParams() {
  return getAcademyRouteCatalog().questionsSlugParts;
}

export function generateTrackLessonParams(trackId: AcademyTrackId) {
  return getAcademyRouteCatalog().trackLessons.filter((r) => r.trackId === trackId);
}

export function generateTrackSubjectParams(trackId: AcademyTrackId) {
  return getAcademyRouteCatalog().trackSubjects
    .filter((r) => r.trackId === trackId)
    .map(({ subject }) => ({ subject }));
}

export function generateAcademyGradeShortcutParams() {
  return getAcademyRouteCatalog().gradeSubjectShortcut;
}