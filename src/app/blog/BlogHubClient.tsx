"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { 
  Search, 
  Clock, 
  ArrowRight, 
  Share2, 
  Check, 
  Layers, 
  ChevronRight,
  BookOpen
} from "lucide-react";
import { BLOG_POSTS, BLOG_CATEGORIES, type BlogPost } from "@/lib/content/blogData";
import { Pagination } from "@/components/ui/Pagination";

export default function BlogHubClient() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PAGE_SIZE = 6;

  const featuredPost = useMemo(() => {
    return BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0];
  }, []);

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" || post.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.subtitle.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const isShowingFeaturedHero = selectedCategory === "All" && !searchQuery && Boolean(featuredPost);

  const catalogSourcePosts = useMemo(() => {
    if (isShowingFeaturedHero && featuredPost) {
      return filteredPosts.filter((p) => p.slug !== featuredPost.slug);
    }
    return filteredPosts;
  }, [filteredPosts, isShowingFeaturedHero, featuredPost]);

  const totalPages = Math.max(1, Math.ceil(catalogSourcePosts.length / PAGE_SIZE));

  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return catalogSourcePosts.slice(start, start + PAGE_SIZE);
  }, [catalogSourcePosts, currentPage, PAGE_SIZE]);

  const handleCopyLink = (slug: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(`${window.location.origin}/blog/${slug}`);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    }
  };

  const getDifficultyBadge = (diff: BlogPost["difficulty"]) => {
    switch (diff) {
      case "Beginner":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Intermediate":
        return "bg-teal-50 text-teal-800 border-teal-200";
      case "Advanced":
        return "bg-amber-50 text-amber-800 border-amber-200";
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      {/* =========================================================================
          1. BOLD, MONUMENTAL HERO (HOMEPAGE EDITORIAL ALIGNED)
         ========================================================================= */}
      <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-7xl">
          {/* Eyebrow Brand Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-pulse" />
            <span>Editorial • First Principles</span>
          </div>

          {/* Massive Oversized Bold Typography */}
          <div className="mt-5 space-y-1 sm:space-y-2 max-w-6xl">
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9]">
              Thoughts on
            </h1>
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] flex flex-wrap items-baseline gap-4">
              <span>Intelligence.</span>
              <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                from first principles.
              </span>
            </h1>
          </div>

          {/* Asymmetric Subtitle & Action Grid */}
          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 pt-6 sm:pt-8">
            <div className="lg:col-span-8">
              <p className="text-lg sm:text-xl font-medium text-slate-700 leading-snug max-w-3xl">
                Rigorous mathematical derivations, original research paper deconstructions, and continuous physical intuition bridging classical mechanics, thermodynamics, and large-scale AI engineering.
              </p>
            </div>

            <div className="lg:col-span-4 flex items-center lg:justify-end gap-3">
              <Link
                href="/papers"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-[#0F172A] border border-slate-200/80 shadow-2xs hover:border-[#00D2B4] hover:bg-slate-50 transition-all"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#00D2B4]" />
                <span>Browse Papers Vault</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. HIGH-TRUST 4-DISCIPLINE METRICS BAR
         ========================================================================= */}
      <section className="border-b border-slate-200/60 bg-white py-8 px-6 font-mono shadow-2xs">
        <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="border-l-[3px] border-[#00D2B4] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              5
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1">
              Published Deep Dives
            </div>
          </div>
          <div className="border-l-[3px] border-[#8B5CF6] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              ~24,000
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1">
              Mathematical Words
            </div>
          </div>
          <div className="border-l-[3px] border-[#FBB05B] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              100%
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1">
              Free & Open Access
            </div>
          </div>
          <div className="border-l-[3px] border-[#52C69D] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] font-sans">
              33+
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1">
              Connected Lab Visuals
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. MAIN CONTENT: SEARCH, FILTERS & ARTICLES CATALOG
         ========================================================================= */}
      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* Search & Topic Filters */}
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-xl">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by topic, equation, or keyword (e.g. SVD, VRAM, Hopfield, Autograd)..."
                className="w-full rounded-full border border-slate-200/90 bg-white py-2.5 pr-4 pl-10 text-xs sm:text-sm text-[#0F172A] placeholder-slate-400 shadow-2xs transition-all focus:border-[#00D2B4] focus:outline-none focus:ring-2 focus:ring-[#00D2B4]/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-700"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Post count */}
            <div className="text-xs font-mono text-slate-500">
              Showing <span className="font-bold text-[#0F172A]">{filteredPosts.length}</span> of {BLOG_POSTS.length} essays
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            {BLOG_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    setCurrentPage(1);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "border border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Landmark Article (when no search query and 'All' category) */}
        {selectedCategory === "All" && !searchQuery && featuredPost && (
          <div className="mt-10">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                ★ Featured Landmark Essay
              </span>
              <span className="text-xs font-semibold text-[#00A890]">
                Flagship Reading
              </span>
            </div>

            <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs hover:shadow-md hover:border-[#00D2B4] transition-all sm:p-10">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 text-xs font-bold text-[#0F766E]">
                    {featuredPost.category}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getDifficultyBadge(featuredPost.difficulty)}`}>
                    {featuredPost.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-mono">
                    <Clock className="h-3 w-3" /> {featuredPost.readingTime}
                  </span>
                </div>

                <Link href={`/blog/${featuredPost.slug}`} className="block">
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0F172A] group-hover:text-[#00A890] transition-colors">
                    {featuredPost.title}
                  </h2>
                </Link>

                <p className="text-sm sm:text-base leading-relaxed text-slate-600 max-w-4xl">
                  {featuredPost.excerpt}
                </p>

                {/* Connected Lab Visual Pill Badge */}
                {featuredPost.crossLinks.labTitle && (
                  <div className="flex flex-wrap gap-2 pt-1 text-xs">
                    <Link
                      href={featuredPost.crossLinks.labUrl || "#"}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 border border-teal-200 px-3 py-1 font-semibold text-[#0F766E] hover:bg-teal-100 transition-colors"
                    >
                      <Layers className="h-3.5 w-3.5 text-[#00D2B4]" />
                      <span>Lab: {featuredPost.crossLinks.labTitle}</span>
                    </Link>
                  </div>
                )}

                {/* Card Footer: Author + CTA */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-xs font-bold text-white shadow-2xs">
                      TOI
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#0F172A]">{featuredPost.author.name}</div>
                      <div className="text-[11px] font-mono text-slate-400">{featuredPost.publishedAt}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => handleCopyLink(featuredPost.slug, e)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:border-slate-300 hover:text-[#0F172A] transition-all cursor-pointer"
                    >
                      {copiedSlug === featuredPost.slug ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3.5 w-3.5" /> Share
                        </>
                      )}
                    </button>

                    <Link
                      href={`/blog/${featuredPost.slug}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-5 py-2.5 text-xs font-bold text-white transition-all shadow-xs group"
                    >
                      <span>Read Deep Dive</span>
                      <span className="text-[#00D2B4] font-mono group-hover:translate-x-0.5 transition-transform">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Catalog: Single Full-Width Editorial Layout (No cramped 2-column cards) */}
        <div id="blog-catalog-header" className="mt-12 scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
              {searchQuery
                ? "Matching Results"
                : selectedCategory !== "All"
                ? `Articles in ${selectedCategory}`
                : "All Research Essays & Deep Dives"}
            </h3>
            <span className="text-xs font-mono text-slate-500">
              Showing <span className="font-bold text-[#0F172A]">{catalogSourcePosts.length}</span> {catalogSourcePosts.length === 1 ? "essay" : "essays"}
            </span>
          </div>

          {catalogSourcePosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Search className="mx-auto h-8 w-8 text-slate-400" />
              <h4 className="mt-3 text-base font-bold text-[#0F172A]">No articles found</h4>
              <p className="mt-1 text-xs text-slate-500">
                Try searching for different terms like "SVD", "VRAM", "Hopfield", or reset filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className="mt-4 inline-flex items-center rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E293B] transition-all cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-6">
                {paginatedPosts.map((post) => (
                  <article
                    key={post.slug}
                    className="group rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-2xs hover:shadow-md hover:border-[#00D2B4] transition-all"
                  >
                    <div className="space-y-4">
                      {/* Top Badges */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 text-xs font-bold text-[#0F766E]">
                          {post.category}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getDifficultyBadge(
                            post.difficulty
                          )}`}
                        >
                          {post.difficulty}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-mono">
                          <Clock className="h-3 w-3" /> {post.readingTime}
                        </span>
                      </div>

                      {/* Title */}
                      <Link href={`/blog/${post.slug}`} className="block">
                        <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#0F172A] group-hover:text-[#00A890] transition-colors">
                          {post.title}
                        </h3>
                      </Link>

                      {/* Excerpt */}
                      <p className="text-sm sm:text-base leading-relaxed text-slate-600 max-w-4xl">
                        {post.excerpt}
                      </p>

                      {/* Connected Lab Visual Pill Badge */}
                      {post.crossLinks.labTitle && (
                        <div className="flex flex-wrap gap-2 pt-1 text-xs">
                          <Link
                            href={post.crossLinks.labUrl || "#"}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 border border-teal-200 px-3 py-1 font-semibold text-[#0F766E] hover:bg-teal-100 transition-colors"
                          >
                            <Layers className="h-3.5 w-3.5 text-[#00D2B4]" />
                            <span>Lab: {post.crossLinks.labTitle}</span>
                          </Link>
                        </div>
                      )}

                      {/* Card Footer: Author + Share + Read */}
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-xs font-bold text-white shadow-2xs">
                            TOI
                          </div>
                          <div>
                            <div className="text-xs font-bold text-[#0F172A]">
                              {post.author.name}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">
                              {post.publishedAt}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => handleCopyLink(post.slug, e)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:border-slate-300 hover:text-[#0F172A] transition-all cursor-pointer"
                          >
                            {copiedSlug === post.slug ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                              </>
                            ) : (
                              <>
                                <Share2 className="h-3.5 w-3.5" /> Share
                              </>
                            )}
                          </button>

                          <Link
                            href={`/blog/${post.slug}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-5 py-2.5 text-xs font-bold text-white transition-all shadow-xs group/btn"
                          >
                            <span>Read Deep Dive</span>
                            <span className="text-[#00D2B4] font-mono group-hover/btn:translate-x-0.5 transition-transform">
                              →
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination Bar */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(p) => {
                  setCurrentPage(p);
                  const el = document.getElementById("blog-catalog-header");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                totalItems={catalogSourcePosts.length}
                pageSize={PAGE_SIZE}
                itemName="articles"
                className="mt-8 border-t border-slate-200/80 pt-6"
              />
            </>
          )}
        </div>

        {/* Weekly First Principles Newsletter Section */}
        <section className="mt-16 overflow-hidden rounded-2xl bg-[#0F172A] p-8 text-white shadow-xl sm:p-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#00D2B4]">
                Weekly First Principles
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Stay ahead of mathematical AI breakthroughs.
              </h3>
              <p className="max-w-xl text-xs sm:text-sm text-slate-300 leading-relaxed">
                Curated mathematical derivations, interactive lab releases, and research breakdowns. 100% free, client-side executable, and engineered for thinkers and builders.
              </p>
            </div>

            <div className="w-full lg:w-auto">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  alert("Thank you for joining Weekly First Principles!");
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="email"
                  required
                  placeholder="name@university.edu"
                  className="rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-xs text-white placeholder:text-slate-500 focus:border-[#00D2B4] focus:outline-none sm:w-72"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#00D2B4] px-6 py-3 text-xs font-bold text-[#0F172A] transition-all hover:bg-teal-300 active:scale-95 whitespace-nowrap cursor-pointer"
                >
                  Join Free
                </button>
              </form>
              <div className="mt-2 font-mono text-[10px] text-slate-400">
                No spam, ever. Unsubscribe anytime with one click.
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
