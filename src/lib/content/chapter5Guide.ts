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
