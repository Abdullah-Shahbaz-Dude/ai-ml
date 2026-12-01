import { slugifyHeading } from "@/lib/slugifyHeading";
import type { ExerciseQuestion } from "@/app/academy/components/exerciseQuestions";
import type { AcademyWorkedExample } from "@/lib/content/academyUnitContent";

export type SubtopicSection = {
  id: string;
  index: number;
  title: string;
  shortTitle: string;
  level: number;
  content: string;
  explanationContent?: string;
  readTimeMinutes: number;
  exampleIds: string[];
  questionNumbers: number[];
  interactiveLabId?: string;
};

const STOP_WORDS = new Set([
  "the", "and", "of", "in", "a", "an", "on", "to", "is", "are", "for", "with",
  "by", "as", "at", "from", "each", "find", "show", "prove", "evaluate",
  "following", "where", "then", "which", "write", "all", "form", "part", "parts",
  "unit", "let", "that", "this", "also", "into", "over", "such", "than", "number",
  "numbers", "case", "cases", "function", "functions", "given", "value", "values",
  "determine", "calculate", "express", "concept", "definition", "notation", "question",
  "step", "steps", "math", "state", "solve", "about", "line", "type", "types"
]);

/**
 * Clean heading text from markdown formatting, math symbols, and numbering prefixes
 */
function cleanHeadingTitle(raw: string): { title: string; shortTitle: string } {
  let cleaned = raw
    .replace(/^#+\s*/, "")
    .replace(/`/g, "")
    .trim();

  // Remove trailing tags or anchors
  cleaned = cleaned.replace(/\s*\{#[^}]+\}\s*$/, "").trim();

  // Retain the textbook section numbering (e.g. "2.1", "2.1.3", "2.2.2") so titles match the textbook exactly
  const shortTitle = cleaned;

  return { title: cleaned, shortTitle };
}

function calculateReadTime(text: string): number {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 180));
}

function resolveInteractiveLab(title: string, content: string): string | undefined {
  const lower = (title + " " + content).toLowerCase();
  if (lower.includes("argand") || lower.includes("complex plane") || lower.includes("modulus of a complex")) {
    return "ArgandPlaneLab";
  }
  if (lower.includes("vector projection") || (lower.includes("vector") && lower.includes("dot product"))) {
    return "VectorProjectionLab";
  }
  if (lower.includes("matrix") || lower.includes("determinant") || lower.includes("transformation")) {
    return "MatrixTransformLab";
  }
  if (lower.includes("tangent") || lower.includes("derivative") || lower.includes("differentiation")) {
    return "CalculusTangentLab";
  }
  if (lower.includes("riemann") || lower.includes("integral") || lower.includes("integration")) {
    return "RiemannIntegralLab";
  }
  if (lower.includes("projectile") || lower.includes("kinematics") || lower.includes("trajectory")) {
    return "KinematicsSimulator";
  }
  if (lower.includes("wave optics") || lower.includes("interference") || lower.includes("diffraction")) {
    return "WaveOpticsLab";
  }
  if (lower.includes("electromagnetism") || lower.includes("magnetic field") || lower.includes("lorentz")) {
    return "ElectromagnetismLab";
  }
  if (lower.includes("reaction rate") || lower.includes("chemical kinetics")) {
    return "ChemicalKineticsLab";
  }
  if (lower.includes("mendel") || lower.includes("genetics") || lower.includes("allele")) {
    return "MendelianGeneticsLab";
  }
  if (lower.includes("binary tree") || lower.includes("tree traversal")) {
    return "BinaryTreeLab";
  }
  if (lower.includes("logic gate") || lower.includes("boolean algebra") || lower.includes("truth table")) {
    return "LogicCircuitLab";
  }
  return undefined;
}

/**
 * Splits explanation markdown into sections by ## or ### headings
 */
function splitExplanationSections(explanationMarkdown?: string | null): Array<{
  heading: string;
  cleanTitle: string;
  content: string;
}> {
  if (!explanationMarkdown || !explanationMarkdown.trim()) return [];

  const lines = explanationMarkdown.split("\n");
  const rawSections: Array<{ headingLine: string; lines: string[] }> = [];

  let currentHeadingLine = "";
  let currentLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/^(#{2})\s+(.+)$/);

    if (match) {
      if (currentHeadingLine !== "") {
        rawSections.push({
          headingLine: currentHeadingLine,
          lines: currentLines,
        });
      }
      currentHeadingLine = line;
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }

  if (currentHeadingLine !== "") {
    rawSections.push({
      headingLine: currentHeadingLine,
      lines: currentLines,
    });
  }

  return rawSections
    .filter((s) => s.headingLine.trim() !== "")
    .map((sec) => {
      const heading = sec.headingLine.trim();
      const { title } = cleanHeadingTitle(heading || "Overview");
      const content = (sec.headingLine ? `${sec.headingLine}\n\n` : "") + sec.lines.join("\n").trim();
      return {
        heading,
        cleanTitle: title.toLowerCase(),
        content,
      };
    });
}

/**
 * Splits a topic's Markdown/MDX into distinct, bite-sized subtopics based on ## and ### sections,
 * and maps subtopic-specific worked examples, textbook exercise questions, interactive STEM labs,
 * and subtopic explanation content.
 */
export function splitMarkdownSubtopics(
  markdown: string,
  exerciseQuestions?: ExerciseQuestion[] | null,
  allExamples?: AcademyWorkedExample[],
  subject?: string,
  explanationMarkdown?: string | null,
): SubtopicSection[] {
  if (!markdown || !markdown.trim()) return [];

  const lines = markdown.split("\n");
  const rawSections: Array<{
    headingLine: string;
    level: number;
    lines: string[];
  }> = [];

  const preambleLines: string[] = [];
  let currentHeadingLine = "";
  let currentLevel = 2;
  let currentLines: string[] = [];
  let insideCallout = false;
  let insideCode = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Toggle code block state
    if (trimmed.startsWith("```")) {
      insideCode = !insideCode;
      if (currentHeadingLine !== "") {
        currentLines.push(line);
      } else {
        preambleLines.push(line);
      }
      continue;
    }

    // Toggle callout state (::: {.callout-...}, :::note, etc.)
    if (trimmed.startsWith(":::")) {
      if (trimmed === ":::") {
        insideCallout = false;
      } else if (!trimmed.startsWith(":::sim")) {
        insideCallout = true;
      }
      if (currentHeadingLine !== "") {
        currentLines.push(line);
      } else {
        preambleLines.push(line);
      }
      continue;
    }

    if (insideCode || insideCallout) {
      if (currentHeadingLine !== "") {
        currentLines.push(line);
      } else {
        preambleLines.push(line);
      }
      continue;
    }

    // Match top-level ## or ### headings outside callouts and code
    const match = line.match(/^(#{1,3})\s+(.+)$/);
    // Exclude sub-part solution titles or deep exercise labels if any
    const isSubPartHeading = match && /^step-by-step\s+solution/i.test(match[2].trim());

    if (match && !isSubPartHeading) {
      if (currentHeadingLine !== "") {
        rawSections.push({
          headingLine: currentHeadingLine,
          level: currentLevel,
          lines: currentLines,
        });
      }
      currentHeadingLine = line;
      currentLevel = match[1].length;
      currentLines = [];
    } else {
      if (currentHeadingLine !== "") {
        currentLines.push(line);
      } else {
        preambleLines.push(line);
      }
    }
  }

  // Push the final section
  if (currentHeadingLine !== "") {
    rawSections.push({
      headingLine: currentHeadingLine,
      level: currentLevel,
      lines: currentLines,
    });
  }

  // Prepend any preamble lines to the first section so introductory text is never lost
  if (preambleLines.length > 0 && rawSections.length > 0 && preambleLines.some((l) => l.trim() !== "")) {
    rawSections[0].lines = [...preambleLines, ...rawSections[0].lines];
  }

  // Filter out completely empty sections
  const filtered = rawSections.filter(
    (s) => s.headingLine.trim() !== "",
  );

  const explanationSections = splitExplanationSections(explanationMarkdown);

  if (filtered.length <= 1) {
    const { title, shortTitle } = cleanHeadingTitle(filtered[0]?.headingLine || "Overview");
    const labId = resolveInteractiveLab(title, markdown);
    return [
      {
        id: slugifyHeading(title || "overview"),
        index: 0,
        title: title || "Overview",
        shortTitle: shortTitle || "Overview",
        level: 2,
        content: markdown,
        explanationContent: explanationMarkdown || undefined,
        readTimeMinutes: calculateReadTime(markdown),
        exampleIds: (allExamples || []).map((e) => e.id),
        questionNumbers: (exerciseQuestions || []).map((q) => q.number),
        interactiveLabId: labId,
      },
    ];
  }

  const seenIds = new Map<string, number>();

  return filtered.map((sec, idx) => {
    let headingText = sec.headingLine.trim();
    if (!headingText) {
      headingText = "## Overview & Introduction";
    }

    const { title, shortTitle } = cleanHeadingTitle(headingText);
    const baseId = slugifyHeading(title || `section-${idx + 1}`);
    const count = (seenIds.get(baseId) || 0) + 1;
    seenIds.set(baseId, count);
    const id = count === 1 ? baseId : `${baseId}-${count}`;

    // The subtopic content starts with its heading followed by its body lines
    const content = (sec.headingLine ? `${sec.headingLine}\n\n` : "") + sec.lines.join("\n");

    // 1. Map worked examples inside this section
    const exampleIds: string[] = [];
    if (allExamples) {
      for (const ex of allExamples) {
        if (
          content.includes(ex.title) ||
          (ex.statement && content.includes(ex.statement.slice(0, 30)))
        ) {
          exampleIds.push(ex.id);
        }
      }
    }

    // 2. Extract distinctive keywords for question association
    const titleTokens = title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

    const contentWords = content
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w));

    const wordFrequency: Record<string, number> = {};
    for (const w of contentWords) {
      wordFrequency[w] = (wordFrequency[w] || 0) + 1;
    }
    const distinctiveWords = Object.keys(wordFrequency)
      .sort((a, b) => wordFrequency[b] - wordFrequency[a])
      .slice(0, 15);

    const questionNumbers: number[] = [];
    if (exerciseQuestions && exerciseQuestions.length > 0) {
      // Curated / specific subtopic mapping for functions & graphs
      const lowerTitle = title.toLowerCase();
      if (lowerTitle.includes("2.1.1") || lowerTitle.includes("domain") || lowerTitle.includes("codomain")) {
        // Domain, range, and geometric models
        const matched = exerciseQuestions.filter((q) => [3, 4].includes(q.number)).map((q) => q.number);
        questionNumbers.push(...matched);
      } else if (lowerTitle.includes("2.1.2") || lowerTitle.includes("notation and value")) {
        // Values, difference quotient, parameter determination, falling stone
        const matched = exerciseQuestions.filter((q) => [1, 2, 5, 6].includes(q.number)).map((q) => q.number);
        questionNumbers.push(...matched);
      } else if (lowerTitle.includes("2.1.4") || lowerTitle.includes("types of function") || lowerTitle.includes("one-to-one") || lowerTitle.includes("injective")) {
        // Injective, surjective, bijective
        const matched = exerciseQuestions.filter((q) => [7, 8, 9, 10].includes(q.number)).map((q) => q.number);
        questionNumbers.push(...matched);
      } else if (lowerTitle.includes("piecewise")) {
        // Piecewise function (Q4 part iii)
        const matched = exerciseQuestions.filter((q) => [4].includes(q.number)).map((q) => q.number);
        questionNumbers.push(...matched);
      } else {
        // Heuristic matching for general topics
        for (const q of exerciseQuestions) {
          const qContent = [
            q.statement,
            ...(q.parts || []).map((p) => p.text),
            q.theoryMarkdown || "",
          ]
            .join(" ")
            .toLowerCase();

          const hasTitleMatch = titleTokens.some((token) =>
            qContent.includes(token),
          );
          const matchCount = distinctiveWords.filter((dw) =>
            qContent.includes(dw),
          ).length;

          if (hasTitleMatch || matchCount >= 3) {
            questionNumbers.push(q.number);
          }
        }
      }
    }

    // 3. Map explanation section
    let explanationContent: string | undefined = undefined;
    if (explanationSections.length > 0) {
      const lowerTitle = title.toLowerCase();
      // Extract section prefix e.g. "2.1.2"
      const prefixMatch = title.match(/(\d+\.\d+(\.\d+)?)/);
      const prefix = prefixMatch ? prefixMatch[1] : null;

      const matchedSec = explanationSections.find((es) => {
        const esCleanLower = es.cleanTitle.toLowerCase();
        if (prefix && esCleanLower.includes(prefix)) return true;
        if (titleTokens.length > 0) {
          const tokenMatches = titleTokens.filter((tok) => esCleanLower.includes(tok));
          if (tokenMatches.length >= 1) return true;
        }
        return false;
      });

      if (matchedSec) {
        explanationContent = matchedSec.content;
      } else if (idx === 0 && explanationSections.length > 0) {
        // First subtopic (e.g. Introduction) gets the opening explanation section
        explanationContent = explanationSections[0].content;
      } else if (explanationSections[idx]) {
        explanationContent = explanationSections[idx].content;
      } else {
        explanationContent = explanationMarkdown || undefined;
      }
    }

    const interactiveLabId = resolveInteractiveLab(title, content);

    return {
      id,
      index: idx,
      title: title || `Part ${idx + 1}`,
      shortTitle: shortTitle || `Part ${idx + 1}`,
      level: sec.level,
      content,
      explanationContent,
      readTimeMinutes: calculateReadTime(content),
      exampleIds,
      questionNumbers,
      interactiveLabId,
    };
  });
}
