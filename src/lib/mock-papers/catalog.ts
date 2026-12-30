import "server-only";
import fs from "node:fs";
import path from "node:path";
import { parseAuthoredPaper, parseMarkingKey, type AuthoredPaper, type MarkingKey } from "./schema";

export const MOCK_PAPERS_PATH = "/academy/exam-prep/mock-papers";
export type PublishedMockPaper = { paper: AuthoredPaper; key: MarkingKey; paperPdfHref: string; keyPdfHref: string; draftPdfPaths?: { paper: string; key: string } };
export type MockPaperSummary = Pick<AuthoredPaper, "id" | "slug" | "title" | "board" | "year" | "grade" | "subject" | "timeMinutes" | "totalMarks" | "patternSource"> & {
  paperPdfHref: string; keyPdfHref: string;
};
const segments = (base: string) => fs.existsSync(base)
  ? fs.readdirSync(base, { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith(".")).map(e => e.name).sort()
  : [];
const readJson = (file: string): unknown => JSON.parse(fs.readFileSync(file, "utf8"));
const pdfExists = (file: string) => {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return false;
  const handle = fs.openSync(file, "r");
  try { const head = Buffer.alloc(5); fs.readSync(handle, head, 0, 5, 0); return head.toString("ascii") === "%PDF-"; }
  finally { fs.closeSync(handle); }
};
let cached: PublishedMockPaper[] | undefined;
/** Explicit private development mode; impossible to activate in a production build. */
export function draftMockPreviewEnabled() {
  return process.env.NODE_ENV === "development" && process.env.TOI_AUTHORED_MOCK_DRAFT_PREVIEW === "1";
}
function loadPapers(includeDrafts = false): PublishedMockPaper[] {
  const preview = includeDrafts && draftMockPreviewEnabled();
  if (process.env.NODE_ENV === "production" && cached) return cached;
  const base = path.join(process.cwd(), "content", "mock-papers");
  const publicBase = path.join(process.cwd(), "public", "mock-papers");
  const published: PublishedMockPaper[] = [], seen = new Set<string>();
  // Explicit fixed path segments; never use request strings as filesystem paths.
  for (const board of segments(base)) {
    if (board !== "punjab") continue;
    for (const year of segments(path.join(base, board))) {
      if (!/^20\d{2}$/.test(year)) continue;
      for (const grade of segments(path.join(base, board, year))) {
        if (!["9th", "10th", "11th", "12th"].includes(grade)) continue;
        for (const subject of segments(path.join(base, board, year, grade))) {
          if (!["physics", "math", "computer", "chemistry", "biology"].includes(subject)) continue;
          for (const slug of segments(path.join(base, board, year, grade, subject))) {
            const parts = [board, year, grade, subject, slug], dir = path.join(base, ...parts);
            const paperFile = path.join(dir, "paper.json");
            if (!fs.existsSync(paperFile)) continue;
            const raw = readJson(paperFile);
            // Drafts never appear in the published catalog or sitemap.
            if (!raw || typeof raw !== "object") continue;
            const status = (raw as { publicationStatus?: unknown }).publicationStatus;
            if (status !== "published" && !(preview && status === "draft")) continue;
            const paper = parseAuthoredPaper(raw);
            if (paper.board !== board || String(paper.year) !== year || paper.grade !== grade || paper.subject !== subject || paper.slug !== slug || seen.has(slug)) throw new Error("Published mock paper path or slug mismatch: " + slug);
            const key = parseMarkingKey(readJson(path.join(dir, "marking-key.json")), paper);
            const draft = paper.publicationStatus === "draft";
            const pdfDir = draft ? dir : path.join(publicBase, ...parts);
            const pdfPaths = { paper: path.join(pdfDir, "question-paper.pdf"), key: path.join(pdfDir, "marking-key.pdf") };
            if (!pdfExists(pdfPaths.paper) || !pdfExists(pdfPaths.key)) throw new Error("Missing printable PDFs: " + slug);
            for (const section of paper.sections) for (const group of section.groups) for (const q of group.questions) {
              for (const f of [q.figure, ...(q.parts ?? []).map(p => p.figure)]) {
                if (f && !fs.existsSync(path.join(publicBase, f.src.slice("/mock-papers/".length)))) throw new Error("Missing original mock-paper figure: " + f.src);
              }
            }
            seen.add(slug);
            const href = "/mock-papers/" + parts.join("/");
            const previewHref = "/api/mock-papers/" + slug + "/preview/";
            published.push({ paper, key, paperPdfHref: draft ? previewHref + "paper" : href + "/question-paper.pdf", keyPdfHref: draft ? previewHref + "key" : href + "/marking-key.pdf", draftPdfPaths: draft ? pdfPaths : undefined });
          }
        }
      }
    }
  }
  if (process.env.NODE_ENV === "production") cached = published;
  return published;
}
function summarize(records: PublishedMockPaper[]): MockPaperSummary[] {
  return records.map(({ paper, paperPdfHref, keyPdfHref }) => ({
    id: paper.id, slug: paper.slug, title: paper.title, board: paper.board, year: paper.year,
    grade: paper.grade, subject: paper.subject, timeMinutes: paper.timeMinutes, totalMarks: paper.totalMarks,
    patternSource: paper.patternSource, paperPdfHref, keyPdfHref,
  }));
}
export function listPublishedMockPapers(): MockPaperSummary[] { return summarize(loadPapers()); }
export function getPublishedMockPaper(slug: string): PublishedMockPaper | null {
  return loadPapers().find(({ paper }) => paper.slug === slug) ?? null;
}
export function listReviewableMockPapers(): MockPaperSummary[] { return summarize(loadPapers(true)); }
export function getReviewableMockPaper(slug: string): PublishedMockPaper | null {
  return loadPapers(true).find(({ paper }) => paper.slug === slug) ?? null;
}


// Public seasonal navigation: never surface draft/held papers.
export function getPublished2027MockLink(grade?: string, subject?: string): { href: string; label: string } | null {
  const papers = listPublishedMockPapers().filter(p => p.board === "punjab" && p.year === 2027);
  if (!papers.length) return null;
  const matching = papers.find(p => p.grade === grade && p.subject === subject);
  return matching
    ? { href: MOCK_PAPERS_PATH + "/" + matching.slug, label: "2027 Punjab mock · PDF + timed" }
    : { href: MOCK_PAPERS_PATH, label: "Browse 2027 Punjab mocks" };
}
