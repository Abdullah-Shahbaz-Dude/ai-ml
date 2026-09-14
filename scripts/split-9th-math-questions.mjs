/**
 * Split 9th math mega-statement questions.json into per-question + parts
 * (same shape as 11th). Also ensures exercise-N/qK theory and solution MDX exist.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "content", "academy", "9th", "math");

const PART_LINE =
  /^\(([ivx]+|[a-z]|\d+)\)\s+(.+)$/i;

function listNumberedChapterDirs() {
  return fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d{2}-/.test(d.name))
    .map((d) => path.join(ROOT, d.name));
}

function findQuestionsJson(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isFile() && name.endsWith(".questions.json")) {
      out.push(full);
    }
  }
  return out;
}

function stripExerciseTitle(md) {
  return md.replace(/^#\s+(EXERCISE|REVIEW EXERCISE).*\n+/i, "").trim();
}

function splitByHashHeadings(md) {
  const body = stripExerciseTitle(md);
  const re = /^##\s+(\d+)\.\s*(.*)$/gm;
  const matches = [...body.matchAll(re)];
  if (matches.length === 0) return null;

  const questions = [];
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const number = Number(m[1]);
    const title = (m[2] || "").trim();
    const start = m.index + m[0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : body.length;
    const chunk = body.slice(start, end).trim();
    questions.push(buildQuestion(number, title, chunk));
  }
  return questions;
}

function splitByPlainNumbers(md) {
  const body = stripExerciseTitle(md);
  // Split on lines that start with "N. " at beginning of line
  const re = /^(\d+)\.\s+(.+)$/gm;
  const matches = [...body.matchAll(re)];
  if (matches.length === 0) return null;

  // If only one "1." and rest is stub prose without more numbers, still ok
  const questions = [];
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const number = Number(m[1]);
    const firstLine = (m[2] || "").trim();
    const start = m.index + m[0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : body.length;
    const rest = body.slice(start, end).trim();
    const chunk = rest ? `${firstLine}\n\n${rest}` : firstLine;
    // For plain "1. Title" where title is short and rest has parts
    const { statement, parts } = extractParts(chunk);
    questions.push({
      number,
      statement: statement || firstLine,
      parts,
    });
  }
  return questions;
}

function extractParts(chunk) {
  const lines = chunk.split("\n");
  const parts = [];
  const preamble = [];
  let inParts = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (!inParts) preamble.push("");
      continue;
    }
    const m = trimmed.match(PART_LINE);
    if (m) {
      inParts = true;
      parts.push({
        label: m[1].toLowerCase(),
        text: m[2].trim(),
      });
    } else if (!inParts) {
      preamble.push(trimmed);
    } else {
      // Continuation of previous part
      if (parts.length > 0) {
        parts[parts.length - 1].text += " " + trimmed;
      }
    }
  }

  const statement = preamble.join("\n").trim();
  return { statement, parts };
}

function buildQuestion(number, title, chunk) {
  const { statement: bodyStatement, parts } = extractParts(chunk);
  let statement = title;
  if (bodyStatement) {
    // If title already covers it, prefer title; append body only if different
    if (!title) statement = bodyStatement;
    else if (
      bodyStatement &&
      !title.toLowerCase().includes(bodyStatement.toLowerCase().slice(0, 40))
    ) {
      // body is extra intro under the heading
      if (parts.length === 0) {
        statement = [title, bodyStatement].filter(Boolean).join("\n\n");
      } else if (bodyStatement.length > 0 && bodyStatement !== title) {
        statement = [title, bodyStatement].filter(Boolean).join("\n\n");
      }
    }
  }
  if (!statement) statement = bodyStatement || `Question ${number}`;
  return { number, statement, parts };
}

function splitStatement(md) {
  return (
    splitByHashHeadings(md) ||
    splitByPlainNumbers(md) || [
      {
        number: 1,
        statement: stripExerciseTitle(md) || md.trim(),
        parts: [],
      },
    ]
  );
}

function ensureQuestionFolders(exerciseDir, questions, lessonTitle) {
  if (!fs.existsSync(exerciseDir)) {
    fs.mkdirSync(exerciseDir, { recursive: true });
  }

  // Prefer existing q1 content as template for stubs
  const q1Theory = path.join(exerciseDir, "q1", "theory.mdx");
  const q1Solution = path.join(exerciseDir, "q1", "solution.mdx");
  let theoryTemplate = "";
  let solutionTemplate = "";
  if (fs.existsSync(q1Theory)) theoryTemplate = fs.readFileSync(q1Theory, "utf8");
  if (fs.existsSync(q1Solution))
    solutionTemplate = fs.readFileSync(q1Solution, "utf8");

  for (const q of questions) {
    const qDir = path.join(exerciseDir, `q${q.number}`);
    fs.mkdirSync(qDir, { recursive: true });
    const theoryPath = path.join(qDir, "theory.mdx");
    const solutionPath = path.join(qDir, "solution.mdx");

    if (!fs.existsSync(theoryPath) || fs.statSync(theoryPath).size === 0) {
      if (q.number === 1 && theoryTemplate.trim()) {
        fs.writeFileSync(theoryPath, theoryTemplate);
      } else {
        fs.writeFileSync(
          theoryPath,
          `---\ntitle: "${lessonTitle} — Question ${q.number} (Theory)"\ndescription: "Theory notes for question ${q.number}."\n---\n\n## Theory\n\nContent coming soon.\n`,
        );
      }
    }

    if (!fs.existsSync(solutionPath) || fs.statSync(solutionPath).size === 0) {
      if (q.number === 1 && solutionTemplate.trim()) {
        fs.writeFileSync(solutionPath, solutionTemplate);
      } else {
        fs.writeFileSync(
          solutionPath,
          `---\ntitle: "${lessonTitle} — Question ${q.number} (Solution)"\ndescription: "Worked solution for question ${q.number}."\n---\n\n## Solution\n\nContent coming soon.\n`,
        );
      }
    }
  }
}

function titleFromSlug(slug) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

let files = 0;
let multi = 0;
let totalQuestions = 0;

for (const chap of listNumberedChapterDirs()) {
  for (const jsonPath of findQuestionsJson(chap)) {
    const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    const old = raw.questions?.[0];
    if (!old?.statement) continue;

    const questions = splitStatement(old.statement);
    const out = { questions };
    fs.writeFileSync(jsonPath, JSON.stringify(out, null, 2) + "\n");

    const base = path.basename(jsonPath, ".questions.json");
    const exerciseDir = path.join(path.dirname(jsonPath), base);
    ensureQuestionFolders(exerciseDir, questions, titleFromSlug(base));

    files++;
    totalQuestions += questions.length;
    if (questions.length > 1) multi++;
  }
}

console.log(
  JSON.stringify(
    { filesProcessed: files, multiQuestionFiles: multi, totalQuestions },
    null,
    2,
  ),
);
