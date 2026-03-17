/**
 * Shared types and constants for Practice. Safe to import in client components.
 * Server-only data loading lives in practice.ts (uses node:fs).
 */

export type PracticeCategory = {
  id: string;
  name: string;
};

export type PracticeSection = {
  id: string;
  name: string;
  categoryId: string;
};

export type PracticeQuestion = {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "easy" | "medium" | "hard";
  categoryId: string;
  sectionId: string;
  starterCode: string;
  testCases: { input: string; expectedOutput: string }[];
};

export const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: "Beginner",
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
