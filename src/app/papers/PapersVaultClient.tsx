"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  LANDMARK_PAPERS,
  SEMINAL_BOOKS,
  STEM_TEXTBOOKS,
  LandmarkPaper,
  SeminalBook,
  StemTextbook,
} from "@/lib/content/papersData";
import { Pagination } from "@/components/ui/Pagination";
import { BookCoverPreview } from "./BookCoverPreview";
import { StemCoverPreview } from "./StemCoverPreview";
import { BookCartDrawer, CartItem } from "./BookCartDrawer";
import { PhysicalCopyModal } from "./PhysicalCopyModal";
import { ToiNotesCollection } from "./ToiNotesCollection";

type VaultTab = "research" | "stem";
type ResearchSubfilter = "all" | "papers" | "books";
type PaperCategory =
  | "All"
  | "Architectures"
  | "Optimization"
  | "Generative"
  | "Systems"
  | "Reasoning"
  | "Foundations";

export default function PapersVaultClient() {
  const [activeTab, setActiveTab] = useState<VaultTab>("research");
  const [researchFilter, setResearchFilter] = useState<ResearchSubfilter>("all");
  const [selectedCategory, setSelectedCategory] = useState<PaperCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedEquations, setExpandedEquations] = useState<Record<string, boolean>>({});

  // Regional Purchasing & Cart state
  const [activePhysicalBook, setActivePhysicalBook] = useState<SeminalBook | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = (book: SeminalBook) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.book.id === book.id);
      if (existing) {
        return prev.map((item) =>
          item.book.id === book.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { book, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (bookId: string, delta: number) => {
    setCartItems((prev) => {
      return prev
        .map((item) => {
          if (item.book.id === bookId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeItem = (bookId: string) => {
    setCartItems((prev) => prev.filter((item) => item.book.id !== bookId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const toggleEquation = (id: string) => {
    setExpandedEquations((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Pagination state
  const [papersPage, setPapersPage] = useState<number>(1);
  const PAPERS_PER_PAGE = 6;
  const [stemPage, setStemPage] = useState<number>(1);
  const STEM_PER_PAGE = 6;

  // STEM filters
  const [selectedStemGrade, setSelectedStemGrade] = useState<string>("all");
  const [selectedStemSubject, setSelectedStemSubject] = useState<string>("all");

  // Filtered papers
  const filteredPapers = useMemo(() => {
    return LANDMARK_PAPERS.filter((paper) => {
      const matchesCategory =
        selectedCategory === "All" || paper.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        paper.title.toLowerCase().includes(q) ||
        paper.leadAuthor.toLowerCase().includes(q) ||
        paper.authors.toLowerCase().includes(q) ||
        paper.breakthrough.toLowerCase().includes(q) ||
        paper.venue.toLowerCase().includes(q) ||
        paper.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  // Filtered books
  const filteredBooks = useMemo(() => {
    return SEMINAL_BOOKS.filter((book) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.summary.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.keyTopics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery]);

  // Filtered STEM textbooks
  const filteredStemBooks = useMemo(() => {
    return STEM_TEXTBOOKS.filter((tb) => {
      const matchesGrade =
        selectedStemGrade === "all" || tb.grade === selectedStemGrade;
      const matchesSubject =
        selectedStemSubject === "all" || tb.subject === selectedStemSubject;
      if (!matchesGrade || !matchesSubject) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        tb.title.toLowerCase().includes(q) ||
        tb.description.toLowerCase().includes(q) ||
        tb.subject.toLowerCase().includes(q) ||
        tb.coreTopics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedStemGrade, selectedStemSubject, searchQuery]);

  // Paginated Slices
  const totalPaperPages = Math.max(1, Math.ceil(filteredPapers.length / PAPERS_PER_PAGE));
  const paginatedPapers = useMemo(() => {
    const start = (papersPage - 1) * PAPERS_PER_PAGE;
    return filteredPapers.slice(start, start + PAPERS_PER_PAGE);
  }, [filteredPapers, papersPage, PAPERS_PER_PAGE]);

  const totalStemPages = Math.max(1, Math.ceil(filteredStemBooks.length / STEM_PER_PAGE));
  const paginatedStemBooks = useMemo(() => {
    const start = (stemPage - 1) * STEM_PER_PAGE;
    return filteredStemBooks.slice(start, start + STEM_PER_PAGE);
  }, [filteredStemBooks, stemPage, STEM_PER_PAGE]);

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#0F172A] dark:bg-[#000000] dark:text-[#E5E5E5] transition-colors selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      {/* =========================================================================
          1. BOLD, MONUMENTAL HERO (IDENTICAL TO WHOLE WEBSITE BRAND DESIGN)
         ========================================================================= */}
      <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] dark:border-[#1F1F1F] dark:bg-[#000000] px-6 pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-7xl">
          {/* Massive Oversized Bold Typography */}
          <div className="space-y-1 sm:space-y-2 max-w-6xl">
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9]">
              Explore
            </h1>
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9] flex flex-wrap items-baseline gap-4">
              <span>Seminal</span>
              <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                papers.
              </span>
            </h1>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter text-slate-400 dark:text-slate-500 uppercase leading-[0.9]">
              And Canon Tech Books.
            </h1>
          </div>

          {/* Asymmetric Subtitle & Action Grid */}
          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 dark:border-[#1F1F1F] pt-6 sm:pt-8">
            <div className="lg:col-span-8">
              <p className="text-lg sm:text-xl font-medium text-slate-700 dark:text-slate-300 leading-snug max-w-3xl">
                The foundational research publications that forged modern artificial intelligence from first principles, 
                authoritative computer science textbooks, and official high-school STEM curricula.
              </p>
            </div>

            <div className="lg:col-span-4 flex items-center lg:justify-end gap-3">
              <a
                href="#vault-catalog"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-xs font-bold text-white hover:bg-[#1E293B] dark:bg-[#161616] dark:border dark:border-[#262626] dark:hover:bg-[#202020] transition-all shadow-xs"
              >
                <span>Browse Vault</span>
                <span className="text-[#00D2B4]">↓</span>
              </a>
              <Link
                href="/ai-lab"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-[#0F172A] border border-slate-200/80 shadow-2xs hover:border-[#00D2B4] hover:bg-slate-50 dark:bg-[#121212] dark:border-[#1F1F1F] dark:text-white dark:hover:bg-[#1A1A1A] transition-all"
              >
                <span>33+ Labs</span>
                <span className="text-[#00D2B4]">●</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. STANDALONE HIGH-TRUST 4-DISCIPLINE METRICS BAR
         ========================================================================= */}
      <section className="border-b border-slate-200/60 bg-white dark:border-[#1F1F1F] dark:bg-[#000000] py-8 px-6 font-mono shadow-2xs">
        <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="border-l-[3px] border-[#00D2B4] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
              12+
            </div>
            <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
              Landmark Papers
            </div>
          </div>
          <div className="border-l-[3px] border-[#8B5CF6] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
              6 Canon
            </div>
            <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
              Deep AI Books
            </div>
          </div>
          <div className="border-l-[3px] border-[#FBB05B] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
              10 Textbooks
            </div>
            <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
              STEM Board Curricula
            </div>
          </div>
          <div className="border-l-[3px] border-[#52C69D] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] dark:text-[#00D2B4] font-sans">
              100%
            </div>
            <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
              Open Access ArXiv
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. MAIN CONTENT: DUAL-VAULT CATALOG, FILTERS & PAGINATION
         ========================================================================= */}
      <main id="vault-catalog" className="mx-auto max-w-7xl px-6 py-12 scroll-mt-20">
        {/* Dual-Vault Master Tab Switcher */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-[#1F1F1F] pb-6">
          <div className="inline-flex rounded-xl bg-slate-200/70 dark:bg-[#0D0D0D] dark:border dark:border-[#1F1F1F] p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab("research");
                setPapersPage(1);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "research"
                  ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#161616] dark:text-[#00D2B4] dark:border dark:border-[#00D2B4]/40"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#141414]"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">science</span>
              <span>AI &amp; Foundation Research</span>
              <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                activeTab === "research" ? "bg-teal-500/20 text-[#00D2B4] dark:bg-[#00D2B4]/15 dark:text-[#00D2B4]" : "bg-slate-300 text-slate-700 dark:bg-[#1A1A1A] dark:text-slate-400"
              }`}>
                {LANDMARK_PAPERS.length + SEMINAL_BOOKS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("stem");
                setStemPage(1);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "stem"
                  ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#161616] dark:text-[#00D2B4] dark:border dark:border-[#00D2B4]/40"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#141414]"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">menu_book</span>
              <span>STEM &amp; Board Textbooks</span>
              <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                activeTab === "stem" ? "bg-teal-500/20 text-[#00D2B4] dark:bg-[#00D2B4]/15 dark:text-[#00D2B4]" : "bg-slate-300 text-slate-700 dark:bg-[#1A1A1A] dark:text-slate-400"
              }`}>
                {STEM_TEXTBOOKS.length}
              </span>
            </button>
          </div>

          {/* Search Input matching Blog */}
          <div className="relative w-full sm:w-80">
            <svg
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPapersPage(1);
                setStemPage(1);
              }}
              placeholder={
                activeTab === "research"
                  ? "Search papers, authors, equations..."
                  : "Search textbooks, chapters, topics..."
              }
              className="w-full rounded-full border border-slate-200/90 bg-white py-2.5 pr-8 pl-10 text-xs sm:text-sm text-[#0F172A] placeholder-slate-400 shadow-2xs transition-all focus:border-[#00D2B4] focus:outline-none focus:ring-2 focus:ring-[#00D2B4]/20 dark:bg-[#0D0D0D] dark:border-[#1F1F1F] dark:text-white dark:placeholder-slate-500 dark:focus:border-[#00D2B4]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setPapersPage(1);
                  setStemPage(1);
                }}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* TAB 1: AI & FOUNDATION RESEARCH                               */}
        {/* ============================================================ */}
        {activeTab === "research" && (
          <div className="mt-8 space-y-12">
            {/* Sub-navigation Controls */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              {/* Type Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  View:
                </span>
                <div className="inline-flex rounded-xl border border-slate-200/90 bg-white dark:border-[#1F1F1F] dark:bg-[#0D0D0D] p-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => {
                      setResearchFilter("all");
                      setPapersPage(1);
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      researchFilter === "all"
                        ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#161616] dark:text-white dark:border dark:border-[#262626]"
                        : "text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#141414]"
                    }`}
                  >
                    All Vault
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResearchFilter("papers");
                      setPapersPage(1);
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      researchFilter === "papers"
                        ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#161616] dark:text-white dark:border dark:border-[#262626]"
                        : "text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#141414]"
                    }`}
                  >
                    Papers ({filteredPapers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResearchFilter("books");
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      researchFilter === "books"
                        ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#161616] dark:text-white dark:border dark:border-[#262626]"
                        : "text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#141414]"
                    }`}
                  >
                    Canon Books ({filteredBooks.length})
                  </button>
                </div>
              </div>

              {/* Category Filter Chips matching Blog */}
              {researchFilter !== "books" && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      "All",
                      "Architectures",
                      "Optimization",
                      "Generative",
                      "Systems",
                      "Reasoning",
                      "Foundations",
                    ] as PaperCategory[]
                  ).map((cat) => {
                    const isActive = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat);
                          setPapersPage(1);
                        }}
                        className={`rounded-full px-3.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#161616] dark:text-[#00D2B4] dark:border dark:border-[#00D2B4]/40"
                            : "border border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50 dark:border-[#1F1F1F] dark:bg-[#0D0D0D] dark:text-slate-400 dark:hover:border-[#333333] dark:hover:text-white dark:hover:bg-[#161616]"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Landmark Papers Section */}
            {(researchFilter === "all" || researchFilter === "papers") && (
              <div id="papers-list-section" className="scroll-mt-24">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                      Landmark Research Papers
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      The foundational research breakthroughs that shaped modern artificial intelligence from first principles.
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Showing <span className="font-bold text-[#0F172A] dark:text-white">{filteredPapers.length}</span> papers
                  </span>
                </div>

                {filteredPapers.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white dark:border-[#1F1F1F] dark:bg-[#0A0A0A] p-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    No papers found matching "{searchQuery}".
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {paginatedPapers.map((paper) => (
                        <article
                          key={paper.id}
                          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs hover:border-[#00D2B4] hover:shadow-md dark:border-[#1F1F1F] dark:bg-[#0A0A0A] dark:hover:border-[#00D2B4]/60 dark:hover:bg-[#0D0D0D] transition-all"
                        >
                          <div>
                            {/* Clean Top Meta Header */}
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-[#1F1F1F] pb-3">
                              <div className="flex items-center gap-2">
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono font-bold text-slate-700 dark:bg-[#161616] dark:border dark:border-[#222222] dark:text-slate-300">
                                  {paper.year}
                                </span>
                                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                  {paper.venue}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E] border border-teal-200/60 dark:bg-[#00D2B4]/10 dark:text-[#00D2B4] dark:border-[#00D2B4]/30">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4]" />
                                {paper.category}
                              </span>
                            </div>

                            {/* Title & Clean Lead Author */}
                            <h3 className="mt-3.5 text-base sm:text-lg font-bold tracking-tight text-[#0F172A] group-hover:text-[#00A890] dark:text-white dark:group-hover:text-[#00D2B4] transition-colors leading-snug">
                              {paper.title}
                            </h3>
                            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                              {paper.leadAuthor || paper.authors}
                            </p>

                            {/* Unboxed Fluid Breakthrough Takeaway */}
                            <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-3">
                              {paper.breakthrough}
                            </p>

                            {/* Clean Minimal Topic Tags */}
                            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                              {paper.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-md bg-slate-100/90 px-2 py-0.5 text-[10px] sm:text-[11px] font-medium text-slate-600 dark:bg-[#141414] dark:border dark:border-[#222222] dark:text-slate-300"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>

                            {/* Optional On-Demand Equation Accordion */}
                            {expandedEquations[paper.id] && paper.keyEquation && (
                              <div className="mt-3.5 rounded-xl bg-slate-900 p-3 text-teal-200 font-mono text-xs overflow-x-auto border border-slate-800 dark:bg-[#080808] dark:border-[#1F1F1F]">
                                <div className="text-[10px] font-mono uppercase tracking-wider text-[#00D2B4] mb-1 flex items-center justify-between">
                                  <span>Core Formulation</span>
                                  <button
                                    type="button"
                                    onClick={() => toggleEquation(paper.id)}
                                    className="text-slate-400 hover:text-white text-[11px] cursor-pointer"
                                  >
                                    ✕
                                  </button>
                                </div>
                                <code className="block whitespace-pre-wrap break-all text-[11px] text-teal-100">
                                  {paper.keyEquation}
                                </code>
                              </div>
                            )}
                          </div>

                          {/* Clean Balanced Footer Actions */}
                          <div className="mt-5 flex items-center justify-between border-t border-slate-100 dark:border-[#1F1F1F] pt-3.5">
                            <div className="flex items-center gap-2 sm:gap-3">
                              <span className="text-[11px] font-mono font-medium text-slate-400 dark:text-slate-500">
                                {paper.citations}
                              </span>
                              {paper.keyEquation && (
                                <button
                                  type="button"
                                  onClick={() => toggleEquation(paper.id)}
                                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-mono font-semibold transition-all cursor-pointer ${
                                    expandedEquations[paper.id]
                                      ? "bg-teal-100 text-[#0F766E] border border-teal-300 dark:bg-[#00D2B4]/20 dark:text-[#00D2B4] dark:border-[#00D2B4]/40"
                                      : "text-slate-500 hover:text-[#0F172A] hover:bg-slate-100 border border-transparent dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#1A1A1A]"
                                  }`}
                                  title="Toggle core equation"
                                >
                                  <span>fx</span>
                                  <span>{expandedEquations[paper.id] ? "Hide Math" : "Math"}</span>
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <a
                                href={paper.arxivUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:text-[#0F172A] dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#1A1A1A] dark:hover:border-[#333333] transition-colors shadow-2xs"
                              >
                                <span>Abstract</span>
                                <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                              </a>
                              <a
                                href={paper.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1E293B] dark:bg-[#161616] dark:border dark:border-[#262626] dark:hover:bg-[#202020] dark:text-white transition-colors shadow-xs"
                              >
                                <span>PDF</span>
                                <span className="text-[#00D2B4]">↓</span>
                              </a>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>

                    {/* Pagination Bar */}
                    <Pagination
                      currentPage={papersPage}
                      totalPages={totalPaperPages}
                      onPageChange={(p) => {
                        setPapersPage(p);
                        const el = document.getElementById("papers-list-section");
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }}
                      totalItems={filteredPapers.length}
                      pageSize={PAPERS_PER_PAGE}
                      itemName="papers"
                      className="mt-8 border-t border-slate-200/80 dark:border-[#1F1F1F] pt-6"
                    />
                  </>
                )}
              </div>
            )}

            {/* Seminal AI Books Section */}
            {(researchFilter === "all" || researchFilter === "books") && (
              <div className="pt-6">
                <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-[#1F1F1F] pb-4 mb-6">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                      Seminal AI &amp; Tech Books
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      Definitive canon textbooks with deep mathematical foundations, official open-access editions, and physical printings.
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 hidden sm:inline-block">
                    Showing <span className="font-bold text-[#0F172A] dark:text-white">{filteredBooks.length}</span> canon books
                  </span>
                </div>

                {filteredBooks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white dark:border-[#1F1F1F] dark:bg-[#0A0A0A] p-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    No books found matching "{searchQuery}".
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {filteredBooks.map((book) => (
                      <div
                        key={book.id}
                        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs hover:border-[#00D2B4] hover:shadow-md dark:border-[#1F1F1F] dark:bg-[#0A0A0A] dark:hover:border-[#00D2B4]/60 dark:hover:bg-[#0D0D0D] transition-all"
                      >
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                          {/* 3D Physical Book Cover Visual Preview */}
                          <div className="shrink-0">
                            <BookCoverPreview book={book} size="md" />
                          </div>

                          {/* Metadata & Description */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-[#1F1F1F] pb-2">
                              <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                                {book.year} · {book.pages}p
                              </span>
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-[#161616] dark:border dark:border-[#222222] dark:text-slate-300">
                                {book.level}
                              </span>
                            </div>

                            <h3 className="mt-2.5 text-base sm:text-lg font-bold tracking-tight text-[#0F172A] group-hover:text-[#00A890] dark:text-white dark:group-hover:text-[#00D2B4] transition-colors leading-snug">
                              {book.title}
                            </h3>
                            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                              By {book.author}
                            </div>

                            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                              {book.summary}
                            </p>

                            {/* Topics */}
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {book.keyTopics.slice(0, 3).map((topic, i) => (
                                <span
                                  key={i}
                                  className="rounded-md bg-slate-100/90 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-[#141414] dark:border dark:border-[#222222] dark:text-slate-300"
                                >
                                  {topic}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Clean Actions: Get Physical Copy & Read Free Online */}
                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-[#1F1F1F] pt-3.5">
                          <button
                            type="button"
                            onClick={() => setActivePhysicalBook(book)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:text-[#0F172A] dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#1A1A1A] transition-colors shadow-2xs cursor-pointer"
                          >
                            <span>Get Physical Copy</span>
                            <span className="text-slate-400">📖</span>
                          </button>

                          <a
                            href={book.readUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1E293B] dark:bg-[#161616] dark:border dark:border-[#262626] dark:hover:bg-[#202020] dark:text-white transition-colors shadow-xs"
                          >
                            <span>Read Free Online</span>
                            <span className="text-[#00D2B4]">↗</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: STEM & BOARD TEXTBOOKS                                */}
        {/* ============================================================ */}
        {activeTab === "stem" && (
          <div className="mt-8 space-y-8">
            {/* Filter Bar */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white dark:bg-[#0A0A0A] p-4 rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] shadow-2xs">
              {/* Grade Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Grade:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "all", label: "All Grades" },
                    { id: "9th", label: "Grade 9" },
                    { id: "10th", label: "Grade 10" },
                    { id: "11th", label: "11th (FSc-I)" },
                    { id: "12th", label: "12th (FSc-II)" },
                  ].map((g) => {
                    const isSelected = selectedStemGrade === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setSelectedStemGrade(g.id);
                          setStemPage(1);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#0F172A] text-white shadow-2xs dark:bg-[#161616] dark:text-[#00D2B4] dark:border dark:border-[#00D2B4]/40"
                            : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#141414]"
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Subject Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Subject:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {["all", "Physics", "Mathematics", "Computer Science"].map((subj) => {
                    const isSelected = selectedStemSubject === subj;
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => {
                          setSelectedStemSubject(subj);
                          setStemPage(1);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-teal-50 border border-teal-300 text-[#0F766E] dark:bg-[#00D2B4]/15 dark:border-[#00D2B4]/40 dark:text-[#00D2B4]"
                            : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#141414]"
                        }`}
                      >
                        {subj === "all" ? "All Subjects" : subj}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <ToiNotesCollection grade={selectedStemGrade} subject={selectedStemSubject} search={searchQuery} />

            {/* Textbooks Grid */}
            <div id="stem-textbooks-header" className="scroll-mt-24">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                    Official Board Curricula &amp; Textbooks
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Punjab Curriculum &amp; Textbook Board (PCTB) and Federal Board aligned syllabi with interactive Theory of Intelligence lessons.
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Showing <span className="font-bold text-[#0F172A] dark:text-white">{filteredStemBooks.length}</span> textbooks
                </span>
              </div>

              {filteredStemBooks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white dark:border-[#1F1F1F] dark:bg-[#0A0A0A] p-12 text-center text-sm text-slate-500 dark:text-slate-400">
                  No textbooks found matching your filters.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {paginatedStemBooks.map((tb) => (
                      <div
                        key={tb.id}
                        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs hover:border-[#00D2B4] hover:shadow-md dark:border-[#1F1F1F] dark:bg-[#0A0A0A] dark:hover:border-[#00D2B4]/60 dark:hover:bg-[#0D0D0D] transition-all"
                      >
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                          {/* 3D Physical Board Textbook Visual Preview */}
                          <div className="shrink-0">
                            <StemCoverPreview textbook={tb} size="md" />
                          </div>

                          {/* Textbook Metadata & Description */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-[#1F1F1F] pb-2">
                              <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                                Class {tb.grade} · {tb.chaptersCount} Units
                              </span>
                              <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-[#0F766E] border border-teal-200/60 dark:bg-[#00D2B4]/10 dark:text-[#00D2B4] dark:border-[#00D2B4]/30 truncate max-w-[130px]">
                                {tb.board}
                              </span>
                            </div>

                            <h3 className="mt-2.5 text-base sm:text-lg font-bold tracking-tight text-[#0F172A] group-hover:text-[#00A890] dark:text-white dark:group-hover:text-[#00D2B4] transition-colors leading-snug">
                              {tb.title}
                            </h3>
                            <div className="text-xs font-semibold text-[#00A890] dark:text-[#00D2B4] mt-0.5">
                              {tb.subject} Board Curriculum
                            </div>

                            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                              {tb.description}
                            </p>

                            {/* Syllabus Topic Chips */}
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {tb.coreTopics.slice(0, 3).map((topic, i) => (
                                <span
                                  key={i}
                                  className="rounded-md bg-slate-100/90 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-[#141414] dark:border dark:border-[#222222] dark:text-slate-300"
                                >
                                  {topic}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Footer Actions: Strictly Educational (Zero Commerce) */}
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-[#1F1F1F] pt-3.5">
                          <Link
                            href={tb.practiceHref}
                            className="text-xs font-semibold text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white transition-colors flex items-center gap-1"
                          >
                            <span>Past Papers &amp; Quizzes</span>
                            <span className="text-slate-400">↗</span>
                          </Link>

                          <div className="flex items-center gap-2">
                            <a
                              href={tb.portalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:text-[#0F172A] dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#1A1A1A] transition-colors shadow-2xs"
                            >
                              <span>Official PDF</span>
                              <span className="text-[#00D2B4]">↓</span>
                            </a>

                            <Link
                              href={tb.academyHref}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1E293B] dark:bg-[#161616] dark:border dark:border-[#262626] dark:hover:bg-[#202020] transition-colors shadow-xs"
                            >
                              <span>Interactive Lessons</span>
                              <span className="text-[#00D2B4]">→</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* STEM Pagination */}
                  <Pagination
                    currentPage={stemPage}
                    totalPages={totalStemPages}
                    onPageChange={(p) => {
                      setStemPage(p);
                      const el = document.getElementById("stem-textbooks-header");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    totalItems={filteredStemBooks.length}
                    pageSize={STEM_PER_PAGE}
                    itemName="textbooks"
                    className="mt-8 border-t border-slate-200/80 dark:border-[#1F1F1F] pt-6"
                  />
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Slide-over Book Cart Drawer */}
      <BookCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
      />

      {/* Physical Edition On-Demand Modal */}
      <PhysicalCopyModal
        book={activePhysicalBook}
        onClose={() => setActivePhysicalBook(null)}
        onAddToCart={(book) => {
          addToCart(book);
          setActivePhysicalBook(null);
        }}
      />

      {/* Floating Cart Indicator */}
      {cartItems.length > 0 && !isCartOpen && (
        <div className="fixed bottom-6 right-6 z-40 animate-in slide-in-from-bottom duration-300">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2.5 rounded-2xl bg-[#0F172A] px-5 py-3 text-xs font-bold text-white shadow-2xl hover:bg-slate-800 dark:bg-[#161616] dark:border dark:border-[#262626] dark:hover:bg-[#202020] transition-all border border-slate-700 cursor-pointer hover:scale-105"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00D2B4] text-[10px] text-slate-900 font-extrabold">
              {cartItems.reduce((acc, it) => acc + it.quantity, 0)}
            </span>
            <span>🇵🇰 View Book Cart</span>
            <span className="font-mono text-[#00D2B4]">
              Rs. {cartItems.reduce((acc, it) => acc + it.book.pricePKR * it.quantity, 0).toLocaleString()}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
