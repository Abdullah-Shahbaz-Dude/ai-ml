/**
 * Script to parse the extracted exercise questions text file
 * and generate structured JSON + MDX files for 9th grade math.
 *
 * Run: node parse-math-exercises.mjs
 */

import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────────────────────

const INPUT_FILE = "Complete Extraction of All Exercise Questions.txt";
const OUTPUT_ROOT = path.join(
  process.cwd(),
  "content",
  "academy",
  "9th",
  "math",
);

// Chapter mapping: Exercise number → Chapter folder
const CHAPTER_MAP = {
  1: "01-complex-numbers",
  2: "02-quadratic-equations",
  // extend as needed
};

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function titleFromSlug(slug) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ─────────────────────────────────────────────────────────────
// PARSER
// ─────────────────────────────────────────────────────────────

/**
 * Parse the whole text file into exercises.
 * Returns:
 * [
 *   {
 *     type: "exercise" | "review",
 *     number: 1,        // from "EXERCISE 1.1" → major=1, minor=1
 *     minor: 1,
 *     title: "EXERCISE 1.1",
 *     questions: [
 *       { number, statement, parts: [{label, text}] }
 *     ]
 *   }
 * ]
 */
function parseText(raw) {
  const lines = raw.split(/\r?\n/);

  const exercises = [];
  let current = null;
  let currentQuestion = null;
  let inParts = false;
  let preamble = [];

  const EXERCISE_RE = /^##\s+(EXERCISE|REVIEW EXERCISE)\s+([\d.]+)\s*$/i;
  const QUESTION_RE = /^\*\*(\d+)\.\s*(.*?)\*\*\s*$/;
  const QUESTION_INLINE_RE = /^\*\*(\d+)\.\*\*\s*(.*)$/;
  const PART_RE = /^\(([ivx]+|[a-z]|\d+)\)\s*(.+)$/i;

  function flushQuestion() {
    if (!currentQuestion || !current) return;
    if (preamble.length) {
      const extra = preamble.join("\n").trim();
      if (extra) {
        currentQuestion.statement = currentQuestion.statement
          ? `${currentQuestion.statement}\n\n${extra}`
          : extra;
      }
      preamble = [];
    }
    current.questions.push(currentQuestion);
    currentQuestion = null;
  }

  function flushExercise() {
    flushQuestion();
    if (current) exercises.push(current);
    current = null;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // New exercise?
    const exMatch = trimmed.match(EXERCISE_RE);
    if (exMatch) {
      flushExercise();
      const kind =
        exMatch[1].toUpperCase() === "REVIEW EXERCISE" ? "review" : "exercise";
      const numStr = exMatch[2];
      const [major, minor] = numStr.split(".").map(Number);
      current = {
        type: kind,
        number: major,
        minor: isNaN(minor) ? 0 : minor,
        title: trimmed.replace(/^##\s+/, ""),
        questions: [],
      };
      inParts = false;
      preamble = [];
      continue;
    }

    if (!current) continue;

    // New question?
    let qMatch =
      trimmed.match(QUESTION_RE) || trimmed.match(QUESTION_INLINE_RE);
    if (qMatch) {
      flushQuestion();
      currentQuestion = {
        number: Number(qMatch[1]),
        statement: (qMatch[2] || "").trim(),
        parts: [],
      };
      inParts = false;
      preamble = [];
      continue;
    }

    if (!currentQuestion) continue;

    // Part?
    const pMatch = trimmed.match(PART_RE);
    if (pMatch) {
      inParts = true;
      currentQuestion.parts.push({
        label: pMatch[1].toLowerCase(),
        text: pMatch[2].trim(),
      });
      continue;
    }

    // Continuation of last part
    if (inParts && currentQuestion.parts.length > 0 && trimmed) {
      const last = currentQuestion.parts[currentQuestion.parts.length - 1];
      last.text += " " + trimmed;
      continue;
    }

    // Preamble text for a question (e.g., long scenarios)
    if (trimmed && !trimmed.startsWith("---")) {
      if (currentQuestion.parts.length === 0) {
        // Append to statement
        currentQuestion.statement = currentQuestion.statement
          ? `${currentQuestion.statement}\n\n${trimmed}`
          : trimmed;
      } else {
        // After parts started, weird → append to last part
        const last = currentQuestion.parts[currentQuestion.parts.length - 1];
        last.text += " " + trimmed;
      }
    }
  }

  flushExercise();
  return exercises;
}

// ─────────────────────────────────────────────────────────────
// WRITERS
// ─────────────────────────────────────────────────────────────

function writeQuestionsJson(exerciseDir, questions) {
  ensureDir(exerciseDir);
  const outPath = path.join(exerciseDir, "questions.json");
  fs.writeFileSync(outPath, JSON.stringify({ questions }, null, 2) + "\n");
  return outPath;
}

function writeMDXStubs(exerciseDir, questions, lessonTitle) {
  for (const q of questions) {
    const qDir = path.join(exerciseDir, `q${q.number}`);
    ensureDir(qDir);

    const theoryPath = path.join(qDir, "theory.mdx");
    const solutionPath = path.join(qDir, "solution.mdx");

    if (!fs.existsSync(theoryPath)) {
      fs.writeFileSync(
        theoryPath,
        `---\ntitle: "${lessonTitle} — Question ${q.number} (Theory)"\ndescription: "Theory notes for question ${q.number}."\n---\n\n## Theory\n\nContent coming soon.\n`,
      );
    }

    if (!fs.existsSync(solutionPath)) {
      fs.writeFileSync(
        solutionPath,
        `---\ntitle: "${lessonTitle} — Question ${q.number} (Solution)"\ndescription: "Worked solution for question ${q.number}."\n---\n\n## Solution\n\nContent coming soon.\n`,
      );
    }
  }
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────

function main() {
  const raw = fs.readFileSync(INPUT_FILE, "utf8");
  const exercises = parseText(raw);

  let totalQuestions = 0;
  let totalParts = 0;

  for (const ex of exercises) {
    const chapterDir =
      CHAPTER_MAP[ex.number] ||
      `${String(ex.number).padStart(2, "0")}-chapter-${ex.number}`;
    const exSlug =
      ex.type === "review"
        ? `review-exercise-${ex.number}`
        : `exercise-${ex.number}-${ex.minor}`;
    const exerciseDir = path.join(OUTPUT_ROOT, chapterDir, exSlug);
    ensureDir(exerciseDir);

    writeQuestionsJson(exerciseDir, ex.questions);
    writeMDXStubs(exerciseDir, ex.questions, titleFromSlug(exSlug));

    totalQuestions += ex.questions.length;
    totalParts += ex.questions.reduce((s, q) => s + q.parts.length, 0);

    console.log(
      `✓ ${ex.title.padEnd(20)} → ${ex.questions.length} questions, ${ex.questions.reduce((s, q) => s + q.parts.length, 0)} parts`,
    );
  }

  console.log("\n─".repeat(50));
  console.log(
    JSON.stringify(
      {
        exercises: exercises.length,
        totalQuestions,
        totalParts,
      },
      null,
      2,
    ),
  );
}

main();
