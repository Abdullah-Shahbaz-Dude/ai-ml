"use client";

import Link from "next/link";
import { useState } from "react";

interface Category {
  slug: string;
  title: string;
  description: string;
  topics: string[];
  chapters: Chapter[];
}

interface Chapter {
  title: string;
  description: string;
  slug: string;
}

interface Props {
  categories: Category[];
  sectionTitle: string;
  sectionDescription: string;
  sectionSlug: string;
  defaultCategory?: string;
}

export default function LearnMainPageClient({ 
  categories, 
  sectionTitle, 
  sectionDescription, 
  sectionSlug,
  defaultCategory 
}: Props) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleCategory = (slug: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(slug)) {
        newSet.delete(slug);
      } else {
        newSet.add(slug);
      }
      return newSet;
    });
  };

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / {sectionTitle}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {sectionTitle}
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          {sectionDescription}
        </p>
      </header>

      <div className="relative flex gap-6">
        <aside
          className="sticky top-4 w-64 shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-4"
          aria-label="Categories list"
        >
          <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            {sectionTitle} Categories
          </p>
          <nav className="space-y-2">
            {categories.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/${sectionSlug}/${category.slug}`}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                >
                  {category.title}
                </Link>
                <div className="ml-3 space-y-0.5">
                  {(expandedCategories.has(category.slug) ? category.topics : category.topics.slice(0, 3)).map((topic, index) => {
                    return (
                      <Link
                        key={index}
                        href={`/learn/${sectionSlug}/${category.slug}?topic=${encodeURIComponent(topic)}`}
                        className="block text-xs text-slate-500 hover:text-emerald-600 hover:font-medium transition-all duration-200"
                      >
                        • {topic}
                      </Link>
                    );
                  })}
                  {category.topics.length > 3 && (
                    <button
                      onClick={() => toggleCategory(category.slug)}
                      className="text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      {expandedCategories.has(category.slug) 
                        ? '- Show less' 
                        : `+${category.topics.length - 3} more`
                      }
                    </button>
                  )}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="space-y-3">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/learn/${sectionSlug}/${category.slug}`}
                className="block rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100 transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-slate-900 mb-1">
                      {category.title}
                    </h3>
                    <p className="text-sm text-slate-600 mb-2">
                      {category.description}
                    </p>
                  </div>
                  <svg className="h-5 w-5 text-slate-400 hover:text-emerald-500 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
