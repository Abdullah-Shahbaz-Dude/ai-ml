/** Top-level references to a real chapter practice question.
 * The marker contains only identity; statement and solution come from the manifest
 * and authored solution loaded through the existing chapter exercise catalog.
 */
export type AcademicQuestionBlock =
  | { kind: "markdown"; markdown: string }
  | { kind: "question"; group: string; number: number }
  | { kind: "unavailable" };

const marker = /^:::practice-question\{group="((?:questions|exercise|review-exercise)-[a-z0-9]+(?:-[a-z0-9]+)*)" number="([1-9]\d*)"\}$/;

export function splitAcademicQuestionMarkers(markdown: string): AcademicQuestionBlock[] {
  // Preserve original Markdown byte-for-byte when this feature isn't used.
  if (!markdown.includes(":::practice-question")) return [{ kind: "markdown", markdown }];
  const blocks: AcademicQuestionBlock[] = [];
  const seen = new Set<string>();
  let pending: string[] = [];
  let fence: { char: string; length: number } | null = null;
  let math = false;
  let directiveDepth = 0;
  let comment = false;
  const flush = () => {
    const text = pending.join("\n");
    if (text.trim()) blocks.push({ kind: "markdown", markdown: text });
    pending = [];
  };
  for (const line of markdown.split("\n")) {
    const trimmed = line.trim();
    if (fence) {
      const end = trimmed.match(/^(\x60{3,}|~{3,})\s*$/);
      if (end && end[1][0] === fence.char && end[1].length >= fence.length) fence = null;
      pending.push(line); continue;
    }
    if (comment) {
      if (line.includes("-->")) comment = false;
      pending.push(line); continue;
    }
    if (math) {
      if (trimmed.includes("$$")) math = false;
      pending.push(line); continue;
    }
    if (line.includes("<!--") && !line.includes("-->")) comment = true;
    const openingFence = line.match(/^\s{0,3}(\x60{3,}|~{3,})/);
    if (openingFence) { fence = { char: openingFence[1][0], length: openingFence[1].length }; pending.push(line); continue; }
    if (trimmed.startsWith("$$") && (trimmed.match(/\$\$/g)?.length ?? 0) % 2 === 1) { math = true; pending.push(line); continue; }
    if (trimmed === ":::") { directiveDepth = Math.max(0, directiveDepth - 1); pending.push(line); continue; }
    if (/^:::practice-question\b/.test(line) && directiveDepth === 0 && !comment) {
      flush();
      const match = line.match(marker);
      const number = match ? Number(match[2]) : 0;
      if (!match || !Number.isSafeInteger(number)) { blocks.push({ kind: "unavailable" }); continue; }
      const key = match[1] + ":" + number;
      if (!seen.has(key)) { seen.add(key); blocks.push({ kind: "question", group: match[1], number }); }
      continue;
    }
    // question-visual is a standalone example metadata line, not a block directive.
    if (/^:::[a-z]/i.test(trimmed) && !/^:::(?:practice-question|question-visual)\b/.test(trimmed)) directiveDepth++;
    pending.push(line);
  }
  flush();
  return blocks;
}
