import fs from "node:fs";
import path from "node:path";
import type {
  PracticeCategory,
  PracticeQuestion,
  PracticeSection,
} from "./practice-types";

export type { PracticeCategory, PracticeQuestion, PracticeSection } from "./practice-types";
export { DIFFICULTY_LABELS } from "./practice-types";

type PracticeData = {
  categories: PracticeCategory[];
  sections: PracticeSection[];
  questions: PracticeQuestion[];
};

let cached: PracticeData | null = null;

function loadData(): PracticeData {
  if (cached) return cached;
  const filePath = path.join(process.cwd(), "content", "practice", "questions.json");
  const raw = fs.readFileSync(filePath, "utf8");
  cached = JSON.parse(raw) as PracticeData;
  return cached;
}

export function getCategories(): PracticeCategory[] {
  return loadData().categories;
}

export function getSections(): PracticeSection[] {
  return loadData().sections;
}

export function getSectionsByCategory(categoryId: string): PracticeSection[] {
  return getSections().filter((s) => s.categoryId === categoryId);
}

export type PracticeFilters = {
  categoryId?: string;
  sectionId?: string;
  difficulty?: string;
};

export function getQuestions(filters?: PracticeFilters): PracticeQuestion[] {
  let list = loadData().questions;
  if (filters?.categoryId) {
    list = list.filter((q) => q.categoryId === filters.categoryId);
  }
  if (filters?.sectionId) {
    list = list.filter((q) => q.sectionId === filters.sectionId);
  }
  if (filters?.difficulty) {
    list = list.filter((q) => q.difficulty === filters.difficulty);
  }
  return list;
}

export function getQuestionById(id: string): PracticeQuestion | null {
  return loadData().questions.find((q) => q.id === id) ?? null;
}
