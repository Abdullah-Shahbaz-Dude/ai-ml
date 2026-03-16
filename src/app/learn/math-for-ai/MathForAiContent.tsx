"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { LearnTopicMeta } from "@/lib/content/learn";

const CATEGORIES = [
  { slug: "", label: "All" },
  { slug: "calculus", label: "Calculus" },
  { slug: "linear-algebra", label: "Linear algebra" },
  { slug: "statistics", label: "Statistics" },
] as const;

type TopicItem = LearnTopicMeta | { slug: string; frontmatter: { title: string; description: string } };

type Props = {
  topics: LearnTopicMeta[];
  showMatrixDemo: boolean;
};

export default function MathForAiContent({ topics, showMatrixDemo }: Props) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "";
  const [searchQuery, setSearchQuery] = useState("");
  const [contentsOpen, setContentsOpen] = useState(false);

  const allItems: TopicItem[] = useMemo(() => {
    const list: TopicItem[] = [...topics];
    if (showMatrixDemo) {
      list.push({
        slug: "matrix-mixing-eigenvectors",
        frontmatter: {
          title: "Matrix mixing & eigenvectors (demo)",
          description: "Your interactive visualization embedded inside the site.",
        },
      });
    }
    return list;
  }, [topics, showMatrixDemo]);

  const filteredByCategory = useMemo(() => {
    if (!categoryParam) return allItems;
    const cat = (t: TopicItem) => "category" in t.frontmatter && (t.frontmatter as { category?: string }).category;
    if (categoryParam === "linear-algebra") {
      return allItems.filter(
        (t) => cat(t) === "linear-algebra" || t.slug === "matrix-mixing-eigenvectors"
      );
    }
    return allItems.filter((t) => cat(t) === categoryParam);
  }, [allItems, categoryParam]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return filteredByCategory;
    const q = searchQuery.trim().toLowerCase();
    return filteredByCategory.filter(
      (t) =>
        t.frontmatter.title.toLowerCase().includes(q) ||
        t.frontmatter.description.toLowerCase().includes(q)
    );
  }, [filteredByCategory, searchQuery]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-800 pb-4">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = slug ? `/learn/math-for-ai?category=${slug}` : "/learn/math-for-ai";
            const isActive = (slug === "" && !categoryParam) || slug === categoryParam;
            return (
              <Link
                key={slug || "all"}
                href={href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="search"
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
            aria-label="Search topics"
          />
          <button
            type="button"
            onClick={() => setContentsOpen((o) => !o)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              contentsOpen
                ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
            aria-expanded={contentsOpen}
            aria-label="Toggle contents list"
          >
            Contents
          </button>
        </div>
      </div>

      <div className="relative flex gap-6">
        {contentsOpen && (
          <aside
            className="sticky top-4 w-56 shrink-0 rounded-xl border border-slate-800 bg-slate-900/80 p-3"
            aria-label="Topics list"
          >
            <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Topics
            </p>
            <nav className="flex flex-col gap-0.5">
              {filteredItems.length === 0 ? (
                <p className="text-xs text-slate-500">No topics match.</p>
              ) : (
                filteredItems.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/learn/math-for-ai/${item.slug}`}
                    className="rounded-md px-2 py-1.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-slate-100"
                  >
                    {item.frontmatter.title}
                  </Link>
                ))
              )}
            </nav>
          </aside>
        )}

        <div className="min-w-0 flex-1">
          <div className="grid gap-4 md:grid-cols-2">
            {filteredItems.map((item) => (
              <Link
                key={item.slug}
                href={`/learn/math-for-ai/${item.slug}`}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
              >
                <h2 className="mb-1 text-sm font-semibold text-slate-50">
                  {item.frontmatter.title}
                </h2>
                <p className="text-xs text-slate-300">
                  {item.frontmatter.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
