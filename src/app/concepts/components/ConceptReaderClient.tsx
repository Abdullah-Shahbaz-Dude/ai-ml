"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Share2,
  Check,
  Bookmark,
  List,
  ChevronRight,
  BookOpen,
  Maximize2,
  Minimize2,
} from "lucide-react";
import type { SubjectConcept } from "@/lib/content/concepts";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";
import { slugifyHeading } from "@/lib/slugifyHeading";

type Props = {
  concept: SubjectConcept;
};

function formatTocTitle(raw: string) {
  return raw
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\\to|\$\\to\$/g, "→")
    .replace(/\$([^\$]+)\$/g, "$1")
    .replace(/\\partial/g, "∂")
    .replace(/\\sigma/g, "σ")
    .trim();
}

export default function ConceptReaderClient({ concept }: Props) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [isWideMode, setIsWideMode] = useState(true);

  // Load saved width preference if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem("concept_reader_wide_mode");
      if (saved !== null) {
        setIsWideMode(saved === "true");
      }
    } catch {}
  }, []);

  const toggleWideMode = () => {
    setIsWideMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("concept_reader_wide_mode", String(next));
      } catch {}
      return next;
    });
  };

  // Extract H2 and H3 headings for dynamic Table of Contents
  const tocItems = useMemo(() => {
    const lines = concept.content.split("\n");
    const list: Array<{ title: string; slugId: string; level: number }> = [];
    for (const line of lines) {
      const h2Match = line.match(/^##\s+(.+)$/);
      const h3Match = line.match(/^###\s+(.+)$/);
      if (h2Match) {
        const rawTitle = h2Match[1];
        const title = formatTocTitle(rawTitle);
        list.push({ title, slugId: slugifyHeading(rawTitle), level: 2 });
      } else if (h3Match) {
        const rawTitle = h3Match[1];
        const title = formatTocTitle(rawTitle);
        list.push({ title, slugId: slugifyHeading(rawTitle), level: 3 });
      }
    }
    return list;
  }, [concept.content]);

  // Scroll listener for reading progress bar and active TOC heading
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, progress)));
      }

      for (let i = tocItems.length - 1; i >= 0; i--) {
        const item = tocItems[i];
        const el = document.getElementById(item.slugId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            setActiveHeadingId(item.slugId);
            return;
          }
        }
      }
      if (tocItems.length > 0 && window.scrollY < 200) {
        setActiveHeadingId(tocItems[0].slugId);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [tocItems]);

  const scrollToHeading = (slugId: string) => {
    const el = document.getElementById(slugId);
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 100;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
    setMobileTocOpen(false);
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#070B14] text-[#0F172A] dark:text-slate-100 selection:bg-[#CCFBF1] selection:text-[#0F766E] transition-colors duration-150">
      {/* 1. Global Reading Progress Bar (Fixed Top) */}
      <div
        className="fixed top-0 left-0 h-[3px] bg-[#00D2B4] z-50 transition-all duration-150"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* 2. Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-neutral-800 bg-white/95 dark:bg-[#070B14]/95 backdrop-blur-md">
        <div
          className={`mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-4 transition-all duration-200 ${
            isWideMode ? "max-w-[1680px]" : "max-w-6xl"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={`/concepts?subject=${concept.subject}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-neutral-800/80 hover:bg-slate-200/70 dark:hover:bg-neutral-700/70 border border-slate-200/80 dark:border-neutral-700 text-xs font-mono font-bold text-slate-700 dark:text-slate-200 transition-all shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#00D2B4]" />
              <span className="hidden sm:inline">Back to {concept.subject.toUpperCase()} Book Index</span>
              <span className="sm:hidden">Index</span>
            </Link>

            <span className="hidden md:inline text-slate-300 dark:text-neutral-700">|</span>

            {/* Breadcrumb path */}
            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-500 truncate">
              <Link href="/concepts" className="hover:text-[#00D2B4] transition-colors shrink-0">
                Concept Library
              </Link>
              <span>/</span>
              <span className="text-slate-800 dark:text-slate-200 font-bold truncate">
                {concept.title}
              </span>
            </div>
          </div>

          {/* Quick Actions (Width Toggle, Share, Copy Link) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleWideMode}
              title={isWideMode ? "Switch to Focused Width" : "Switch to Full Wide View"}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100/80 dark:bg-neutral-800/80 border border-slate-200/80 dark:border-neutral-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#00D2B4] transition-colors cursor-pointer"
            >
              {isWideMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Standard Width</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#00D2B4]" />
                  <span className="font-semibold text-[#00897B] dark:text-[#00D2B4]">Wide View</span>
                </>
              )}
            </button>

            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100/80 dark:bg-neutral-800/80 border border-slate-200/80 dark:border-neutral-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#00D2B4] transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#00D2B4]" />
                  <span className="text-[#00D2B4] font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 3. Main Editorial Canvas */}
      <div
        className={`mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 transition-all duration-200 ${
          isWideMode ? "max-w-[1680px]" : "max-w-6xl"
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-start">
          {/* MAIN ARTICLE CANVAS - Seamless, Full-Width, Card-less */}
          <main className="lg:col-span-8 xl:col-span-9 min-w-0 space-y-10">
            {/* ARTICLE HERO SECTION */}
            <header className="space-y-6 pb-10 border-b border-slate-200/80 dark:border-neutral-800">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-[#00D2B4]/10 text-[#00897B] dark:text-[#00D2B4] border border-[#00D2B4]/20">
                  {concept.domain}
                </span>
                <span className="px-3 py-1 rounded-lg text-xs font-mono bg-slate-100 dark:bg-neutral-800/80 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-neutral-700/60">
                  Book Index: Letter {concept.letter}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-[#0F172A] dark:text-white leading-[1.12]">
                {concept.title}
              </h1>

              <p className="text-lg sm:text-xl md:text-2xl text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-5xl">
                {concept.summary}
              </p>

              {/* CORE FORMULA CARD */}
              {concept.formula && (
                <div className="mt-6 p-5 sm:p-7 rounded-2xl bg-gradient-to-r from-slate-50 via-[#F0FDFA]/60 to-[#F0FDFA] dark:from-[#0F1726] dark:via-[#0D1D24] dark:to-[#0D1E24] border border-[#00D2B4]/30 shadow-2xs">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#00897B] dark:text-[#00D2B4] font-bold mb-3">
                    <span className="material-symbols-outlined text-base">functions</span>
                    <span>Mathematical Representation</span>
                  </div>
                  <div className="text-lg sm:text-xl md:text-2xl text-slate-900 dark:text-white overflow-x-auto py-1">
                    <AcademyLessonMarkdownClient markdown={`$$\n${concept.formula}\n$$`} />
                  </div>
                </div>
              )}
            </header>

            {/* MOBILE TOC ACCORDION */}
            {tocItems.length > 0 && (
              <div className="lg:hidden rounded-2xl border border-slate-200 dark:border-neutral-800 bg-slate-50/70 dark:bg-neutral-900/50 p-4">
                <button
                  onClick={() => setMobileTocOpen(!mobileTocOpen)}
                  className="w-full flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <List className="w-4 h-4 text-[#00D2B4]" />
                    <span>On This Page ({tocItems.length} Sections)</span>
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${mobileTocOpen ? "rotate-90" : ""}`}
                  />
                </button>
                {mobileTocOpen && (
                  <nav className="mt-3 pt-3 border-t border-slate-200/60 dark:border-neutral-800 space-y-1">
                    {tocItems.map((item) => (
                      <button
                        key={item.slugId}
                        onClick={() => scrollToHeading(item.slugId)}
                        className={`w-full text-left py-1 text-xs transition-colors block ${
                          item.level === 3 ? "pl-3 text-slate-500" : "font-medium text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {item.title}
                      </button>
                    ))}
                  </nav>
                )}
              </div>
            )}

            {/* ARTICLE BODY - Rich, Open, Full-Bleed Readability */}
            <article
              className="prose prose-slate dark:prose-invert lesson-article w-full max-w-none break-words
                text-[17px] sm:text-[18px] md:text-[19px] leading-[1.85]
                prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-p:leading-[1.85] prose-p:my-5
                prose-headings:text-[#0F172A] dark:prose-headings:text-white prose-headings:font-bold prose-headings:tracking-tight
                prose-h2:text-2xl sm:prose-h2:text-3xl lg:prose-h2:text-4xl prose-h2:font-extrabold prose-h2:mt-16 prose-h2:mb-6 prose-h2:pt-8 prose-h2:border-t prose-h2:border-slate-200/70 dark:prose-h2:border-neutral-800
                prose-h3:text-xl sm:prose-h3:text-2xl lg:prose-h3:text-3xl prose-h3:font-bold prose-h3:mt-12 prose-h3:mb-4
                prose-h4:text-lg sm:prose-h4:text-xl prose-h4:font-semibold prose-h4:mt-8 prose-h4:mb-3
                prose-li:text-[17px] sm:prose-li:text-[18px] prose-li:leading-[1.75]
                prose-strong:text-slate-900 dark:prose-strong:text-white prose-strong:font-bold
                [&_img]:w-full [&_img]:max-w-none [&_img]:my-10 [&_img]:rounded-2xl [&_img]:border [&_img]:border-slate-200/80 dark:[&_img]:border-neutral-800 [&_img]:shadow-md
                [&_.katex-display]:my-8 [&_.katex-display]:overflow-x-auto [&_.katex-display]:py-3
              "
            >
              <AcademyLessonMarkdownClient markdown={concept.content} />
            </article>

            {/* BOTTOM FOOTER NAVIGATION */}
            <div className="pt-10 border-t border-slate-200/80 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4">
              <Link
                href={`/concepts?subject=${concept.subject}`}
                className="inline-flex items-center gap-2 text-sm font-mono font-bold text-[#00897B] dark:text-[#00D2B4] hover:underline"
              >
                <span>← Back to {concept.subject.toUpperCase()} Book Index</span>
              </Link>
              <Link
                href="/concepts"
                className="inline-flex items-center gap-1.5 text-sm font-mono text-slate-500 hover:text-slate-800 dark:hover:text-white"
              >
                <span>Browse All Subjects</span>
                <span>→</span>
              </Link>
            </div>
          </main>

          {/* RIGHT STICKY EDITORIAL SIDEBAR */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-6 lg:sticky lg:top-20">
            {/* 1. TABLE OF CONTENTS */}
            {tocItems.length > 0 && (
              <div className="hidden lg:block rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-slate-50/70 dark:bg-[#0D1322] p-5 shadow-2xs">
                <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-200/80 dark:border-neutral-800 text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  <List className="w-4 h-4 text-[#00D2B4]" />
                  <span>On This Page</span>
                </div>
                <nav className="space-y-1 max-h-[55vh] overflow-y-auto scrollbar-thin text-xs">
                  {tocItems.map((item) => {
                    const isActive = activeHeadingId === item.slugId;
                    return (
                      <button
                        key={item.slugId}
                        onClick={() => scrollToHeading(item.slugId)}
                        className={`w-full text-left py-1.5 px-2.5 rounded-lg transition-all text-xs block cursor-pointer leading-snug ${
                          isActive
                            ? "bg-[#00D2B4]/15 text-[#00897B] dark:text-[#00D2B4] font-bold border-l-2 border-[#00D2B4]"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-neutral-800/60"
                        } ${item.level === 3 ? "pl-5 text-[11px]" : ""}`}
                      >
                        {item.title}
                      </button>
                    );
                  })}
                </nav>
              </div>
            )}

            {/* 2. SYLLABUS TEXTBOOK REFERENCES */}
            {concept.textbookReferences.length > 0 && (
              <div className="rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-slate-50/70 dark:bg-[#0D1322] p-5 shadow-2xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  <BookOpen className="w-4 h-4 text-[#00D2B4]" />
                  <span>Textbook Syllabus Links</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  This concept appears in the following curriculum units:
                </p>
                <div className="space-y-2">
                  {concept.textbookReferences.map((ref, idx) => (
                    <Link
                      key={idx}
                      href={ref.href}
                      className="group flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-neutral-900/80 border border-slate-200/70 dark:border-neutral-800 hover:border-[#00D2B4] transition-all text-xs"
                    >
                      <span className="font-medium text-slate-700 dark:text-slate-200 group-hover:text-[#00897B] dark:group-hover:text-[#00D2B4] transition-colors">
                        {ref.label}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 3. BOOKMARK / SAVE FOR REVISION */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-gradient-to-br from-slate-50 to-white dark:from-[#0D1322] dark:to-[#111927] p-5 shadow-2xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                <Bookmark className="w-4 h-4 text-[#00D2B4]" />
                <span>Concept Index Position</span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-black text-[#0F172A] dark:text-white font-mono">
                    Letter {concept.letter}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Subject: {concept.subject.toUpperCase()}
                  </div>
                </div>
                <Link
                  href={`/concepts?subject=${concept.subject}`}
                  className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] text-white dark:bg-[#00D2B4] dark:text-[#0F172A] text-xs font-bold font-mono hover:opacity-90 transition-opacity"
                >
                  View Index
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
