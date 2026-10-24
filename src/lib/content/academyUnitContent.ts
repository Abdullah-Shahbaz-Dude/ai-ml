import fs from "node:fs/promises";
import { academyAbs } from "./academyPaths";
import type { ExerciseQuestion } from "@/app/academy/components/exerciseQuestions";

export type AcademyWorkedExample = {
  id: string;
  title: string;
  statement: string;
  solution?: string;
  fullMarkdown: string;
};

/**
 * Extracts worked examples from markdown text (e.g. `#### Example 1`, `### Example 2.1`).
 */
export function extractExamplesFromMarkdown(
  markdown: string,
): AcademyWorkedExample[] {
  if (!markdown) return [];

  const lines = markdown.split("\n");
  const rawExamples: Array<{
    id: string;
    title: string;
    lines: string[];
  }> = [];

  let current: { id: string; title: string; lines: string[] } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/^#{2,4}\s+Example\s*([\d\.\w]*)(.*)$/i);

    if (match) {
      if (current) rawExamples.push(current);
      const exNum = match[1] || String(rawExamples.length + 1);
      const rest = match[2] ? match[2].replace(/^[:\s\-]+/, "").trim() : "";
      const cleanId = `example-${exNum.replace(/\./g, "-") || rawExamples.length + 1}`;
      current = {
        id: cleanId,
        title: rest ? `Example ${exNum}: ${rest}` : `Example ${exNum}`,
        lines: [],
      };
      continue;
    }

    if (current) {
      // If a major heading starts (H1, H2, or H3 that isn't a sub-example), end the current example
      if (/^#{1,3}\s+/.test(line) && !/^#{1,3}\s+Example/i.test(line)) {
        rawExamples.push(current);
        current = null;
      } else {
        current.lines.push(line);
      }
    }
  }

  if (current) rawExamples.push(current);

  return rawExamples.map((ex) => {
    const text = ex.lines.join("\n").trim();
    // Split into statement and solution if **Solution** exists
    const solMatch = text.match(/\*\*(Solution|Proof)\*\*([\s\S]*)$/i);
    if (solMatch && solMatch.index !== undefined) {
      const statement = text.slice(0, solMatch.index).trim();
      const solution = solMatch[2].trim();
      return {
        id: ex.id,
        title: ex.title,
        statement,
        solution,
        fullMarkdown: text,
      };
    }

    return {
      id: ex.id,
      title: ex.title,
      statement: text,
      fullMarkdown: text,
    };
  });
}

export type AssociatedExerciseResult = {
  exerciseSlug: string | null;
  questions: ExerciseQuestion[] | null;
  exerciseMarkdown: string | null;
};

/**
 * Resolves the associated exercise questions and markdown for a given lesson topic.
 */
export async function resolveAssociatedExercise(
  unitDirAbs: string,
  lessonSlug: string,
  subject: string,
): Promise<AssociatedExerciseResult> {
  const result: AssociatedExerciseResult = {
    exerciseSlug: null,
    questions: null,
    exerciseMarkdown: null,
  };

  // Case 1: The lesson itself is directly an exercise (e.g. exercise-1-1 or questions-multiple-choice)
  const isDirectExercise =
    lessonSlug.startsWith("exercise-") ||
    lessonSlug.startsWith("questions-") ||
    lessonSlug.startsWith("review-exercise");

  let candidateSlugs: string[] = [];

  if (isDirectExercise) {
    candidateSlugs.push(lessonSlug);
  } else {
    // Case 2: Math topic (e.g. 1-1-complex-numbers -> exercise-1-1)
    const mathMatch = lessonSlug.match(/^(\d+)-(\d+)(?:-.*)?$/);
    if (mathMatch) {
      candidateSlugs.push(`exercise-${mathMatch[1]}-${mathMatch[2]}`);
    }

    // Case 3: Physics / Computer Science common question files
    if (subject === "physics" || subject === "computer") {
      candidateSlugs.push(
        "questions-multiple-choice",
        "questions-short-answer",
        "questions-numerical-problems",
        "questions-constructed-response",
        "questions-long",
        "questions-comprehensive",
      );
    }
  }

  // Search candidate exercise slugs
  for (const slug of candidateSlugs) {
    const qPath = `${unitDirAbs}/${slug}.questions.json`;
    const mdxPath = `${unitDirAbs}/${slug}.mdx`;

    try {
      const qRaw = await fs.readFile(qPath, "utf8");
      const parsed = JSON.parse(qRaw) as { questions?: ExerciseQuestion[] };
      if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        result.exerciseSlug = slug;

        // Load solutions and theory for each question and its parts
        const loadedQuestions = await Promise.all(
          parsed.questions.map(async (q) => {
            const possibleQDirs = [
              `${unitDirAbs}/${slug}/q${q.number}`,
              `${unitDirAbs}/${lessonSlug}/q${q.number}`,
            ];

            let solutionMarkdown: string | undefined = undefined;
            let theoryMarkdown: string | undefined = undefined;
            let matchedQDir: string | null = null;

            for (const qDir of possibleQDirs) {
              try {
                const solRaw = await fs.readFile(`${qDir}/solution.mdx`, "utf8");
                const cleanSol = solRaw.replace(/^---[\s\S]*?---\s*/m, "").trim();
                if (cleanSol) {
                  solutionMarkdown = cleanSol;
                  matchedQDir = qDir;
                  break;
                }
              } catch {
                // ignore
              }
            }

            if (!matchedQDir && possibleQDirs[0]) {
              matchedQDir = possibleQDirs[0];
            }

            if (matchedQDir) {
              try {
                const thRaw = await fs.readFile(`${matchedQDir}/theory.mdx`, "utf8");
                const cleanTh = thRaw.replace(/^---[\s\S]*?---\s*/m, "").trim();
                if (cleanTh) {
                  theoryMarkdown = cleanTh;
                }
              } catch {
                // ignore
              }
            }

            let loadedParts = q.parts;
            if (Array.isArray(q.parts) && q.parts.length > 0) {
              loadedParts = await Promise.all(
                q.parts.map(async (p) => {
                  if (!matchedQDir) return p;
                  const labelRaw = String(p.label ?? "").trim().toLowerCase();
                  const cleanLabel = labelRaw.replace(/[^a-z0-9]/g, "");

                  const candidatePartFiles = [
                    `${matchedQDir}/p-${labelRaw}.mdx`,
                    `${matchedQDir}/p-${cleanLabel}.mdx`,
                    `${matchedQDir}/${labelRaw}.mdx`,
                    `${matchedQDir}/${cleanLabel}.mdx`,
                  ];

                  let partSolution: string | undefined = undefined;
                  for (const pFile of candidatePartFiles) {
                    try {
                      const pRaw = await fs.readFile(pFile, "utf8");
                      const cleanP = pRaw.replace(/^---[\s\S]*?---\s*/m, "").trim();
                      if (cleanP) {
                        partSolution = cleanP;
                        break;
                      }
                    } catch {
                      // ignore
                    }
                  }

                  return {
                    ...p,
                    solutionMarkdown: partSolution || solutionMarkdown,
                  };
                })
              );
            }

            return {
              ...q,
              parts: loadedParts,
              solutionMarkdown,
              theoryMarkdown,
            };
          })
        );

        result.questions = loadedQuestions;
      }
    } catch {
      // ignore
    }

    try {
      const mdRaw = await fs.readFile(mdxPath, "utf8");
      const cleanMd = mdRaw.replace(/^---[\s\S]*?---\s*/m, "");
      if (cleanMd.trim()) {
        if (!result.exerciseSlug) result.exerciseSlug = slug;
        result.exerciseMarkdown = cleanMd;
      }
    } catch {
      // ignore
    }

    if (result.questions || result.exerciseMarkdown) {
      break;
    }
  }

  return result;
}

/**
 * If the current topic is an exercise (e.g. exercise-1-1), finds the corresponding theory lesson slug.
 */
export function resolveAssociatedTheorySlug(
  exerciseSlug: string,
  availableSlugs: string[],
): string | null {
  const match = exerciseSlug.match(/^exercise-(\d+)-(\d+)$/);
  if (!match) return null;

  const prefix = `${match[1]}-${match[2]}-`;
  const found = availableSlugs.find((s) => s.startsWith(prefix));
  return found || null;
}
