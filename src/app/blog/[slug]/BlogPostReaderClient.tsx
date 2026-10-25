"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Clock, 
  Share2, 
  Check, 
  Layers, 
  Copy, 
  Quote, 
  ChevronRight,
  List
} from "lucide-react";
import BlogMarkdown from "../components/BlogMarkdown";
import { slugifyHeading } from "@/lib/slugifyHeading";
import { type BlogPost, BLOG_POSTS } from "@/lib/content/blogData";
import CommentSection from "@/components/comments/CommentSection";

interface BlogPostReaderClientProps {
  post: BlogPost;
}

export default function BlogPostReaderClient({ post }: BlogPostReaderClientProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedBibtex, setCopiedBibtex] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>("");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  // Compute canonical slugified IDs for every TOC item to guarantee 100% sync with BlogMarkdown headings
  const tocItems = useMemo(() => {
    return post.tableOfContents.map((item) => ({
      ...item,
      slugId: slugifyHeading(item.title),
    }));
  }, [post.tableOfContents]);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, progress)));
      }

      // Track active heading using the canonical slugIds
      for (let i = tocItems.length - 1; i >= 0; i--) {
        const slugId = tocItems[i].slugId;
        const el = document.getElementById(slugId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            setActiveHeadingId(slugId);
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
      try {
        window.history.pushState(null, "", `#${slugId}`);
      } catch {}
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

  const handleCopyBibtex = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(post.bibtex);
      setCopiedBibtex(true);
      setTimeout(() => setCopiedBibtex(false), 2000);
    }
  };

  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <div className="relative min-h-screen bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      {/* Top Reading Progress Bar */}
      <div className="fixed top-0 left-0 z-50 h-1 w-full bg-slate-200">
        <div
          className="h-full bg-[#00D2B4] transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* =========================================================================
          ARTICLE HEADER (DISTILL-GRADE DARK EDITORIAL HERO)
         ========================================================================= */}
      <header className="relative border-b border-slate-800 bg-[#0F172A] text-white px-6 pt-10 pb-12 sm:pt-14 sm:pb-16 shadow-lg overflow-hidden">
        {/* Ambient teal & indigo light glows */}
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#00D2B4]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl">
          {/* Top action row */}
          <div className="flex items-center justify-between">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-400 hover:text-[#00D2B4] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Essays</span>
            </Link>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-500 hover:text-white transition-all cursor-pointer shadow-xs"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>

          {/* Category & Metadata */}
          <div className="mt-8 flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#00D2B4] bg-[#00D2B4]/10 px-2.5 py-0.5 rounded-md border border-[#00D2B4]/30">
              {post.category}
            </span>
            <span className="text-slate-600">•</span>
            <span className="font-mono text-xs text-slate-300">
              {post.difficulty}
            </span>
            <span className="text-slate-600">•</span>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-400">
              <Clock className="h-3 w-3 text-slate-400" /> {post.readingTime}
            </span>
          </div>

          {/* Title */}
          <h1 className="mt-4 text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.15]">
            {post.title}
          </h1>

          {/* Subtitle */}
          <p className="mt-4 text-lg sm:text-xl font-normal text-slate-300 leading-relaxed max-w-3xl">
            {post.subtitle}
          </p>

          {/* Author info row */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-800 pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00D2B4] to-teal-700 text-xs font-bold text-[#0F172A] shadow-xs">
                TOI
              </div>
              <div>
                <div className="text-xs font-bold text-white">{post.author.name}</div>
                <div className="font-mono text-[11px] text-slate-400">
                  {post.author.role} • {post.publishedAt}
                </div>
              </div>
            </div>

            {/* Mobile TOC Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileTocOpen(!mobileTocOpen)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 shadow-xs cursor-pointer hover:border-[#00D2B4]"
            >
              <List className="h-4 w-4 text-[#00D2B4]" />
              <span>Table of Contents</span>
            </button>
          </div>

          {/* Mobile TOC Dropdown */}
          {mobileTocOpen && (
            <div className="mt-4 rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-xl lg:hidden text-slate-200">
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
                <span>Table of Contents</span>
                <span className="text-[#00D2B4]">{Math.round(scrollProgress)}% read</span>
              </div>
              <nav className="space-y-1.5">
                {tocItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToHeading(item.slugId)}
                    className="block w-full text-left py-1.5 px-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-[#00D2B4]"
                  >
                    {item.title}
                  </button>
                ))}
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* =========================================================================
          READING BODY (STABLE 2-COLUMN GRID - NEVER OVERLAPS)
         ========================================================================= */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Full-Height Track with Sticky Table of Contents Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-3.5">
            <div className="sticky top-24 z-20 space-y-4">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs max-h-[calc(100vh-7.5rem)] overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Contents
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#00A890]">
                    {Math.round(scrollProgress)}% read
                  </span>
                </div>

              <nav className="mt-3.5 space-y-1">
                {tocItems.map((item) => {
                  const isActive = activeHeadingId === item.slugId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToHeading(item.slugId)}
                      className={`w-full text-left py-2 px-3 rounded-xl text-xs leading-snug transition-all cursor-pointer ${
                        isActive
                          ? "bg-teal-50 text-[#0F766E] font-bold border-l-2 border-[#00D2B4]"
                          : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-50 font-normal"
                      }`}
                    >
                      {item.title}
                    </button>
                  );
                })}
              </nav>

              {/* Connected Lab Simulation */}
              {post.crossLinks.labTitle && (
                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Interactive Simulation
                  </span>
                  <Link
                    href={post.crossLinks.labUrl || "#"}
                    className="group flex items-center justify-between rounded-xl p-2.5 bg-teal-50/60 border border-teal-200/50 hover:bg-teal-100/70 transition-colors text-[11px] font-bold text-[#0F766E]"
                  >
                    <span className="truncate pr-1">🔬 {post.crossLinks.labTitle}</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#00D2B4]" />
                  </Link>
                </div>
              )}
            </div>
            </div>
          </aside>

          {/* Right Column: Central Article Reading Stream */}
          <main className="lg:col-span-8 xl:col-span-8.5 max-w-3xl">
            {/* Distill-Style Interactive Lab Banner */}
            {post.crossLinks.labTitle && (
              <div className="mb-10 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-[#00D2B4]">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 border border-teal-200 text-[#00A890]">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                      Interactive Lab Simulation
                    </div>
                    <div className="text-sm font-bold text-[#0F172A]">
                      {post.crossLinks.labTitle}
                    </div>
                  </div>
                </div>

                <Link
                  href={post.crossLinks.labUrl || "#"}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-4 py-2 text-xs font-bold text-white transition-all shadow-xs whitespace-nowrap self-start sm:self-auto"
                >
                  <span>Launch Lab</span>
                  <span className="text-[#00D2B4] font-mono">→</span>
                </Link>
              </div>
            )}

            {/* Markdown Body */}
            <BlogMarkdown
              markdown={post.contentMarkdown}
              headingId={slugifyHeading}
            />



            {/* BibTeX Academic Citation Box */}
            <div className="mt-12 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-600">
                  <Quote className="h-3.5 w-3.5 text-[#00D2B4]" /> Cite this Article (BibTeX)
                </span>
                <button
                  type="button"
                  onClick={handleCopyBibtex}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:border-[#00D2B4] transition-all cursor-pointer"
                >
                  {copiedBibtex ? (
                    <>
                  <Check className="h-3 w-3 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy BibTeX</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-[#0F172A] p-4 text-[11px] text-slate-200 font-mono leading-relaxed">
                <code>{post.bibtex}</code>
              </pre>
            </div>

            {/* Author Card */}
            <div className="mt-12 flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F172A] text-sm font-bold text-white shadow-2xs">
                TOI
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#0F172A]">{post.author.name}</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Published by the Theory of Intelligence research collective. We create open-access, first-principles educational materials bridging physical sciences and machine learning.
                </p>
              </div>
            </div>

            {/* Interactive Comment & Discussion Section */}
            <CommentSection pageSlug={`blog/${post.slug}`} pageTitle={post.title} />
          </main>
        </div>
      </div>

      {/* =========================================================================
          POST-ARTICLE: FULL-WIDTH RECOMMENDED DEEP DIVES
         ========================================================================= */}
      {relatedPosts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
          <div className="border-t border-slate-200/80 pt-10 sm:pt-12">
            <div className="mb-6 flex items-center justify-between">
              <div className="space-y-1">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#00A890]">
                  Keep Exploring
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A]">
                  Recommended First-Principles Essays
                </h3>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-[#00D2B4] transition-colors"
              >
                <span>All Essays</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/blog/${rel.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs hover:shadow-md hover:border-[#00D2B4] transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 text-[11px] font-bold text-[#0F766E]">
                        {rel.category}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {rel.readingTime}
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-[#0F172A] group-hover:text-[#00A890] transition-colors leading-snug">
                      {rel.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {rel.excerpt}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-1 border-t border-slate-100 pt-3 text-xs font-bold text-[#0F172A] group-hover:text-[#00A890] transition-colors">
                    <span>Read Deep Dive</span>
                    <span className="text-[#00D2B4] font-mono group-hover:translate-x-0.5 transition-transform">→</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
