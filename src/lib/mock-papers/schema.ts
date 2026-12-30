/** Data contract for original, independently authored board practice papers. */
export type PaperGrade = "9th" | "10th" | "11th" | "12th";
export type PaperSubject = "physics" | "math" | "computer" | "chemistry" | "biology";
export type PaperFigure = { src: string; alt: string };
export type PaperPart = { id: string; label: string; prompt: string; marks: number; figure?: PaperFigure };
export type PaperQuestion = {
  id: string;
  number: string;
  chapterNo: number;
  chapter: string;
  prompt: string;
  marks: number;
  options?: string[];
  parts?: PaperPart[];
  figure?: PaperFigure;
};
export type PaperGroup = { id: string; label: string; attempt: number; marks: number; questions: PaperQuestion[] };
export type PaperSection = { id: string; title: string; rule: string; groups: PaperGroup[] };
export type AuthoredPaper = {
  id: string;
  slug: string;
  title: string;
  board: "punjab";
  year: number;
  grade: PaperGrade;
  subject: PaperSubject;
  timeMinutes: number;
  objectiveMinutes?: number;
  totalMarks: number;
  publicationStatus: "draft" | "published";
  patternSource: { title: string; url: string; verifiedDate: string };
  instructions: string[];
  sections: PaperSection[];
};
export type RubricItem = { label: string; marks: number };
export type PaperAnswer = { id: string; correctIndex?: number; workedAnswer: string; rubric: RubricItem[] };
export type MarkingKey = { paperId: string; answers: PaperAnswer[] };
type RecordValue = Record<string, unknown>;
const record = (v: unknown, name: string): RecordValue => {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error(name + " must be an object");
  return v as RecordValue;
};
const list = (v: unknown, name: string): unknown[] => {
  if (!Array.isArray(v)) throw new Error(name + " must be an array");
  return v;
};
const text = (v: unknown, name: string): string => {
  if (typeof v !== "string" || !v.trim()) throw new Error(name + " must be nonempty text");
  return v.trim();
};
const id = (v: unknown, name: string) => {
  const s = text(v, name);
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/.test(s)) throw new Error(name + " has an invalid ID");
  return s;
};
const positiveInt = (v: unknown, name: string): number => {
  if (typeof v !== "number" || !Number.isInteger(v) || v <= 0) throw new Error(name + " must be a positive integer");
  return v;
};
const mark = (v: unknown, name: string): number => {
  if (typeof v !== "number" || !Number.isFinite(v) || v <= 0 || v > 200) throw new Error(name + " must be positive marks");
  return v;
};
const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
const equal = (a: number, b: number) => Math.abs(a - b) < 1e-7;
function figure(v: unknown): PaperFigure | undefined {
  if (v === undefined) return undefined;
  const f = record(v, "figure");
  const src = text(f.src, "figure.src");
  if (!/^\/mock-papers\/[a-z0-9/_-]+\.(svg|png|webp|jpg|jpeg)$/i.test(src)) throw new Error("Figure must be an original local mock-paper image");
  return { src, alt: text(f.alt, "figure.alt") };
}

/** Parse and project the public questions only. Unknown fields (including answer fields) never enter the client payload. */
export function parseAuthoredPaper(value: unknown): AuthoredPaper {
  const p = record(value, "paper");
  const allIds = new Set<string>();
  const unique = (v: unknown, name: string) => {
    const s = id(v, name);
    if (allIds.has(s)) throw new Error("Duplicate ID: " + s);
    allIds.add(s);
    return s;
  };
  const slug = text(p.slug, "slug");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Invalid slug");
  if (p.board !== "punjab") throw new Error("Unsupported board");
  if (!["9th", "10th", "11th", "12th"].includes(String(p.grade))) throw new Error("Unsupported grade");
  if (!["physics", "math", "computer", "chemistry", "biology"].includes(String(p.subject))) throw new Error("Unsupported subject");
  if (p.publicationStatus !== "draft" && p.publicationStatus !== "published") throw new Error("Explicit publicationStatus required");
  const pattern = record(p.patternSource, "patternSource");
  const url = text(pattern.url, "pattern source URL");
  if (!/^https:\/\//i.test(url)) throw new Error("Pattern source must be an HTTPS reference");
  const verifiedDate = text(pattern.verifiedDate, "verifiedDate");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(verifiedDate)) throw new Error("Pattern verifiedDate must be ISO date");
  const sections = list(p.sections, "sections").map((s0): PaperSection => {
    const s = record(s0, "section");
    const groups = list(s.groups, "groups").map((g0): PaperGroup => {
      const g = record(g0, "group");
      const questions = list(g.questions, "questions").map((q0): PaperQuestion => {
        const q = record(q0, "question");
        const question: PaperQuestion = {
          id: unique(q.id, "question.id"),
          number: typeof q.number === "number" ? String(positiveInt(q.number, "question.number")) : text(q.number, "question.number"),
          chapterNo: positiveInt(q.chapterNo, "chapterNo"), chapter: text(q.chapter, "chapter"),
          prompt: text(q.prompt, "prompt"), marks: mark(q.marks, "question.marks"), figure: figure(q.figure),
        };
        if (q.options !== undefined) {
          question.options = list(q.options, "options").map(v => text(v, "option"));
          if (question.options.length < 2 || question.options.length > 6 || new Set(question.options).size !== question.options.length) throw new Error("Invalid MCQ options: " + question.id);
        }
        if (q.parts !== undefined) {
          question.parts = list(q.parts, "parts").map((v): PaperPart => {
            const a = record(v, "part");
            return { id: unique(a.id, "part.id"), label: text(a.label, "part.label"), prompt: text(a.prompt, "part.prompt"), marks: mark(a.marks, "part.marks"), figure: figure(a.figure) };
          });
          if (!question.parts.length || question.options || !equal(sum(question.parts.map(x => x.marks)), question.marks)) throw new Error("Parts do not sum to question marks: " + question.id);
        }
        return question;
      });
      const attempt = positiveInt(g.attempt, "group.attempt");
      const marks = mark(g.marks, "group.marks");
      if (attempt > questions.length || !questions.length) throw new Error("Invalid group attempt count");
      const objective = questions.some(q => Boolean(q.options));
      if (objective && (attempt !== questions.length || questions.some(q => !q.options))) throw new Error("Objective group must be compulsory and contain only MCQs");
      // All alternatives in a board choice group must carry the same marks.
      if (questions.some(q => !equal(q.marks * attempt, marks))) throw new Error("Group choices do not match group marks");
      return { id: unique(g.id, "group.id"), label: text(g.label, "group.label"), attempt, marks, questions };
    });
    if (!groups.length) throw new Error("Empty section");
    return { id: unique(s.id, "section.id"), title: text(s.title, "section.title"), rule: text(s.rule, "section.rule"), groups };
  });
  const totalMarks = mark(p.totalMarks, "totalMarks");
  if (!sections.length || !equal(sum(sections.flatMap(s => s.groups.map(g => g.marks))), totalMarks)) throw new Error("Section/group totals do not match paper total");
  const timeMinutes = positiveInt(p.timeMinutes, "timeMinutes");
  if (timeMinutes > 360) throw new Error("Invalid paper duration");
  const objectiveMinutes = p.objectiveMinutes === undefined ? undefined : positiveInt(p.objectiveMinutes, "objectiveMinutes");
  if (objectiveMinutes !== undefined && objectiveMinutes >= timeMinutes) throw new Error("Objective duration must be shorter than total duration");
  const instructions = list(p.instructions, "instructions").map(v => text(v, "instruction"));
  if (!instructions.length) throw new Error("Missing instructions");
  return {
    id: id(p.id, "paper.id"), slug, title: text(p.title, "title"), board: "punjab",
    year: positiveInt(p.year, "year"), grade: p.grade as PaperGrade, subject: p.subject as PaperSubject,
    timeMinutes, objectiveMinutes, totalMarks, publicationStatus: p.publicationStatus,
    patternSource: { title: text(pattern.title, "pattern title"), url, verifiedDate },
    instructions, sections,
  };
}

export function parseMarkingKey(value: unknown, paper: AuthoredPaper): MarkingKey {
  const k = record(value, "marking key");
  if (k.paperId !== paper.id) throw new Error("Marking key paper ID mismatch");
  const expected = new Map<string, { marks: number; optionCount?: number }>();
  for (const s of paper.sections) for (const g of s.groups) for (const q of g.questions) {
    if (q.parts) q.parts.forEach(p => expected.set(p.id, { marks: p.marks }));
    else expected.set(q.id, { marks: q.marks, optionCount: q.options?.length });
  }
  const seen = new Set<string>();
  const answers = list(k.answers, "answers").map((a0): PaperAnswer => {
    const a = record(a0, "answer"), keyId = id(a.id, "answer.id"), target = expected.get(keyId);
    if (!target || seen.has(keyId)) throw new Error("Unknown or duplicate key ID: " + keyId);
    seen.add(keyId);
    const rubric = list(a.rubric, "rubric").map(v => {
      const r = record(v, "rubric criterion");
      return { label: text(r.label, "rubric label"), marks: mark(r.marks, "rubric marks") };
    });
    const answer: PaperAnswer = { id: keyId, workedAnswer: text(a.workedAnswer, "workedAnswer"), rubric };
    if (target.optionCount !== undefined) {
      if (typeof a.correctIndex !== "number" || !Number.isInteger(a.correctIndex) || a.correctIndex < 0 || a.correctIndex >= target.optionCount) throw new Error("Invalid MCQ key: " + keyId);
      answer.correctIndex = a.correctIndex;
      if (rubric.length && !equal(sum(rubric.map(r => r.marks)), target.marks)) throw new Error("MCQ rubric total mismatch");
    } else if (a.correctIndex !== undefined || !rubric.length || !equal(sum(rubric.map(r => r.marks)), target.marks)) {
      throw new Error("Written rubric total mismatch: " + keyId);
    }
    return answer;
  });
  if (seen.size !== expected.size) throw new Error("Missing answer IDs in key");
  return { paperId: paper.id, answers };
}
