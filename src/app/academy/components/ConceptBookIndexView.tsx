"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { SubjectConcept } from "@/lib/content/concepts";
import styles from "./PublicSubjectTabs.module.css";
import AcademyLessonMarkdownClient from "./AcademyLessonMarkdownClient";

type Props = {
  subjectTitle: string;
  subjectSlug: string;
  concepts: SubjectConcept[];
  baseHref?: string;
  compactPublic?: boolean;
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function ConceptBookIndexView({
  subjectTitle,
  subjectSlug,
  concepts,
  baseHref = `/academy/11th/${subjectSlug}`,
  compactPublic = false,
}: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLetter, setSelectedLetter] = useState<string>("ALL");
  const [selectedDomain, setSelectedDomain] = useState<string>("ALL");
  const [expandedSlugs, setExpandedSlugs] = useState<Record<string, boolean>>({});

  const toggleExpand = (slug: string) => {
    setExpandedSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  // Extract all unique domains
  const domains = useMemo(() => {
    const set = new Set<string>();
    for (const c of concepts) {
      if (c.domain) set.add(c.domain);
    }
    return Array.from(set).sort();
  }, [concepts]);

  // Set of letters that actually have concepts
  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const c of concepts) {
      if (c.letter) set.add(c.letter);
    }
    return set;
  }, [concepts]);

  // Filtered concepts based on search, letter, and domain
  const filteredConcepts = useMemo(() => {
    return concepts.filter((c) => {
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = c.title.toLowerCase().includes(q);
        const matchesSummary = c.summary.toLowerCase().includes(q);
        const matchesDomain = c.domain.toLowerCase().includes(q);
        const matchesTags = c.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesSummary && !matchesDomain && !matchesTags) {
          return false;
        }
      }

      // Letter filter
      if (selectedLetter !== "ALL") {
        if (c.letter !== selectedLetter) return false;
      }

      // Domain filter
      if (selectedDomain !== "ALL") {
        if (c.domain !== selectedDomain) return false;
      }

      return true;
    });
  }, [concepts, searchQuery, selectedLetter, selectedDomain]);

  // Group filtered concepts by letter
  const grouped = useMemo(() => {
    const map: Record<string, SubjectConcept[]> = {};
    for (const c of filteredConcepts) {
      const l = c.letter || "#";
      if (!map[l]) map[l] = [];
      map[l].push(c);
    }
    // Return sorted keys
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredConcepts]);

  return (
    <div className={compactPublic ? styles.concepts : "space-y-8 pb-16"} data-public-concepts={compactPublic || undefined}>
      {/* 1. Header Banner */}
      <div className={compactPublic ? styles.conceptHead : "rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#0F172A]/40 p-6 sm:p-8 shadow-xs"}>
        <div className={compactPublic ? styles.conceptBanner : "flex flex-col md:flex-row md:items-center justify-between gap-6"}>
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#00D2B4]/10 text-[#009688] dark:text-[#00D2B4]">
              <span className="material-symbols-outlined text-sm">menu_book</span>
              <span>FIRST PRINCIPLES • BOOK INDEX</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0F172A] dark:text-white">
              {subjectTitle} Concept Library
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              The canonical A–Z reference index of mathematical concepts, definitions, and theorems.
              Each entry connects theoretical building blocks to syllabus textbook chapters and real-world applications.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <div className="text-right">
              <div className="text-3xl font-black text-[#0F172A] dark:text-white font-mono">
                {concepts.length}
              </div>
              <div className="text-xs uppercase tracking-wider text-slate-500 font-mono">
                Indexed Concepts
              </div>
            </div>
          </div>
        </div>

        {/* 2. Search & Controls */}
        <div className={compactPublic ? styles.conceptControls : "mt-6 pt-6 border-t border-slate-100 dark:border-neutral-800 space-y-4"}>
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search concepts, theorems, or formulas (e.g. Rational Expression, Partial Fractions, Rank)..."
              className="w-full rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-[#141A28] pl-11 pr-4 py-3 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#00D2B4]/50 focus:border-[#00D2B4]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                Clear
              </button>
            )}
          </div>

          {/* Alphabet Bar (Book Index Style) */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 pt-2">
            <button
              onClick={() => setSelectedLetter("ALL")}
              className={`rounded-lg px-2.5 py-1 text-xs font-mono font-bold transition-all ${
                selectedLetter === "ALL"
                  ? "bg-[#0F172A] text-white dark:bg-[#00D2B4] dark:text-[#0F172A] shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-neutral-800"
              }`}
            >
              ALL
            </button>
            {ALPHABET.map((char) => {
              const hasItems = availableLetters.has(char);
              const isSelected = selectedLetter === char;
              return (
                <button
                  key={char}
                  disabled={!hasItems}
                  onClick={() => setSelectedLetter(char)}
                  className={`min-w-[28px] h-7 rounded-lg text-xs font-mono font-bold transition-all ${
                    isSelected
                      ? "bg-[#0F172A] text-white dark:bg-[#00D2B4] dark:text-[#0F172A] shadow-xs"
                      : hasItems
                      ? "text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-neutral-800"
                      : "text-slate-300 dark:text-neutral-700 cursor-not-allowed opacity-40"
                  }`}
                >
                  {char}
                </button>
              );
            })}
          </div>

          {/* Domain Filter Pills */}
          {domains.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              <span className="text-xs font-mono uppercase text-slate-500 mr-1">Domain:</span>
              <button
                onClick={() => setSelectedDomain("ALL")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                  selectedDomain === "ALL"
                    ? "bg-[#0F172A] text-white dark:bg-white dark:text-[#0F172A] font-bold"
                    : "bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                }`}
              >
                All Domains
              </button>
              {domains.map((dom) => (
                <button
                  key={dom}
                  onClick={() => setSelectedDomain(dom)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    selectedDomain === dom
                      ? "bg-[#0F172A] text-white dark:bg-white dark:text-[#0F172A] font-bold"
                      : "bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                  }`}
                >
                  {dom}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. Empty State */}
      {grouped.length === 0 && (
        <div className="text-center py-16 rounded-2xl border border-dashed border-slate-300 dark:border-neutral-800 bg-white dark:bg-[#0F172A]/20 p-8">
          <span className="material-symbols-outlined text-4xl text-slate-400 mb-2">
            search_off
          </span>
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">
            No concepts match your filter
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Try adjusting your search query or reset the letter filter to view all indexed concepts.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedLetter("ALL");
              setSelectedDomain("ALL");
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-[#00D2B4] dark:text-[#0F172A] text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* 4. Alphabetical Book Index Listing */}
      <div className={compactPublic ? styles.conceptDirectory : "space-y-10"}>
        {grouped.map(([letter, items]) => (
          <div key={letter} className="space-y-4">
            {/* Letter Sticky Section Header */}
            <div className="flex items-center gap-3 border-b-2 border-slate-200 dark:border-neutral-800 pb-2">
              <span className="text-2xl font-black text-[#00D2B4] font-mono">
                {letter}
              </span>
              <span className="text-xs uppercase font-mono text-slate-500">
                ({items.length} {items.length === 1 ? "entry" : "entries"})
              </span>
            </div>

            {/* Concept Cards Grid */}
            <div className="grid grid-cols-1 gap-4">
              {items.map((concept) => {
                const isExpanded = !!expandedSlugs[concept.slug];
                return (
                  <div
                    key={concept.slug}
                    id={`concept-${concept.slug}`}
                    className={compactPublic ? styles.conceptRow : "rounded-xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#0C1220] p-5 sm:p-6 transition-all shadow-xs hover:border-[#00D2B4]/40"}
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white">
                            {concept.title}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-slate-300">
                            {concept.domain}
                          </span>
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {concept.summary}
                        </p>

                        {/* Formula Badge (if present) */}
                        {concept.formula && (
                          <div className={compactPublic ? styles.conceptFormula : "my-2.5 px-3.5 py-2 rounded-xl bg-slate-50/90 dark:bg-[#141A28]/90 border border-slate-200/70 dark:border-neutral-800"}>
                            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold mb-0.5">
                              Key Formula:
                            </div>
                            <div className="text-sm text-slate-800 dark:text-slate-200 overflow-x-auto py-1">
                              <AcademyLessonMarkdownClient markdown={`$$\n${concept.formula}\n$$`} />
                            </div>
                          </div>
                        )}

                        {/* Textbook Cross References */}
                        {concept.textbookReferences.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                            <span className="font-mono text-slate-500 font-semibold flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm text-[#00D2B4]">
                                auto_stories
                              </span>
                              Syllabus References:
                            </span>
                            {concept.textbookReferences.map((ref, i) => (
                              <Link
                                key={i}
                                href={ref.href}
                                className={compactPublic ? styles.conceptReference : "inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#00D2B4]/10 hover:bg-[#00D2B4]/20 text-[#00796B] dark:text-[#00D2B4] font-medium transition-colors"}
                              >
                                <span>{ref.label}</span>
                                <span className="font-mono text-[10px]">↗</span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Expand / Read Button */}
                      <div className="shrink-0 flex items-center gap-2 self-start">
                        <button
                          onClick={() => toggleExpand(concept.slug)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base">
                            {isExpanded ? "unfold_less" : "psychology"}
                          </span>
                          <span>{isExpanded ? "Collapse" : "Deep Dive"}</span>
                        </button>
                        <Link
                          href={`/concepts/${concept.subject}/${concept.slug}`}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:text-[#0F172A] dark:hover:text-white transition-colors"
                          title="Open standalone page"
                        >
                          <span className="material-symbols-outlined text-base">open_in_new</span>
                        </Link>
                      </div>
                    </div>

                    {/* Expandable Deep-Dive Content Body */}
                    {isExpanded && (
                      <div className="mt-6 pt-6 border-t border-slate-100 dark:border-neutral-800">
                        <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A] dark:prose-headings:text-slate-100 text-sm">
                          <AcademyLessonMarkdownClient markdown={concept.content} />
                        </article>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
