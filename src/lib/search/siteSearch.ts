/**
 * Site-wide search uses the generated immutable tuple index. No network or
 * runtime content reads are needed, and each index is prepared only once.
 */
export type SearchEntry = readonly [
  url: string,
  title: string,
  kind: string,
  context: string,
  description?: string,
  keywords?: string,
];

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with",
  "from", "by", "at", "is", "are", "was", "were", "be", "what", "how",
  "please", "show", "me", "find", "about",
]);

// Intentional, modest aliases. These are equivalent spellings, not topic
// associations; e.g. we don't expand AI into unrelated data-science terms.
const PLURALS: Record<string, string> = {
  classes: "class", grades: "class", chapters: "chapter", units: "unit",
  exercises: "exercise", questions: "question", parts: "part", sections: "section",
  solutions: "solution", papers: "paper", lessons: "lesson", rooms: "room",
  fractions: "fraction", measurements: "measurement", vectors: "vector",
  matrices: "matrix", functions: "function", equations: "equation",
  derivatives: "derivative", integrals: "integral", algorithms: "algorithm",
  networks: "network", databases: "database", computers: "computer",
  concepts: "concept", examples: "example", experiments: "experiment",
  models: "model", agents: "agent", tools: "tool", tests: "test",
  quizzes: "quiz", practicals: "practical", simulations: "simulation",
  books: "book", marks: "mark", notes: "note",
};
const ROMAN_PART: Record<string, string> = {
  i: "1", ii: "2", iii: "3", iv: "4", v: "5", vi: "6",
  vii: "7", viii: "8", ix: "9", x: "10", xi: "11", xii: "12",
};

function canonical(raw: string): string {
  return raw.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/\bf\.?\s*sc\.?\s*(?:part[\s-]*)?(?:1|i|one)\b/g, " class 11 ")
    .replace(/\bf\.?\s*sc\.?\s*(?:part[\s-]*)?(?:2|ii|two)\b/g, " class 12 ")
    .replace(/\bf\.?\s*sc\.?\b/g, " fsc ")
    .replace(/\b(?:class|grade)[\s-]*(9|10|11|12)(?:th)?\b/g, " class $1 ")
    .replace(/\b(9|10|11|12)th\b/g, " class $1 ")
    .replace(/\bgrade\b/g, "class")
    .replace(/\bmath(?:s|ematics)?\b/g, "math")
    .replace(/\bcomputer[\s-]+science\b|\bcs\b/g, "computer")
    .replace(/\bml\b/g, "machine learning")
    .replace(/\bai\b/g, "artificial intelligence")
    .replace(/\bq[\s/-]*(\d+)\b/g, "question $1")
    .replace(/\bp[\s/-]*(i{1,3}|iv|v|vi{0,3}|ix|x|xi|xii|\d+)\b/g, "part $1")
    .replace(/\bpart[\s-]+(i{1,3}|iv|v|vi{0,3}|ix|x|xi|xii)\b/g, (_, v: string) => "part " + ROMAN_PART[v])
    // Route slugs use e.g. exercise-5-2 or 5-2-case-iii.
    .replace(/\b(\d{1,2})-(\d{1,2})(?=\b)/g, "$1.$2")
    .replace(/\bunits?[\s-]+(\d+)\b/g, "chapter $1")
    .match(/[\p{L}\p{N}]+(?:\.\d+)?/gu)
    ?.map(word => PLURALS[word] ?? (/^0\d+$/.test(word) ? String(Number(word)) : word))
    .join(" ") ?? "";
}

function decodedPath(path: string): string {
  try { return decodeURIComponent(path); } catch { return path; }
}

export type SearchSiteOptions = {
  preferredGrade?: "9th" | "10th" | "11th" | "12th";
};

type Marks = {
  grades: number[];
  group: "matric" | "fsc" | null;
  chapter: string[];
  exercise: string[];
  question: string[];
  part: string[];
  section: string[];
};

function markers(text: string): Marks {
  const collect = (pattern: RegExp) => Array.from(text.matchAll(pattern), m => m[1]);
  return {
    grades: collect(/\bclass (9|10|11|12)\b/g).map(Number),
    group: /\bmatric\b/.test(text) ? "matric" : /\bfsc\b/.test(text) ? "fsc" : null,
    chapter: collect(/\bchapter (\d+)\b/g),
    exercise: collect(/\bexercise (\d+(?:\.\d+)?)\b/g),
    question: collect(/\bquestion (\d+)\b/g),
    part: collect(/\bpart (\d+)\b/g),
    section: collect(/\bsection (\d+(?:\.\d+)?)\b/g),
  };
}

const F_TITLE = 1;
const F_CONTEXT = 2;
const F_DESCRIPTION = 4;
const F_PATH = 8;
const F_KEYWORDS = 16;
const F_KIND = 32;
type Prepared = {
  entry: SearchEntry;
  title: string;
  context: string;
  chapterTitle: string;
  chapterContext: ReadonlySet<string>;
  introductoryLesson: boolean;
  tokens: Map<string, number>;
  marks: Marks;
  index: number;
  academicGrade: number | null;
};
const preparedCache = new WeakMap<readonly SearchEntry[], readonly Prepared[]>();
const vocabularyCache = new WeakMap<readonly Prepared[], ReadonlyMap<string, number>>();

function vocabulary(prepared: readonly Prepared[]): ReadonlyMap<string, number> {
  const cached = vocabularyCache.get(prepared);
  if (cached) return cached;
  const words = new Map<string, number>();
  for (const item of prepared) {
    for (const [token, mask] of item.tokens) {
      // Prioritize actual title words when a prefix has many completions.
      words.set(token, (words.get(token) ?? 0) + (mask & F_TITLE ? 2 : 1));
    }
  }
  vocabularyCache.set(prepared, words);
  return words;
}

function lettersOnly(word: string, minimum: number): boolean {
  return word.length >= minimum && /^[\p{L}]+$/u.test(word);
}

// Damerau edit distance exactly one: one insertion, deletion, substitution,
// or adjacent transposition. Never approximate numbers, grade selectors, etc.
function oneEditApart(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    let first = -1, second = -1;
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] === b[i]) continue;
      if (first < 0) first = i;
      else if (second < 0) second = i;
      else return false;
    }
    return second < 0 || (second === first + 1 && a[first] === b[second] && a[second] === b[first]);
  }
  const shorter = a.length < b.length ? a : b;
  const longer = a.length < b.length ? b : a;
  let i = 0;
  while (i < shorter.length && shorter[i] === longer[i]) i += 1;
  return shorter.slice(i) === longer.slice(i + 1);
}

type Expansion = ReadonlyMap<string, readonly string[]>;
function prefixExpansion(query: Query, words: ReadonlyMap<string, number>): Expansion {
  const last = query.text.split(" ").at(-1) ?? "";
  if (!query.terms.includes(last) || !lettersOnly(last, 3)) return new Map();
  const completions = Array.from(words.keys())
    .filter(word => word !== last && word.startsWith(last) && lettersOnly(word, 3))
    .sort((a, b) => a.length - b.length || (words.get(b) ?? 0) - (words.get(a) ?? 0) || a.localeCompare(b))
    .slice(0, 48);
  return completions.length ? new Map([[last, completions]]) : new Map();
}

function fuzzyExpansion(query: Query, words: ReadonlyMap<string, number>): Expansion {
  const result = new Map<string, readonly string[]>();
  for (const term of query.terms) {
    if (!lettersOnly(term, 5)) continue;
    const matches = Array.from(words.keys())
      .filter(word => lettersOnly(word, 4) && oneEditApart(term, word))
      .sort((a, b) => (words.get(b) ?? 0) - (words.get(a) ?? 0) || a.localeCompare(b))
      .slice(0, 12);
    if (matches.length) result.set(term, matches);
  }
  return result;
}

function prepare(entries: readonly SearchEntry[]): readonly Prepared[] {
  const cached = preparedCache.get(entries);
  if (cached) return cached;
  // A large index repeats a small number of chapter contexts and kinds.
  // Normalize them just once instead of thousands of times.
  const repeated = new Map<string, string>();
  const canonicalRepeated = (text: string) => {
    let result = repeated.get(text);
    if (result === undefined) { result = canonical(text); repeated.set(text, result); }
    return result;
  };
  const prepared = entries.map((entry, index): Prepared => {
    const [rawPath, rawTitle, kind, rawContext, rawDescription = "", rawKeywords = ""] = entry;
    const path = decodedPath(rawPath);
    const title = canonicalRepeated(rawTitle);
    const context = canonicalRepeated(rawContext);
    let pathText = canonical(path);
    // Canonical chapter marker from structured STEM/AI lesson paths. Never
    // treat a random year or a numbered lesson itself as a chapter.
    const segments = path.split(/[?#]/, 1)[0].split("/").filter(Boolean);
    if ((segments[0] === "academy" || segments[0] === "ai-ml") && segments.length >= 4) {
      const chapterSlug = segments[3];
      const chapterNum = chapterSlug.match(/^(\d{1,2})-[a-z]/i)?.[1];
      if (chapterNum) pathText += " chapter " + Number(chapterNum);
    }
    const tokens = new Map<string, number>();
    const fields: [text: string, fieldMask: number][] = [
      [title, F_TITLE], [context, F_CONTEXT], [pathText, F_PATH],
      [canonical(rawDescription), F_DESCRIPTION], [canonical(rawKeywords), F_KEYWORDS],
      [canonicalRepeated(kind), F_KIND],
    ];
    for (const [text, flag] of fields) {
      for (const token of text.split(" ")) {
        if (token && !STOP_WORDS.has(token)) tokens.set(token, (tokens.get(token) ?? 0) | flag);
      }
    }
    // Structured selectors must match actual title/context/URL metadata,
    // rather than a word in a long description or incidental keyword.
    const chapterMatch = context.match(/\bchapter (\d+) (.+)$/);
    const chapterTitle = chapterMatch?.[2] ?? "";
    const chapterContext = new Set(chapterMatch ? context.slice(0, chapterMatch.index).split(" ") : []);
    const introductoryLesson = Boolean(chapterMatch && kind === "lesson" &&
      title.startsWith(chapterMatch[1] + ".1 "));
    const marks = markers(pathText + " " + context + " " + title);
    // Class preference applies only to actual board curriculum and mock
    // papers, not general AI/ML, marketing or personal tools.
    const gradeSegment = path.match(/^\/academy\/(9|10|11|12)th(?:\/|$)/)?.[1];
    const uniqueGrades = [...new Set(marks.grades)];
    const academicGrade = gradeSegment ? Number(gradeSegment)
      : kind === "paper" && uniqueGrades.length === 1 ? uniqueGrades[0] : null;
    return { entry, title, context, chapterTitle, chapterContext, introductoryLesson, tokens,
      marks, index, academicGrade };
  });
  preparedCache.set(entries, prepared);
  return prepared;
}

type Query = {
  text: string;
  terms: string[];
  marks: Marks;
  questionIntent: boolean;
  partIntent: boolean;
  paperIntent: boolean;
  theoryIntent: boolean;
  chapterIntent: boolean;
  exerciseIntent: boolean;
};

function parseQuery(raw: string): Query {
  const text = canonical(raw);
  const marks = markers(text);
  const terms = text
    .replace(/\bclass (9|10|11|12)\b/g, " ")
    .replace(/\b(?:matric|fsc)\b/g, " ")
    .replace(/\b(?:chapter|exercise|question|part|section) \d+(?:\.\d+)?\b/g, " ")
    .split(/\s+/).filter(token => token && !STOP_WORDS.has(token));
  return {
    text, terms: [...new Set(terms)], marks,
    questionIntent: /\bquestion\b/.test(text) || marks.part.length > 0,
    partIntent: /\bpart\b/.test(text),
    paperIntent: /\bpaper\b/.test(text),
    theoryIntent: /\btheory\b/.test(text),
    chapterIntent: /\bchapter\b/.test(text),
    exerciseIntent: /\bexercise\b/.test(text),
  };
}

function matchMarkers(prepared: Prepared, query: Query): boolean {
  const e = prepared.marks;
  const q = query.marks;
  if (q.grades.length && !q.grades.some(grade => e.grades.includes(grade))) return false;
  if (q.group === "matric" && e.group !== "matric" && !e.grades.some(g => g === 9 || g === 10)) return false;
  if (q.group === "fsc" && e.group !== "fsc" && !e.grades.some(g => g === 11 || g === 12)) return false;
  for (const marker of ["chapter", "exercise", "question", "part"] as const) {
    if (!q[marker].every(value => e[marker].includes(value))) return false;
  }
  // The section number often appears as "5.2" in a lesson's title/route,
  // without the literal word "section".
  if (!q.section.every(value => e.section.includes(value) ||
      Boolean((prepared.tokens.get(value) ?? 0) & (F_TITLE | F_PATH | F_CONTEXT)))) return false;
  return true;
}

function tokenScore(mask: number) {
  // For each query word, prefer its strongest field. Extra repeated metadata
  // earns at most a small bump and cannot dominate an exact title.
  if (mask & F_TITLE) return 20;
  if (mask & F_CONTEXT) return 10;
  if (mask & F_KEYWORDS) return 7;
  if (mask & F_PATH) return 6;
  if (mask & F_DESCRIPTION) return 5;
  return 2;
}

const KIND_BONUS: Record<string, number> = {
  page: 14, subject: 19, lesson: 24, question: -12, part: -23, theory: -21,
  paper: 12, lab: 12, practice: 8, concept: 20, blog: 8, chapter: 18,
};

function scoreEntry(prepared: Prepared, query: Query, expansion?: Expansion, mode: "prefix" | "fuzzy" = "prefix"): {score: number; approximate: number} | null {
  if (!matchMarkers(prepared, query)) return null;
  let score = 0;
  let approximate = 0;
  const matchedTerms: string[] = [];
  for (const term of query.terms) {
    const exact = prepared.tokens.get(term);
    if (exact) {
      score += tokenScore(exact);
      matchedTerms.push(term);
      continue;
    }
    // Bounded word-prefix or one-edit fallback; no substring or number
    // approximation. Every other meaningful term still has to match.
    let best = "", bestScore = -1;
    for (const alternative of expansion?.get(term) ?? []) {
      const mask = prepared.tokens.get(alternative);
      if (!mask) continue;
      const alternativeScore = tokenScore(mask) - (mode === "prefix" ? Math.min(8, alternative.length - term.length) : 0);
      if (alternativeScore > bestScore) { best = alternative; bestScore = alternativeScore; }
    }
    if (!best || ++approximate > 1) return null;
    matchedTerms.push(best);
    score += bestScore - (mode === "fuzzy" ? 16 : 9);
  }
  const kind = prepared.entry[2];
  score += KIND_BONUS[kind] ?? 0;
  const phrase = query.text;
  // Word boundaries make a query like "net" never an exact hit for "network".
  if (phrase === prepared.title) score += 180;
  else if ((" " + prepared.title + " ").includes(" " + phrase + " ")) score += 70;
  else if ((" " + prepared.context + " ").includes(" " + phrase + " ")) score += 13;
  if (query.terms.length > 1 && prepared.title === query.terms.join(" ")) score += 65;
  // Explicit grade + exact subject name is a subject navigation request,
  // not an exam-paper query merely because a paper title includes the grade.
  if (kind === "subject" && (query.marks.grades.length || query.marks.group) &&
      !query.paperIntent && !query.questionIntent && !query.chapterIntent &&
      !query.exerciseIntent && !query.marks.section.length &&
      prepared.title === query.terms.join(" ")) score += 110;
  if (approximate) {
    const matched = matchedTerms.join(" ");
    if (prepared.title === matched) score += 110;
    else if (prepared.title.startsWith(matched + " ")) score += Math.max(15, 63 - prepared.title.length);
    else if ((" " + prepared.title + " ").includes(" " + matched + " ")) score += 22;
  }
  // A chapter-name lookup should lead to that exact chapter, not a lesson
  // mentioning the same word in an unrelated chapter. When no chapter
  // landing route exists, prefer its introductory lesson. Detailed lesson
  // or explicit exercise/question queries do not get this intro boost.
  if (!query.questionIntent && !query.exerciseIntent && !query.partIntent && !query.paperIntent && prepared.chapterTitle) {
    const topic = query.terms.filter(term => !prepared.chapterContext.has(term) && !/^\d+(?:\.\d+)?$/.test(term));
    if (topic.length && topic.join(" ") === prepared.chapterTitle && !query.terms.some(term => /^\d+\.\d+$/.test(term)) && !query.marks.section.length) {
      score += 65;
      if (prepared.introductoryLesson) score += 25;
    }
  }
  if (query.questionIntent) {
    if (kind === "question") score += 100;
    if (kind === "part") score += query.partIntent ? 130 : 35;
    if (kind === "theory") score += query.theoryIntent ? 140 : 10;
    if (kind === "practice" || kind === "lesson") score -= 15;
  }
  if (query.partIntent && kind === "part") score += 55;
  if (query.theoryIntent && kind === "theory") score += 60;
  if (query.paperIntent && kind === "paper") score += 120;
  if (query.chapterIntent && kind === "chapter") score += 50;
  if (query.exerciseIntent && !query.questionIntent && (kind === "lesson" || kind === "practice")) score += 30;
  // A contextual exact title ("Class 11 Physics Measurement") may include
  // grade/subject tokens not printed in the title. Favor entries with more
  // of the remaining terms in the title and matching academic selectors.
  if (query.marks.grades.length && prepared.marks.grades.length === 1) score += 10;
  return {score, approximate};
}

/** Allow the UI to warm the immutable index before the first typed query. */
export function prepareSearchIndex(entries: readonly SearchEntry[]): void {
  vocabulary(prepare(entries));
}

/**
 * Returns at most `limit` original entries with total matching count.
 * Multiple words are ANDed across fields; numbers are exact academic
 * selectors. The same immutable index array is reused between keystrokes.
 */
export function searchSite(
  entries: readonly SearchEntry[],
  query: string,
  limit = 12,
  options?: SearchSiteOptions,
): { results: SearchEntry[]; total: number } {
  const parsed = parseQuery(query.slice(0, 300));
  const hasSelector = parsed.marks.grades.length || parsed.marks.group ||
    parsed.marks.chapter.length || parsed.marks.exercise.length ||
    parsed.marks.question.length || parsed.marks.part.length || parsed.marks.section.length;
  if (!parsed.text || (!parsed.terms.length && !hasSelector)) return { results: [], total: 0 };
  const items = prepare(entries);
  const words = vocabulary(items);
  const prefix = prefixExpansion(parsed, words);
  const hits: Array<{ entry: SearchEntry; score: number; approximate: number; index: number }> = [];
  const preferredGrade = options?.preferredGrade && !parsed.marks.grades.length && !parsed.marks.group
    ? Number.parseInt(options.preferredGrade, 10) : null;
  const appendHit = (item: Prepared, hit: {score:number;approximate:number}) => {
    // Soft boost for an already relevant class match. Weak references in
    // body/keyword fields alone never receive personalization. Explicit
    // grades/group selectors always take precedence.
    const preferred = preferredGrade !== null && preferredGrade === item.academicGrade &&
      parsed.terms.some(term => (item.tokens.get(term) ?? 0) & (F_TITLE | F_CONTEXT));
    hits.push({ entry: item.entry, approximate: hit.approximate,
      score: hit.score + (preferred ? 24 : 0), index: item.index });
  };
  for (const item of items) {
    const hit = scoreEntry(item, parsed, prefix);
    if (hit !== null) appendHit(item, hit);
  }
  if (!hits.length) {
    // Only correct a typo when exact/prefix search found nothing. This
    // avoids turning a valid query into noisy near matches.
    const fuzzy = fuzzyExpansion(parsed, words);
    if (fuzzy.size) for (const item of items) {
      const hit = scoreEntry(item, parsed, fuzzy, "fuzzy");
      if (hit !== null) appendHit(item, hit);
    }
  }
  hits.sort((a, b) => a.approximate - b.approximate || b.score - a.score || a.index - b.index);
  const boundedLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 12;
  return { results: hits.slice(0, boundedLimit).map(hit => hit.entry), total: hits.length };
}
