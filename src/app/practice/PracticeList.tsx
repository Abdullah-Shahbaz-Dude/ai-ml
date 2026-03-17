"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  DIFFICULTY_LABELS,
  type PracticeCategory,
  type PracticeQuestion,
  type PracticeSection,
} from "@/lib/content/practice-types";

const DIFFICULTY_CLASSES: Record<string, string> = {
  beginner: "bg-slate-100 text-slate-700 border-slate-200",
  easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  hard: "bg-red-50 text-red-700 border-red-200",
};

type Props = {
  categories: PracticeCategory[];
  sections: PracticeSection[];
  questions: PracticeQuestion[];
};

export default function PracticeList({
  categories,
  sections,
  questions,
}: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [sectionId, setSectionId] = useState<string>("");
  const [difficulty, setDifficulty] = useState<string>("");

  const sectionsInCategory = useMemo(
    () => (categoryId ? sections.filter((s) => s.categoryId === categoryId) : sections),
    [sections, categoryId]
  );

  const filteredQuestions = useMemo(() => {
    let list = questions;
    if (categoryId) list = list.filter((q) => q.categoryId === categoryId);
    if (sectionId) list = list.filter((q) => q.sectionId === sectionId);
    if (difficulty) list = list.filter((q) => q.difficulty === difficulty);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (x) =>
          x.title.toLowerCase().includes(q) ||
          x.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [questions, categoryId, sectionId, difficulty, searchQuery]);

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? id;
  const sectionName = (id: string) => sections.find((s) => s.id === id)?.name ?? id;

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Practice
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Coding exercises to test what you learned. Pick a category, filter by
          difficulty, and solve in the built-in Python environment.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <input
          type="search"
          placeholder="Search questions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          aria-label="Search questions"
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Category
          </span>
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setSectionId("");
            }}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-700"
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Section
          </span>
          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-700"
          >
            <option value="">All</option>
            {sectionsInCategory.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Difficulty
          </span>
          {(["beginner", "easy", "medium", "hard"] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(difficulty === d ? "" : d)}
              className={`rounded-lg border px-2 py-1 text-[11px] font-medium ${
                difficulty === d
                  ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {DIFFICULTY_LABELS[d]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3">
        {filteredQuestions.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
            No questions match the current filters.
          </p>
        ) : (
          filteredQuestions.map((q) => (
            <Link
              key={q.id}
              href={`/practice/${q.id}`}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left shadow-sm transition hover:border-emerald-300 hover:bg-slate-100"
            >
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-slate-900">{q.title}</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {categoryName(q.categoryId)} · {sectionName(q.sectionId)}
                </p>
              </div>
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${DIFFICULTY_CLASSES[q.difficulty] ?? DIFFICULTY_CLASSES.beginner}`}
              >
                {DIFFICULTY_LABELS[q.difficulty]}
              </span>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
