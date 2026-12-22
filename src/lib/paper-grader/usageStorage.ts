import { FREE_PAPER_GRADES } from "./types";

export const PAPER_GRADER_USAGE_KEY = "firstprinciples:paper_grader_free_grades_v1";
export const PAPER_GRADER_USAGE_EVENT = "toi_paper_grader_usage_changed";

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

export function readPaperGraderUsage(): number {
  if (!canUseStorage()) return 0;
  try {
    const raw = localStorage.getItem(PAPER_GRADER_USAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return Math.min(parsed, FREE_PAPER_GRADES);
  } catch {
    return 0;
  }
}

export function writePaperGraderUsage(count: number): void {
  if (!canUseStorage()) return;
  try {
    const safe = Math.max(0, Math.min(FREE_PAPER_GRADES, Math.floor(count)));
    localStorage.setItem(PAPER_GRADER_USAGE_KEY, String(safe));
    window.dispatchEvent(new Event(PAPER_GRADER_USAGE_EVENT));
  } catch {
    // Ignore private-mode storage failures; the UI still gates on in-memory state.
  }
}

export function remainingFreePaperGrades(used: number): number {
  return Math.max(0, FREE_PAPER_GRADES - used);
}

export function subscribePaperGraderUsage(onStoreChange: () => void): () => void {
  if (!canUseStorage()) return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(PAPER_GRADER_USAGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(PAPER_GRADER_USAGE_EVENT, handler);
  };
}
