import { slugifyHeading } from "@/lib/slugifyHeading";

export type SubtopicSection = {
  id: string;
  index: number;
  title: string;
  shortTitle: string;
  level: number;
  content: string;
  readTimeMinutes: number;
};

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

  // Create short title: strip leading section numbering like "1.3 " or "1.3.1 "
  const shortTitle = cleaned.replace(/^(\d+(\.\d+)*)\s*[-:]?\s*/, "").trim() || cleaned;

  return { title: cleaned, shortTitle };
}

function calculateReadTime(text: string): number {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 180));
}

/**
 * Splits a topic's Markdown/MDX into distinct, bite-sized subtopics based on ## (and top-level ###) sections.
 * If the markdown has an introductory section before the first ##, it becomes "Introduction / Overview".
 */
export function splitMarkdownSubtopics(markdown: string): SubtopicSection[] {
  if (!markdown || !markdown.trim()) return [];

  const lines = markdown.split("\n");
  const rawSections: Array<{
    headingLine: string;
    level: number;
    lines: string[];
  }> = [];

  let currentHeadingLine = "";
  let currentLevel = 2;
  let currentLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Match ## or ### headings, but exclude #### Example ...
    const match = line.match(/^(#{2,3})\s+(.+)$/);

    // If it's an Example heading (e.g. `### Example 1` or `#### Example`), don't split subtopic on it
    const isExampleHeading = match && /example\b/i.test(match[2]);

    if (match && !isExampleHeading) {
      if (currentHeadingLine !== "" || currentLines.some((l) => l.trim().length > 0)) {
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
      currentLines.push(line);
    }
  }

  // Push the final section
  if (currentHeadingLine !== "" || currentLines.some((l) => l.trim().length > 0)) {
    rawSections.push({
      headingLine: currentHeadingLine,
      level: currentLevel,
      lines: currentLines,
    });
  }

  // Filter out completely empty sections
  const filtered = rawSections.filter(
    (s) => s.headingLine.trim() !== "" || s.lines.some((l) => l.trim().length > 0),
  );

  if (filtered.length <= 1) {
    // If only one section was found, return single subtopic
    const { title, shortTitle } = cleanHeadingTitle(filtered[0]?.headingLine || "Overview");
    return [
      {
        id: slugifyHeading(title || "overview"),
        index: 0,
        title: title || "Overview",
        shortTitle: shortTitle || "Overview",
        level: 2,
        content: markdown,
        readTimeMinutes: calculateReadTime(markdown),
      },
    ];
  }

  return filtered.map((sec, idx) => {
    let headingText = sec.headingLine.trim();
    if (!headingText) {
      headingText = "## Overview & Introduction";
    }

    const { title, shortTitle } = cleanHeadingTitle(headingText);
    const id = slugifyHeading(title || `section-${idx + 1}`);

    // The subtopic content starts with its heading followed by its body lines
    const content = (sec.headingLine ? `${sec.headingLine}\n\n` : "") + sec.lines.join("\n");

    return {
      id,
      index: idx,
      title: title || `Part ${idx + 1}`,
      shortTitle: shortTitle || `Part ${idx + 1}`,
      level: sec.level,
      content,
      readTimeMinutes: calculateReadTime(content),
    };
  });
}
