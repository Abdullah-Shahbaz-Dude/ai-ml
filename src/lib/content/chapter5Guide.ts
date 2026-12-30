import { splitExampleQuestionVisual, type QuestionVisual } from "@/app/academy/components/exerciseQuestions";
import { slugifyHeading } from "@/lib/slugifyHeading";

/** The authored Chapter 5 Markdown remains the single source of truth.
 * Sections use stable IDs, and boundaries are exact heading prefixes,
 * so all equations, cards and complete worked examples remain intact. */
export type Chapter5GuideSection = {
  id: string;
  topic: string;
  title: string;
  group: string;
  start?: string;
};
const intro = "5-1-partial-fractions-intro";
const caseII = "5-2-repeated-linear-factors";
const caseIII = "5-3-irreducible-quadratic-factors";
const caseIV = "5-4-repeated-quadratic-factors";

export const CHAPTER5_GUIDE: readonly Chapter5GuideSection[] = [
  { id: "intro-equations", topic: intro, title: "Partial fractions and equations", group: "Introduction" },
  { id: "domain", topic: intro, title: "Domain and excluded values", group: "Introduction", start: "### Domain of an Identity" },
  { id: "rational-fractions", topic: intro, title: "5.1 Rational fractions: proper and improper", group: "5.1 Rational fractions", start: "## Rational Fraction:" },
  { id: "long-division", topic: intro, title: "5.1.2 Polynomial long division", group: "5.1 Rational fractions", start: "### Reducing an Improper Fraction" },
  { id: "equal-polynomials", topic: intro, title: "Equal polynomials theorem", group: "5.1 Rational fractions", start: "### Equal Polynomials Theorem" },
  { id: "case-i", topic: intro, title: "5.1.3 Resolution and Case I method", group: "5.1.3 Case I", start: "## 5.1.3 Resolution" },
  { id: "example-1", topic: intro, title: "Example 1: distinct linear factors", group: "5.1.3 Case I", start: "## Worked examples" },
  { id: "example-2", topic: intro, title: "Example 2: factor first", group: "5.1.3 Case I", start: "### Example 2 —" },
  { id: "example-3", topic: intro, title: "Example 3: improper fraction", group: "5.1.3 Case I", start: "### Example 3 —" },
  { id: "case-ii", topic: caseII, title: "Case II: repeated linear factors", group: "Case II" },
  { id: "examples-4-5", topic: caseII, title: "Examples 4–5: repeated linear factors", group: "Case II", start: "## Worked examples" },
  { id: "case-iii", topic: caseIII, title: "Case III: irreducible quadratic factors", group: "Case III" },
  { id: "examples-6-7", topic: caseIII, title: "Examples 6–7: irreducible quadratics", group: "Case III", start: "## Worked examples" },
  { id: "case-iv", topic: caseIV, title: "Case IV: repeated irreducible quadratics", group: "Case IV" },
  { id: "example-8", topic: caseIV, title: "Example 8: repeated irreducible quadratic", group: "Case IV", start: "## Worked examples" },
  { id: "chapter-5-quick-revision", topic: "5-quick-revision", title: "Chapter 5 Quick Revision", group: "Revision" },
];

export function isChapter5Guided(grade: string, subject: string, module: string, topic: string) {
  return grade === "11th" && subject === "math" && module === "partial-fractions" &&
    CHAPTER5_GUIDE.some(section => section.topic === topic);
}

export function splitChapter5Guide(topic: string, markdown: string) {
  const sections = CHAPTER5_GUIDE.filter(section => section.topic === topic);
  if (!sections.length) return [];
  const lines = markdown.split("\n");
  const starts = sections.map(section =>
    section.start ? lines.findIndex(line => line.startsWith(section.start!)) : 0,
  );
  // Fail open to the original reader if an author later renames/removes a marker.
  if (starts.some((n, i) => n < 0 || (i > 0 && n <= starts[i - 1]))) return [];
  return sections.map((section, i) => ({
    ...section,
    markdown: lines.slice(starts[i], starts[i + 1] ?? lines.length).join("\n"),
  }));
}


export type Chapter5GuidePage = Chapter5GuideSection & { markdown: string };

export function chapter5ContainsHeading(markdown: string, fragment: string) {
  return markdown.split("\n").some(line => {
    const m = line.match(/^#{1,6}\s+(.+)$/);
    if (!m) return false;
    return slugifyHeading(m[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")) === fragment
      || slugifyHeading(m[1]) === fragment;
  });
}

/** Pure selection logic shared by direct links and the browser history listener.
 * Legacy chapter/topic hashes retain the full-reader fallback when outside this lesson. */
export function resolveChapter5GuideSelection(
  pages: Chapter5GuidePage[],
  search: string,
  hash: string,
  legacySubtopics: readonly { id: string }[],
  hasExplanation: boolean,
) {
  const params = new URLSearchParams(search);
  const requested = params.get("section");
  if (requested === "all" || requested === "extra" && hasExplanation) return requested;
  const direct = pages.find(page => page.id === requested);
  if (direct) return direct.id;

  let fragment = hash.replace(/^#/, "");
  try { fragment = decodeURIComponent(fragment); } catch { /* malformed old hash: preserve fallback */ }
  if (fragment === "unified-explanation" && hasExplanation) return "extra";
  if (fragment) {
    const fromFragment = pages.find(page => page.id === fragment || chapter5ContainsHeading(page.markdown, fragment));
    if (fromFragment) return fromFragment.id;
    if (fragment.startsWith("chapter-topic-") || /^example-[4-8]$/.test(fragment)) return "all";
  }

  const legacySub = Number(params.get("subtopic") ?? "-1");
  const legacyHeading = Number.isInteger(legacySub) && legacySub >= 0 ? legacySubtopics[legacySub]?.id : undefined;
  if (legacyHeading) {
    const fromLegacy = pages.find(page => chapter5ContainsHeading(page.markdown, legacyHeading));
    if (fromLegacy) return fromLegacy.id;
  }
  return pages[0]?.id ?? "";
}


/** Keep the source intact. Collapse only explicitly marked solutions; the graph
 * or heading after each example remains outside the disclosure. */
export type Chapter5ReadingBlock = { kind: "markdown" | "solution"; markdown: string };
export function splitChapter5SolutionBlocks(markdown: string): Chapter5ReadingBlock[] {
  const lines = markdown.split("\n");
  const blocks: Chapter5ReadingBlock[] = [];
  let cursor = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*\*\*Solution\*\*\s*$/.test(lines[i])) continue;
    const prefix = lines.slice(cursor, i).join("\n");
    if (prefix.trim()) blocks.push({ kind: "markdown", markdown: prefix });
    let end = i + 1;
    while (end < lines.length && !/^#{1,4}\s+/.test(lines[end])) end++;
    const solution = lines.slice(i + 1, end).join("\n");
    if (solution.trim()) blocks.push({ kind: "solution", markdown: solution });
    else blocks.push({ kind: "markdown", markdown: lines[i] });
    cursor = end;
    i = end - 1;
  }
  const tail = lines.slice(cursor).join("\n");
  if (tail.trim()) blocks.push({ kind: "markdown", markdown: tail });
  return blocks;
}


/** Each authored example keeps its question in the summary and all supporting
 * notes, solution steps, answer and example-specific visuals in one disclosure.
 * Non-example headings and theory are preserved verbatim. */
export type Chapter5ExampleBlock =
  | { kind: "markdown"; markdown: string }
  | { kind: "example"; title: string; number: string; statement: string; body: string; questionVisual?: QuestionVisual };

export function splitChapter5ExampleCards(markdown: string): Chapter5ExampleBlock[] {
  const lines = markdown.split("\n");
  const blocks: Chapter5ExampleBlock[] = [];
  let cursor = 0;
  for (let i = 0; i < lines.length; i++) {
    const heading = lines[i].match(/^### (Example (\d+(?:\.\d+)*)\b.*)$/);
    if (!heading) continue;
    let end = i + 1;
    while (end < lines.length && !/^#{1,3}\s+/.test(lines[end])) end++;
    let start = i + 1;
    while (start < end && !lines[start].trim()) start++;
    let statementEnd = start;
    while (statementEnd < end && lines[statementEnd].trim()) statementEnd++;
    const statement = lines.slice(start, statementEnd).join(" ").trim();
    if (!statement || !lines.slice(statementEnd, end).some(line => /^\s*\*\*Solution\*\*\s*$/.test(line))) continue;
    const prefix = lines.slice(cursor, i).join("\n");
    if (prefix.trim()) blocks.push({ kind: "markdown", markdown: prefix });
    const body = lines.slice(statementEnd, end).join("\n");
    const visual = splitExampleQuestionVisual(body);
    blocks.push({
      kind: "example", title: heading[1], number: heading[2], statement,
      body: visual ? [visual.before, visual.after].filter(Boolean).join("\n\n") : body,
      questionVisual: visual?.questionVisual,
    });
    cursor = end;
    i = end - 1;
  }
  const tail = lines.slice(cursor).join("\n");
  if (tail.trim()) blocks.push({ kind: "markdown", markdown: tail });
  return blocks;
}

/** Presentation-only: remove a confirmed duplicated question prefix and unwrap
 * the introductory note as ordinary prose. The authored solution is unchanged. */
export function chapter5QuestionSolution(markdown: string, statement?: string) {
  let body = markdown.trim();
  if (statement) {
    const prefix = body.match(/^## Solution\s*\n+Exercise 5\.[12] Q\d+\s*\n+([^\n]+)\s*(?:\n|$)/i);
    const normalize = (value: string) => value.replace(/\s+/g, " ").trim();
    if (prefix && normalize(prefix[1]) === normalize(statement)) body = body.slice(prefix[0].length).trimStart();
  }
  // Keep the educational summary, but no synthetic Worked illustration card/header.
  body = body.replace(/^:::note\s*\n([\s\S]*?)\n:::\s*(?:\n|$)/, (_match, note: string) => `${note.trim()}\n\n`);
  return body;
}

/** Make the book's numbered subtopics addressable without changing the source. */
export function chapter5NumberedSubtopics(markdown: string) {
  return markdown.replace(/^-[ \t]+(5\.1\.[12] (?:Proper|Improper) Rational Fraction):[ \t]*(.+)$/gm, "### $1\n\n$2\n");
}


/** Lightweight, cached textbook figures; keep the main interactive explorations. */
export function chapter5StaticFigures(markdown: string, inExample = false) {
  const folder = "/academy/11th/math/05-partial-fractions/figures";
  const image = (name: string, caption: string) => `![${caption}](${folder}/${name}.svg)`;
  let text = markdown.replace(
    /:::note\s*\n\s*\*\*Combine and resolve\*\*[\s\S]*?\n:::/,
    note => {
      const check = note.split("\n").find(line => line.startsWith("Both directions are equivalent."));
      return `${image("what-are-partial-fractions", "Partial fraction resolution reverses common-denominator addition.")}${check ? "\n\n" + check : ""}`;
    }
  ).replace(
    /- Identity: holds true for ALL values of the variable[^\n]+/,
    match => `${match}\n\n${image("conditional-vs-identity", "A conditional equation intersects at particular values; an identity overlaps everywhere.")}`
  ).replace(
    /\*\*Interactive Visual · Improper Fraction Quotient/g,
    "**Visual · Improper Fraction Quotient"
  ).replace(
    /:::sim\{type="interactive-graph" expr="\(x\^2\+1\)\/\(x\^2-1\);2\/\(x\^2-1\);1"[^}]*\}\s*\n:::/g,
    image("quotient-remainder", "Quotient and proper remainder: the original function approaches y = 1.")
  ).replace(
    /Visual number-line guide showing open holes in Case I, Case II, irreducible quadratics \(no holes!\), and canceled factors\.\s*\n:::/,
    match => `${match}\n\n${image("excluded-roots", "Open circles identify excluded values in the original denominator.")}`
  );
  if (inExample) {
    const presets: Record<string, [string, string]> = {
      u5_asymptotes: ["distinct-linear-poles", "Reference graph: two distinct linear poles (A = 4, B = 3)."],
      u5_repeated_pole: ["repeated-linear-pole", "Reference graph: first, second and third powers at the same pole."],
      u5_quadratic_decomp: ["irreducible-quadratic", "Reference graph: the linear pole and smooth quadratic component (c = 1)."],
    };
    text = text.replace(/:::sim\{type="partial-fractions" preset="([^"]+)"\}\s*\n:::/g, (match, preset: string) => {
      const figure = presets[preset];
      return figure ? image(...figure) : match;
    }).replace(/^Adjust A and B in (.+?) to watch the composite rational curve morph live around (.+)$/gm, "Compare the components of $1 with A = 4 and B = 3 around $2.")
      .replace(/Flip the sign of A or B to watch the branches reverse immediately!/g, "Changing the sign of either coefficient reverses that component's branches.")
      .replace(/Try zeroing A and C to see the symmetric same-sign spike of (.+?), then bring C back to watch the steep opposite-sign cube pole dominate!/g, "The even-power term $1 has a symmetric same-sign spike, while the cube term has opposite signs on the two sides.")
      .replace(/^Slide c in (.+?) to compare (.+)$/gm, "With c = 1 in $1, compare $2.");
  }
  return text;
}

/** Keep textbook material visible; group the added equality/domain deep dive in one disclosure. */
export function splitChapter5SupplementaryTheory(markdown: string) {
  const start = markdown.search(/:::note\s*\n\s*\*\*What does equality mean\?\*\*/);
  const end = markdown.indexOf("## Rational Fraction:", Math.max(0, start));
  const domainStart = markdown.indexOf("### Domain of an Identity", Math.max(0, start));
  if (start < 0 || domainStart <= start || end <= domainStart) return null;
  return { before: markdown.slice(0, start), extra: markdown.slice(start, domainStart), domain: markdown.slice(domainStart, end), after: markdown.slice(end) };
}
