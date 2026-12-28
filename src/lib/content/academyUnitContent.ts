import { academyTryReadUtf8 } from "./academyPaths";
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

  const seenIds = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/^#{2,4}\s+Examples?\s*([\d\.\-\u2013\u2014]*)(.*)$/i);

    if (match) {
      if (current) rawExamples.push(current);
      let exNum = match[1]?.trim() || "";
      if (!exNum) {
        // Try extracting numbers from the rest if any
        const numInRest = match[2]?.match(/\d+([\.\-\u2013\u2014]\d+)?/);
        exNum = numInRest ? numInRest[0] : String(rawExamples.length + 1);
      }
      const rest = match[2] ? match[2].replace(/^[:\s\-]+/, "").trim() : "";
      let cleanId = `example-${exNum.replace(/[\.\u2013\u2014]/g, "-") || rawExamples.length + 1}`;
      if (seenIds.has(cleanId)) {
        cleanId = `${cleanId}-${rawExamples.length + 1}`;
      }
      seenIds.add(cleanId);

      current = {
        id: cleanId,
        title: rest && !rest.startsWith("(") ? `Example ${exNum}: ${rest}` : `Example ${exNum}${rest ? ` ${rest}` : ""}`,
        lines: [],
      };
      continue;
    }

    if (current) {
      // If a major heading starts (H1, H2, or H3 that isn't a sub-example), end the current example
      // Lesson callouts (common mistake, check yourself, animation idea, key takeaways) also end it
      const isCallout = /^>\s*(\*\*Key takeaways\*\*|💡|✅|🎬)/.test(line);
      if (isCallout || (/^#{1,3}\s+/.test(line) && !/^#{1,3}\s+Example/i.test(line))) {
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

const associatedExerciseCache = new Map<string, Promise<AssociatedExerciseResult>>();

function stripFrontmatterTrim(raw: string): string {
  return raw.replace(/^---[\s\S]*?---\s*/m, "").trim();
}

async function readFirstNonEmptyMdx(
  segmentLists: ReadonlyArray<readonly string[]>,
): Promise<string | undefined> {
  for (const segments of segmentLists) {
    const raw = await academyTryReadUtf8(...segments);
    if (!raw) continue;
    const clean = stripFrontmatterTrim(raw);
    if (clean) return clean;
  }
  return undefined;
}

/**
 * Resolves the associated exercise questions and markdown for a given lesson topic.
 */
export async function resolveAssociatedExercise(
  grade: string,
  subject: string,
  moduleDir: string,
  lessonSlug: string,
  preloadedLessonRaw?: string,
): Promise<AssociatedExerciseResult> {
  if (process.env.NODE_ENV === "production") {
    const cacheKey = `${grade}/${subject}/${moduleDir}/${lessonSlug}`;
    const cached = associatedExerciseCache.get(cacheKey);
    if (cached) return cached;
    const pending = resolveAssociatedExerciseUncached(
      grade,
      subject,
      moduleDir,
      lessonSlug,
      preloadedLessonRaw,
    );
    associatedExerciseCache.set(cacheKey, pending);
    return pending;
  }

  return resolveAssociatedExerciseUncached(
    grade,
    subject,
    moduleDir,
    lessonSlug,
    preloadedLessonRaw,
  );
}

async function resolveAssociatedExerciseUncached(
  grade: string,
  subject: string,
  moduleDir: string,
  lessonSlug: string,
  preloadedLessonRaw?: string,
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

  const candidateSlugs: string[] = [];

  if (isDirectExercise) {
    candidateSlugs.push(lessonSlug);
  } else {
    // Check if the lesson file has an explicit exercise setting in its frontmatter
    let explicitExercise: string | boolean | undefined = undefined;
    const lessonRaw =
      preloadedLessonRaw ??
      (await academyTryReadUtf8(grade, subject, moduleDir, `${lessonSlug}.mdx`));
    if (lessonRaw) {
      const match = lessonRaw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (match) {
        const exMatch = match[1].match(/^exercise:\s*(.+)$/m);
        if (exMatch) {
          const val = exMatch[1].trim().replace(/^['"]|['"]$/g, "");
          if (val === "false" || val === "null" || val === "none") {
            explicitExercise = false;
          } else {
            explicitExercise = val;
          }
        }
      }
    }

    if (explicitExercise === false) {
      return result; // explicitly has no exercise
    }

    if (typeof explicitExercise === "string" && explicitExercise.length > 0) {
      const cleanSlug = explicitExercise.replace(/\.questions\.json$/, "").replace(/\.mdx$/, "");
      candidateSlugs.push(cleanSlug);
    } else {
      // Case 2: Math topic (e.g. 1-1-complex-numbers -> exercise-1-1)
      const mathMatch = lessonSlug.match(/^(\d+)-(\d+)(?:-.*)?$/);
      if (mathMatch) {
        candidateSlugs.push(`exercise-${mathMatch[1]}-${mathMatch[2]}`);
      }

      // Case 3: chapter-level question files (Physics, Computer Science, Python, …)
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
    const qRaw = await academyTryReadUtf8(
      grade,
      subject,
      moduleDir,
      `${slug}.questions.json`,
    );
    if (qRaw) {
      try {
        const parsed = JSON.parse(qRaw) as { questions?: ExerciseQuestion[] };
        if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          result.exerciseSlug = slug;

          // Load solutions and theory for each question and its parts
          const loadedQuestions = await Promise.all(
            parsed.questions.map(async (q) => {
              const possibleQDirs: Array<readonly [string, string]> = [
                [slug, `q${q.number}`],
                ...(lessonSlug !== slug
                  ? [[lessonSlug, `q${q.number}`] as const]
                  : []),
              ];

              let solutionMarkdown: string | undefined = undefined;
              let matchedQDir: readonly [string, string] | null = null;

              for (const qDir of possibleQDirs) {
                const solRaw = await academyTryReadUtf8(
                  grade,
                  subject,
                  moduleDir,
                  qDir[0],
                  qDir[1],
                  "solution.mdx",
                );
                if (!solRaw) continue;
                const cleanSol = stripFrontmatterTrim(solRaw);
                if (cleanSol) {
                  solutionMarkdown = cleanSol;
                  matchedQDir = qDir;
                  break;
                }
              }

              if (!matchedQDir && possibleQDirs[0]) {
                matchedQDir = possibleQDirs[0];
              }

              let theoryMarkdown: string | undefined = undefined;
              let explanationMarkdown: string | undefined = undefined;

              if (matchedQDir) {
                const [thRaw, expRaw] = await Promise.all([
                  academyTryReadUtf8(
                    grade,
                    subject,
                    moduleDir,
                    matchedQDir[0],
                    matchedQDir[1],
                    "theory.mdx",
                  ),
                  academyTryReadUtf8(
                    grade,
                    subject,
                    moduleDir,
                    matchedQDir[0],
                    matchedQDir[1],
                    "explanation.mdx",
                  ),
                ]);
                if (thRaw) {
                  const cleanTh = stripFrontmatterTrim(thRaw);
                  if (cleanTh) theoryMarkdown = cleanTh;
                }
                if (expRaw) {
                  const cleanExp = stripFrontmatterTrim(expRaw);
                  if (cleanExp) explanationMarkdown = cleanExp;
                }
              }

              let loadedParts = q.parts;
              if (Array.isArray(q.parts) && q.parts.length > 0 && matchedQDir) {
                const qDir = matchedQDir;
                loadedParts = await Promise.all(
                  q.parts.map(async (p) => {
                    const labelRaw = String(p.label ?? "").trim().toLowerCase();
                    const cleanLabel = labelRaw.replace(/[^a-z0-9]/g, "");

                    const candidatePartFiles: Array<readonly string[]> = [
                      [grade, subject, moduleDir, qDir[0], qDir[1], `p-${labelRaw}.mdx`],
                      ...(cleanLabel && cleanLabel !== labelRaw
                        ? [[grade, subject, moduleDir, qDir[0], qDir[1], `p-${cleanLabel}.mdx`]]
                        : []),
                      [grade, subject, moduleDir, qDir[0], qDir[1], `${labelRaw}.mdx`],
                      ...(cleanLabel && cleanLabel !== labelRaw
                        ? [[grade, subject, moduleDir, qDir[0], qDir[1], `${cleanLabel}.mdx`]]
                        : []),
                    ];

                    const candidatePartExpFiles: Array<readonly string[]> = [
                      [grade, subject, moduleDir, qDir[0], qDir[1], `p-${labelRaw}-explanation.mdx`],
                      ...(cleanLabel && cleanLabel !== labelRaw
                        ? [[grade, subject, moduleDir, qDir[0], qDir[1], `p-${cleanLabel}-explanation.mdx`]]
                        : []),
                      [grade, subject, moduleDir, qDir[0], qDir[1], `${labelRaw}-explanation.mdx`],
                      ...(cleanLabel && cleanLabel !== labelRaw
                        ? [[grade, subject, moduleDir, qDir[0], qDir[1], `${cleanLabel}-explanation.mdx`]]
                        : []),
                    ];

                    const [partSolution, partExplanation] = await Promise.all([
                      readFirstNonEmptyMdx(candidatePartFiles),
                      readFirstNonEmptyMdx(candidatePartExpFiles),
                    ]);

                    return {
                      ...p,
                      solutionMarkdown: partSolution || solutionMarkdown,
                      explanationMarkdown: partExplanation || explanationMarkdown,
                    };
                  }),
                );
              }

              return {
                ...q,
                parts: loadedParts,
                solutionMarkdown,
                theoryMarkdown,
                explanationMarkdown,
              };
            }),
          );

          result.questions = loadedQuestions;
        }
      } catch {
        // ignore invalid JSON
      }
    }

    const mdRaw = await academyTryReadUtf8(
      grade,
      subject,
      moduleDir,
      `${slug}.mdx`,
    );
    if (mdRaw) {
      const cleanMd = mdRaw.replace(/^---[\s\S]*?---\s*/m, "");
      if (cleanMd.trim()) {
        if (!result.exerciseSlug) result.exerciseSlug = slug;
        result.exerciseMarkdown = cleanMd;
      }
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

export type SubtopicMetadata = {
  id: string;
  title: string;
  headingLevel: number;
  markdown: string;
  exampleIds: string[];
  questionNumbers: number[];
  interactiveLabId?: string;
};

const STOP_WORDS = new Set([
  "the", "and", "of", "in", "a", "an", "on", "to", "is", "are", "for", "with",
  "by", "as", "at", "from", "each", "find", "show", "prove", "evaluate",
  "following", "where", "then", "which", "write", "all", "form", "part", "parts",
  "unit", "let", "that", "this", "also", "into", "over", "such", "than", "number",
  "numbers", "case", "cases"
]);

/**
 * Parses markdown into granular subtopics, mapping relevant worked examples,
 * textbook exercise questions, and interactive STEM labs to each subtopic.
 */
export function parseSubtopicsFromMarkdown(
  markdown: string,
  exerciseQuestions?: ExerciseQuestion[] | null,
  allExamples?: AcademyWorkedExample[],
  subject?: string,
): SubtopicMetadata[] {
  if (!markdown) return [];

  const lines = markdown.split("\n");
  const rawSections: Array<{
    title: string;
    level: number;
    lines: string[];
  }> = [];

  let current: { title: string; level: number; lines: string[] } | null = null;
  let preambleLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Match ## or ### headings, ignoring example headers
    const headingMatch = line.match(/^(#{2,3})\s+(.+)$/);
    const isExampleHeading = /^#{2,4}\s+Example/i.test(line);

    if (headingMatch && !isExampleHeading) {
      if (current) {
        rawSections.push(current);
      }
      const level = headingMatch[1].length;
      const title = headingMatch[2].trim();
      current = {
        title,
        level,
        lines: [line],
      };
    } else {
      if (current) {
        current.lines.push(line);
      } else {
        preambleLines.push(line);
      }
    }
  }

  if (current) {
    rawSections.push(current);
  }

  // If there are preamble lines before the first heading, attach them to the first section
  if (preambleLines.length > 0) {
    const cleanPreamble = preambleLines.join("\n").trim();
    if (cleanPreamble) {
      if (rawSections.length > 0) {
        rawSections[0].lines = [...preambleLines, ...rawSections[0].lines];
      } else {
        rawSections.push({
          title: "Overview",
          level: 2,
          lines: preambleLines,
        });
      }
    }
  }

  if (rawSections.length === 0) {
    return [
      {
        id: "overview",
        title: "Overview",
        headingLevel: 2,
        markdown,
        exampleIds: (allExamples || []).map((e) => e.id),
        questionNumbers: (exerciseQuestions || []).map((q) => q.number),
      },
    ];
  }

  return rawSections.map((sec, idx) => {
    const sectionText = sec.lines.join("\n").trim();
    const cleanId =
      sec.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `subtopic-${idx + 1}`;

    // 1. Map worked examples inside this section
    const exampleIds: string[] = [];
    if (allExamples) {
      for (const ex of allExamples) {
        if (
          sectionText.includes(ex.title) ||
          (ex.statement && sectionText.includes(ex.statement.slice(0, 30)))
        ) {
          exampleIds.push(ex.id);
        }
      }
    }

    // 2. Extract keywords for question association
    const titleTokens = sec.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

    const sectionWords = sectionText
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w));

    const wordFrequency: Record<string, number> = {};
    for (const w of sectionWords) {
      wordFrequency[w] = (wordFrequency[w] || 0) + 1;
    }
    // High-frequency distinctive words in this subtopic
    const distinctiveWords = Object.keys(wordFrequency)
      .sort((a, b) => wordFrequency[b] - wordFrequency[a])
      .slice(0, 15);

    const questionNumbers: number[] = [];
    if (exerciseQuestions && exerciseQuestions.length > 0) {
      for (const q of exerciseQuestions) {
        const qContent = [
          q.statement,
          ...(q.parts || []).map((p) => p.text),
          q.theoryMarkdown || "",
        ]
          .join(" ")
          .toLowerCase();

        // Check if question statement contains key title tokens or distinctive words
        const hasTitleMatch = titleTokens.some((token) =>
          qContent.includes(token),
        );
        const matchCount = distinctiveWords.filter((dw) =>
          qContent.includes(dw),
        ).length;

        if (hasTitleMatch || matchCount >= 2) {
          questionNumbers.push(q.number);
        }
      }
    }

    // 3. Interactive STEM Lab Association
    let interactiveLabId: string | undefined = undefined;
    const lowerSec = (sec.title + " " + sectionText).toLowerCase();

    if (lowerSec.includes("argand") || lowerSec.includes("complex plane")) {
      interactiveLabId = "ArgandPlaneLab";
    } else if (
      lowerSec.includes("vector projection") ||
      (lowerSec.includes("vector") && lowerSec.includes("dot product"))
    ) {
      interactiveLabId = "VectorProjectionLab";
    } else if (
      lowerSec.includes("matrix") ||
      lowerSec.includes("determinant") ||
      lowerSec.includes("transformation")
    ) {
      interactiveLabId = "MatrixTransformLab";
    } else if (
      lowerSec.includes("tangent") ||
      lowerSec.includes("derivative") ||
      lowerSec.includes("differentiation")
    ) {
      interactiveLabId = "CalculusTangentLab";
    } else if (
      lowerSec.includes("riemann") ||
      lowerSec.includes("integral") ||
      lowerSec.includes("integration")
    ) {
      interactiveLabId = "RiemannIntegralLab";
    } else if (
      lowerSec.includes("projectile") ||
      lowerSec.includes("kinematics") ||
      lowerSec.includes("trajectory")
    ) {
      interactiveLabId = "KinematicsSimulator";
    } else if (
      lowerSec.includes("wave optics") ||
      lowerSec.includes("interference") ||
      lowerSec.includes("diffraction")
    ) {
      interactiveLabId = "WaveOpticsLab";
    } else if (
      lowerSec.includes("electromagnetism") ||
      lowerSec.includes("magnetic field") ||
      lowerSec.includes("lorentz")
    ) {
      interactiveLabId = "ElectromagnetismLab";
    } else if (
      lowerSec.includes("reaction rate") ||
      lowerSec.includes("chemical kinetics")
    ) {
      interactiveLabId = "ChemicalKineticsLab";
    } else if (
      lowerSec.includes("mendel") ||
      lowerSec.includes("genetics") ||
      lowerSec.includes("allele")
    ) {
      interactiveLabId = "MendelianGeneticsLab";
    } else if (
      lowerSec.includes("binary tree") ||
      lowerSec.includes("tree traversal")
    ) {
      interactiveLabId = "BinaryTreeLab";
    } else if (
      lowerSec.includes("logic gate") ||
      lowerSec.includes("boolean algebra") ||
      lowerSec.includes("truth table")
    ) {
      interactiveLabId = "LogicCircuitLab";
    }

    return {
      id: cleanId,
      title: sec.title,
      headingLevel: sec.level,
      markdown: sectionText,
      exampleIds,
      questionNumbers,
      interactiveLabId,
    };
  });
}

