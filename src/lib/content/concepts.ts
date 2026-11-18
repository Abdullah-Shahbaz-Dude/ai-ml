import fs from "fs/promises";
import path from "path";

export type TextbookReference = {
  label: string;
  href: string;
};

export type SubjectConcept = {
  title: string;
  slug: string;
  subject: string;
  letter: string;
  domain: string;
  summary: string;
  formula?: string;
  textbookReferences: TextbookReference[];
  tags: string[];
  relatedConcepts: string[];
  content: string;
};

const CONCEPTS_BASE_DIR = path.join(process.cwd(), "content", "concepts");

function parseConceptFrontmatter(raw: string): {
  frontmatter: Record<string, any>;
  body: string;
} {
  const match = raw.match(/^---[\s\S]*?---/);
  if (!match) {
    return { frontmatter: {}, body: raw.trim() };
  }

  const fmBlock = match[0].replace(/^---/, "").replace(/---$/, "").trim();
  const body = raw.slice(match[0].length).trim();
  const frontmatter: Record<string, any> = {};

  const lines = fmBlock.split("\n");
  let currentKey = "";
  let inArrayKey = "";

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    // Detect array item for textbookReferences (object in array)
    if (trimmed.startsWith("- label:") && inArrayKey === "textbookReferences") {
      const label = trimmed.replace("- label:", "").trim().replace(/^["']|["']$/g, "");
      frontmatter.textbookReferences = frontmatter.textbookReferences || [];
      frontmatter.textbookReferences.push({ label, href: "" });
      continue;
    }
    if (trimmed.startsWith("href:") && inArrayKey === "textbookReferences") {
      const href = trimmed.replace("href:", "").trim().replace(/^["']|["']$/g, "");
      if (frontmatter.textbookReferences && frontmatter.textbookReferences.length > 0) {
        frontmatter.textbookReferences[frontmatter.textbookReferences.length - 1].href = href;
      }
      continue;
    }

    // Detect simple array item
    if (trimmed.startsWith("- ") && inArrayKey) {
      const val = trimmed.replace(/^- /, "").trim().replace(/^["']|["']$/g, "");
      frontmatter[inArrayKey] = frontmatter[inArrayKey] || [];
      frontmatter[inArrayKey].push(val);
      continue;
    }

    const colonIdx = line.indexOf(":");
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim();
      const val = line.slice(colonIdx + 1).trim();

      if (val === "" || val === "[]") {
        inArrayKey = key;
        frontmatter[key] = [];
      } else if (val.startsWith("[") && val.endsWith("]")) {
        try {
          // Parse JSON array like ["tag1", "tag2"]
          frontmatter[key] = JSON.parse(val.replace(/'/g, '"'));
        } catch {
          frontmatter[key] = val
            .slice(1, -1)
            .split(",")
            .map((s) => s.trim().replace(/^["']|["']$/g, ""));
        }
        inArrayKey = "";
      } else {
        inArrayKey = "";
        let cleanVal = val.replace(/^["']|["']$/g, "");
        if (key === "formula") {
          // Normalize LaTeX formulas: convert escaped backslashes to single backslashes
          cleanVal = cleanVal.replace(/\\\\/g, "\\");
        } else if (val.startsWith('"') && val.endsWith('"')) {
          cleanVal = cleanVal.replace(/\\\\/g, "\\").replace(/\\"/g, '"');
        }
        frontmatter[key] = cleanVal;
      }
      currentKey = key;
    }
  }

  return { frontmatter, body };
}

/**
 * Fetch all concepts for a specific subject, sorted alphabetically by title.
 */
export async function getSubjectConcepts(subject: string): Promise<SubjectConcept[]> {
  const subjectDir = path.join(CONCEPTS_BASE_DIR, subject);
  try {
    const files = await fs.readdir(subjectDir);
    const mdxFiles = files.filter((f) => f.endsWith(".mdx") || f.endsWith(".md"));

    const concepts: SubjectConcept[] = [];

    for (const file of mdxFiles) {
      const fullPath = path.join(subjectDir, file);
      const raw = await fs.readFile(fullPath, "utf8");
      const { frontmatter, body } = parseConceptFrontmatter(raw);

      const slug = frontmatter.slug || file.replace(/\.mdx?$/, "");
      const title = frontmatter.title || slug.replace(/-/g, " ");
      const letter =
        frontmatter.letter?.toUpperCase() ||
        title.charAt(0).toUpperCase().replace(/[^A-Z]/, "#");

      concepts.push({
        title,
        slug,
        subject,
        letter,
        domain: frontmatter.domain || "Core Concepts",
        summary: frontmatter.summary || "",
        formula: frontmatter.formula || undefined,
        textbookReferences: frontmatter.textbookReferences || [],
        tags: frontmatter.tags || [],
        relatedConcepts: frontmatter.relatedConcepts || [],
        content: body,
      });
    }

    return concepts.sort((a, b) => a.title.localeCompare(b.title));
  } catch {
    return [];
  }
}

/**
 * Fetch a single concept by subject and slug.
 */
export async function getConceptBySlug(
  subject: string,
  slug: string
): Promise<SubjectConcept | null> {
  const concepts = await getSubjectConcepts(subject);
  return concepts.find((c) => c.slug === slug) || null;
}

/**
 * Group a list of concepts by their first letter (A-Z, #).
 */
export function groupConceptsByLetter(
  concepts: SubjectConcept[]
): Record<string, SubjectConcept[]> {
  const grouped: Record<string, SubjectConcept[]> = {};

  for (const c of concepts) {
    const l = c.letter || "#";
    if (!grouped[l]) grouped[l] = [];
    grouped[l].push(c);
  }

  return grouped;
}

/**
 * Returns all distinct domains/categories for a given list of concepts.
 */
export function getDistinctConceptDomains(concepts: SubjectConcept[]): string[] {
  const domains = new Set<string>();
  for (const c of concepts) {
    if (c.domain) domains.add(c.domain);
  }
  return Array.from(domains).sort();
}

/**
 * Resolves the appropriate concept subject directory or directories for a track and subject.
 */
export async function getTrackSubjectConcepts(
  trackId: string,
  subjectSlug: string
): Promise<SubjectConcept[]> {
  const subjectDirs = new Set<string>();

  // 1. Direct folder match if someone created content/concepts/[subjectSlug]
  subjectDirs.add(subjectSlug);

  // 2. Map AI & ML tracks to "ai-ml"
  const AI_TRACKS = [
    "deep-learning",
    "generative-ai-llms",
    "machine-learning",
    "ai-engineering",
    "ai-specializations",
    "math-for-ai",
  ];
  const CS_TRACKS = ["python", "dsa", "backend-engineering", "data-handling"];

  if (AI_TRACKS.includes(trackId)) {
    subjectDirs.add("ai-ml");
    if (trackId === "math-for-ai") {
      subjectDirs.add("math");
    }
  } else if (CS_TRACKS.includes(trackId)) {
    subjectDirs.add("computer");
    subjectDirs.add("ai-ml");
  } else {
    subjectDirs.add(trackId);
  }

  // Load from all matched directories and deduplicate by slug
  const conceptMap = new Map<string, SubjectConcept>();
  for (const dir of subjectDirs) {
    const list = await getSubjectConcepts(dir);
    for (const c of list) {
      if (!conceptMap.has(c.slug)) {
        conceptMap.set(c.slug, c);
      }
    }
  }

  return Array.from(conceptMap.values()).sort((a, b) => a.title.localeCompare(b.title));
}

