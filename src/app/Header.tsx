"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Sparkles, LogIn, LogOut, LayoutDashboard } from "lucide-react";
import logo from "./logo.png";
import WhatsAppSupportLink from "@/components/WhatsAppSupportLink";
import SiteSearch from "@/components/search/SiteSearch";
import { ThemeToggle, MobileThemeToggle } from "@/components/theme/ThemeToggle";
import { getProStartingPriceLabel } from "@/lib/billing/plans";

interface PrimaryNavLink {
  href: string;
  label: string;
  isLab?: boolean;
}

const PRIMARY_NAV_LINKS: PrimaryNavLink[] = [
  { href: "/ai-ml", label: "AI & ML" },
  { href: "/academy", label: "STEM Academy" },
];

// Keep Focus Rooms directly accessible in the mobile navigation.
const MOBILE_NAV_LINKS: PrimaryNavLink[] = [
  ...PRIMARY_NAV_LINKS,
  { href: "/focus-rooms", label: "Focus Rooms" },
];

const MORE_DROPDOWN_SECTIONS = [
  {
    category: "Interactive Workstations",
    items: [
      {
        title: "33+ GPU Labs",
        desc: "Interactive WebGL 3D loss surfaces & tensor simulators",
        href: "/ai-lab",
        icon: "science",
        badge: "33+ Labs",
        isLab: true,
      },
      {
        title: "Practice Arena",
        desc: "LeetCode & NeetCode style algorithmic coding playground",
        href: "/practice",
        icon: "code",
        badge: "IDE",
      },
    ],
  },
  {
    category: "Architecture & Research",
    items: [
      {
        title: "Learning Roadmap",
        desc: "Interactive visual pathway from bedrock to frontier AI",
        href: "/roadmap",
        icon: "account_tree",
        badge: "Graph",
      },
      {
        title: "Seminal Papers Vault",
        desc: "Landmark publications & canon CS textbooks",
        href: "/papers",
        icon: "menu_book",
        badge: "Vault",
      },
      {
        title: "Research Blog",
        desc: "Mathematical deep dives and hardware systems",
        href: "/blog",
        icon: "edit_note",
        badge: "Essays",
      },
    ],
  },
  {
    category: "Academic & Board Prep",
    items: [
      {
        title: "Concept Book Index",
        desc: "First-principles A–Z index of definitions, theorems & formulas",
        href: "/concepts",
        icon: "menu_book",
        badge: "A–Z",
      },
      {
        title: "Board Exam Prep & MCQs",
        desc: "SLO questions, pairing schemes & guess papers",
        href: "/academy/exam-prep",
        icon: "fact_check",
        badge: "Quizzes",
      },
      {
        title: "Study With Me Focus Rooms",
        desc: "Private focus timers and invite-only group study rooms",
        href: "/focus-rooms",
        icon: "self_improvement",
        badge: "Study",
      },
      {
        title: "Practical & Viva Examiner",
        desc: "BISE/FBISE practical sheets, STEM labs & 5-minute mock viva",
        href: "/practicals",
        icon: "science",
        badge: "Viva",
      },
      {
        title: "Board Test Session",
        desc: "Past-paper frequency radar & AI BISE mock papers",
        href: "/test-session",
        icon: "timer",
        badge: "New",
      },
      {
        title: "Mistake Bank",
        desc: "Save lost marks, tag error types, and drill weak topics",
        href: "/mistakes",
        icon: "psychology_alt",
        badge: "Tracker",
      },
      {
        title: "Derivation & Proof Builder",
        desc: "Guided BISE step marking for Physics & Math proofs",
        href: "/derivations",
        icon: "functions",
        badge: "Board",
      },
      {
        title: "Paper Presentation Grader",
        desc: "Snap a handwritten answer sheet for BISE presentation marks",
        href: "/paper-grader",
        icon: "rate_review",
        badge: "New",
      },
      {
        title: "Parent Weekly Report",
        desc: "Study card preview and Pro parent accountability link",
        href: "/parent-report",
        icon: "family_restroom",
        badge: "Parents",
      },
      {
        title: "Online Classes",
        desc: "Join the waitlist · first batch opening soon",
        href: "/live-classes",
        icon: "video_camera_front",
        badge: "Soon",
      },
    ],
  },
  {
    category: "Platform & Origin",
    items: [
      {
        title: "About Theory of Intelligence",
        desc: "First-principles manifesto, pedagogy & mission",
        href: "/about",
        icon: "info",
        badge: "Manifesto",
      },
      {
        title: "Pricing & AI Tutor Pro",
        desc: `Pro from ${getProStartingPriceLabel()} · Safepay in Pakistan, Paddle overseas`,
        href: "/pricing",
        icon: "workspace_premium",
        badge: "Pro",
      },
      {
        title: "Study Packs",
        desc: "Paid derivation and ML foundation packs",
        href: "/study-packs",
        icon: "menu_book",
        badge: "Pro",
      },
    ],
  },
];

const AIML_DROPDOWN_TRACKS = [
  {
    title: "Python Programming",
    desc: "Syntax, OOP, Pyodide runtime",
    href: "/ai-ml/python",
    icon: "terminal",
    units: "32 Units",
  },
  {
    title: "Mathematics for AI",
    desc: "Linear algebra, SVD & calculus",
    href: "/ai-ml/math-for-ai",
    icon: "calculate",
    units: "28 Units",
  },
  {
    title: "Machine Learning",
    desc: "Classical models & regularization",
    href: "/ai-ml/machine-learning",
    icon: "psychology",
    units: "36 Units",
  },
  {
    title: "Deep Learning",
    desc: "Neural nets, CNNs & transformers",
    href: "/ai-ml/deep-learning",
    icon: "hub",
    units: "42 Units",
  },
  {
    title: "Generative AI & LLMs",
    desc: "RAG, embeddings & agentic tools",
    href: "/ai-ml/generative-ai-llms",
    icon: "auto_awesome",
    units: "25 Units",
  },
  {
    title: "AI Engineering & MLOps",
    desc: "Inference, quantization & scale",
    href: "/ai-ml/ai-engineering",
    icon: "manufacturing",
    units: "20 Units",
  },
];

type StemGradeId = "9th" | "10th" | "11th" | "12th" | "o-level" | "a-level";

interface StemGradeShortcut {
  id: StemGradeId;
  label: string;
  shortLabel: string;
}

const STEM_GRADE_SHORTCUTS: StemGradeShortcut[] = [
  { id: "9th", label: "Grade 9", shortLabel: "9th" },
  { id: "10th", label: "Grade 10", shortLabel: "10th" },
  { id: "11th", label: "Grade 11 (FSc-I)", shortLabel: "11th" },
  { id: "12th", label: "Grade 12 (FSc-II)", shortLabel: "12th" },
  { id: "o-level", label: "O-Level / IGCSE", shortLabel: "O-Level" },
  { id: "a-level", label: "A-Level (AS & A2)", shortLabel: "A-Level" },
];

type StemSubjectItem = {
  slug: string;
  title: string;
  desc: string;
  icon: string;
  isExamPrep?: boolean;
  isPracticals?: boolean;
};

const NATIONAL_STEM_SUBJECTS: StemSubjectItem[] = [
  {
    slug: "math",
    title: "Mathematics",
    desc: "Calculus, Algebra, Complex Numbers & Trig",
    icon: "calculate",
  },
  {
    slug: "physics",
    title: "Physics",
    desc: "Mechanics, Heat, Waves & Electromagnetism",
    icon: "bolt",
  },
  {
    slug: "computer",
    title: "Computer Science",
    desc: "Architecture, Programming, Networks & OS",
    icon: "terminal",
  },
  {
    slug: "chemistry",
    title: "Chemistry",
    desc: "Atomic Structure, Bonding & Equilibrium",
    icon: "science",
  },
  {
    slug: "biology",
    title: "Biology",
    desc: "Cell Biology, Genetics, Enzymes & Anatomy",
    icon: "biotech",
  },
  {
    slug: "exam-prep",
    title: "Board Exam Prep",
    desc: "SLO MCQs, Pairing Schemes & Past Papers",
    icon: "fact_check",
    isExamPrep: true,
  },
  {
    slug: "practicals",
    title: "Practical & Viva",
    desc: "Apparatus sheets, viva traps & mock examiner",
    icon: "science",
    isPracticals: true,
  },
];

const O_LEVEL_STEM_SUBJECTS: StemSubjectItem[] = [
  {
    slug: "math",
    title: "Mathematics D (4024)",
    desc: "Numbers, Algebra, Geometry & Matrices",
    icon: "calculate",
  },
  {
    slug: "physics",
    title: "Physics (5054)",
    desc: "Kinematics, Dynamics, Waves & Electricity",
    icon: "bolt",
  },
  {
    slug: "computer",
    title: "Computer Science (2210)",
    desc: "Algorithms, Flowcharts & Logic Gates",
    icon: "terminal",
  },
  {
    slug: "chemistry",
    title: "Chemistry (5070)",
    desc: "Stoichiometry, Bonding & Organic Chemistry",
    icon: "science",
  },
  {
    slug: "biology",
    title: "Biology (5090)",
    desc: "Cell Structure, Ecology & Genetics",
    icon: "biotech",
  },
  {
    slug: "exam-prep",
    title: "Topical Past Papers",
    desc: "P1 & P2 Classified with Mark Schemes",
    icon: "fact_check",
    isExamPrep: true,
  },
];

const A_LEVEL_STEM_SUBJECTS: StemSubjectItem[] = [
  {
    slug: "math",
    title: "Mathematics (9709)",
    desc: "Pure Math P1 & P3, Mechanics M1, Stats S1",
    icon: "calculate",
  },
  {
    slug: "further-math",
    title: "Further Math (9231)",
    desc: "Further Pure Math & 3D Vector Spaces",
    icon: "functions",
  },
  {
    slug: "physics",
    title: "Physics (9702)",
    desc: "Superposition, Fields & Quantum Physics",
    icon: "bolt",
  },
  {
    slug: "computer",
    title: "Computer Science (9618)",
    desc: "Data Structures, OOP & Algorithms",
    icon: "terminal",
  },
  {
    slug: "chemistry",
    title: "Chemistry (9701)",
    desc: "Physical, Inorganic & Organic Synthesis",
    icon: "science",
  },
  {
    slug: "exam-prep",
    title: "Topical Past Papers",
    desc: "Classified P1–P4 with CAIE Rubrics",
    icon: "fact_check",
    isExamPrep: true,
  },
];

function getStemDropdownSubjects(grade: StemGradeId): StemSubjectItem[] {
  if (grade === "o-level") return O_LEVEL_STEM_SUBJECTS;
  if (grade === "a-level") return A_LEVEL_STEM_SUBJECTS;
  return NATIONAL_STEM_SUBJECTS;
}

function getStemSubjectHref(
  grade: StemGradeId,
  slug: string,
  isExamPrep?: boolean,
  isPracticals?: boolean,
) {
  if (isPracticals) {
    return "/practicals";
  }
  if (isExamPrep) {
    if (grade === "o-level" || grade === "a-level") {
      return `/academy/${grade}`;
    }
    return `/academy/exam-prep?grade=${grade}`;
  }
  return `/academy/${grade}/${slug}`;
}

export default function Header() {
  const pathname = usePathname();
  const pathParts = (pathname ?? "").split("/").filter(Boolean);
  const hideHeader =
    (pathParts[0] === "academy" && pathParts.length >= 4) ||
    pathParts[0] === "learn" ||
    (pathParts[0] === "ai-ml" && pathParts.length >= 4);

  const [menuOpen, setMenuOpen] = useState(false);

  const [aimlDropdownOpen, setAimlDropdownOpen] = useState(false);
  const [mobileAimlExpanded, setMobileAimlExpanded] = useState(false);
  const aimlTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [stemDropdownOpen, setStemDropdownOpen] = useState(false);
  const [mobileStemExpanded, setMobileStemExpanded] = useState(false);
  const [selectedStemGrade, setSelectedStemGrade] =
    useState<StemGradeId>("11th");
  const stemTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [mobileMoreExpanded, setMobileMoreExpanded] = useState(false);
  const moreTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [user, setUser] = useState<{ name: string; email: string } | null>(
    null,
  );

  useEffect(() => {
    // The reader has no account header; avoid session requests that render nothing.
    if (hideHeader) return;
    let cancelled = false;

    const loadSession = async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (!res.ok) throw new Error("Session unavailable");
        const data = await res.json().catch(() => null);
        if (!cancelled) {
          if (data?.user) {
            setUser({
              name: data.user.name || "Learner",
              email: data.user.email || "",
            });
          } else {
            setUser(null);
          }
        }
      } catch {
        if (!cancelled) setUser(null);
      }
    };

    loadSession();
    window.addEventListener("aiml_auth_changed", loadSession);
    return () => {
      cancelled = true;
      window.removeEventListener("aiml_auth_changed", loadSession);
    };
  }, [pathname, hideHeader]);

  const handleSignOut = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) return;
      setUser(null);
      window.dispatchEvent(new Event("aiml_auth_changed"));
      window.location.assign("/");
    } catch {
      // Preserve the visible account when logout cannot be confirmed.
    }
  };

  useEffect(() => {
    const match = pathname.match(/\/academy\/(9th|10th|11th|12th)/);
    if (match && match[1]) {
      setSelectedStemGrade(match[1] as StemGradeId);
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (aimlTimeoutRef.current) clearTimeout(aimlTimeoutRef.current);
      if (stemTimeoutRef.current) clearTimeout(stemTimeoutRef.current);
      if (moreTimeoutRef.current) clearTimeout(moreTimeoutRef.current);
    };
  }, []);

  if (hideHeader) return <SiteSearch hiddenTrigger />;

  return (
    <header className="sticky top-0 z-50 h-16 w-full overflow-x-clip border-b border-slate-200/70 dark:border-neutral-800 bg-[#f7f9fb]/90 dark:bg-black/90 backdrop-blur-md transition-colors px-3 sm:px-6">
      <div className="mx-auto flex h-full w-full min-w-0 max-w-7xl items-center justify-between gap-1.5 sm:gap-2.5">
        <Link
          href="/"
          className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2 group transition-all"
          aria-label="Theory of Intelligence"
        >
          <Image
            src={logo}
            alt="Theory of Intelligence logo"
            width={48}
            height={48}
            className="h-9 w-9 shrink-0 sm:h-11 sm:w-11 object-contain group-hover:scale-105 transition-transform"
            priority
          />
          <div className="hidden min-[360px]:flex flex-col">
            <div className="flex flex-col items-start gap-0 sm:flex-row sm:items-center sm:gap-1 text-xs sm:text-sm font-black tracking-tight text-[#0F172A] dark:text-white leading-tight">
              <span>Theory of</span>
              <span className="text-[#00D2B4]">Intelligence</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 font-mono text-[9px] text-slate-500 uppercase tracking-widest leading-none pt-0.5">
              <span>First Principles</span>
              <span className="text-slate-300">•</span>
              <span>STEM</span>
            </div>
          </div>
        </Link>

        <SiteSearch />

        {/* Desktop nav: visible from lg up */}
        <nav
          className="hidden shrink-0 items-center gap-2.5 text-xs font-semibold text-slate-600 xl:flex"
          aria-label="Main navigation"
        >
          {PRIMARY_NAV_LINKS.map(({ href, label, isLab }) => {
            if (href === "/ai-ml") {
              const active =
                pathname === "/ai-ml" ||
                pathname.startsWith("/ai-ml/") ||
                pathname === "/python";

              return (
                <div
                  key={href}
                  className="relative"
                  onMouseEnter={() => {
                    if (aimlTimeoutRef.current)
                      clearTimeout(aimlTimeoutRef.current);
                    setAimlDropdownOpen(true);
                  }}
                  onMouseLeave={() => {
                    aimlTimeoutRef.current = setTimeout(() => {
                      setAimlDropdownOpen(false);
                    }, 200);
                  }}
                >
                  <Link
                    href="/ai-ml"
                    onClick={() => setAimlDropdownOpen(false)}
                    className={`whitespace-nowrap transition-colors flex items-center gap-1 py-2 ${
                      active
                        ? "text-[#0F172A] font-bold"
                        : "text-slate-700 hover:text-[#00D2B4]"
                    }`}
                  >
                    <span>{label}</span>
                    <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        aimlDropdownOpen
                          ? "rotate-180 text-[#00D2B4]"
                          : "text-slate-400"
                      }`} />
                  </Link>

                  {/* Flyout Mega Menu */}
                  {aimlDropdownOpen && (
                    <div
                      className="absolute top-full left-0 mt-1 w-[460px] rounded-2xl border border-slate-200 dark:border-[#222222] bg-white dark:bg-[#0A0A0A] p-4 shadow-xl dark:shadow-[0_12px_45px_rgba(0,0,0,0.9)] z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                      onMouseEnter={() => {
                        if (aimlTimeoutRef.current)
                          clearTimeout(aimlTimeoutRef.current);
                      }}
                      onMouseLeave={() => {
                        aimlTimeoutRef.current = setTimeout(() => {
                          setAimlDropdownOpen(false);
                        }, 200);
                      }}
                    >
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-[#1F1F1F]">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                          AI & Machine Learning Tracks
                        </span>
                        <Link
                          href="/ai-ml"
                          onClick={() => setAimlDropdownOpen(false)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F172A] dark:text-white hover:text-[#00D2B4] dark:hover:text-[#00D2B4] transition-colors"
                        >
                          <span>View All 10 Tracks</span>
                          <span className="text-[#00D2B4]">→</span>
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {AIML_DROPDOWN_TRACKS.map((t) => (
                          <Link
                            key={t.href}
                            href={t.href}
                            onClick={() => setAimlDropdownOpen(false)}
                            className="group flex items-start gap-2.5 rounded-xl p-2.5 hover:bg-slate-100/70 dark:hover:bg-[#161616] transition-colors"
                          >
                            <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0F172A] dark:text-slate-200 group-hover:bg-[#0F172A] group-hover:text-white dark:group-hover:bg-[#00D2B4] dark:group-hover:text-slate-950 transition-all">
                              <span className="material-symbols-outlined text-[17px]">
                                {t.icon}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#00D2B4] dark:group-hover:text-[#00D2B4] transition-colors truncate">
                                {t.title}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors truncate">
                                {t.desc}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#1F1F1F] flex items-center justify-between text-[11px] bg-slate-50 dark:bg-[#0E0E0E] -mx-4 -mb-4 p-3 rounded-b-2xl">
                        <span className="text-slate-600 dark:text-slate-400 font-medium">
                          Looking for interactive simulators?
                        </span>
                        <Link
                          href="/ai-lab"
                          onClick={() => setAimlDropdownOpen(false)}
                          className="font-bold text-[#0F172A] dark:text-white hover:text-[#00D2B4] dark:hover:text-[#00D2B4] inline-flex items-center gap-1 transition-colors"
                        >
                          <span>Launch 33+ AI Labs</span>
                          <span className="text-[#00D2B4]">→</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            if (href === "/academy") {
              const active =
                pathname === "/academy" || pathname.startsWith("/academy/");

              return (
                <div
                  key={href}
                  className="relative"
                  onMouseEnter={() => {
                    if (stemTimeoutRef.current)
                      clearTimeout(stemTimeoutRef.current);
                    setStemDropdownOpen(true);
                  }}
                  onMouseLeave={() => {
                    stemTimeoutRef.current = setTimeout(() => {
                      setStemDropdownOpen(false);
                    }, 200);
                  }}
                >
                  <Link
                    href="/academy"
                    onClick={() => setStemDropdownOpen(false)}
                    className={`whitespace-nowrap transition-colors flex items-center gap-1 py-2 ${
                      active
                        ? "text-[#0F172A] font-bold"
                        : "text-slate-700 hover:text-[#00D2B4]"
                    }`}
                  >
                    <span>{label}</span>
                    <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        stemDropdownOpen
                          ? "rotate-180 text-[#00D2B4]"
                          : "text-slate-400"
                      }`} />
                  </Link>

                  {/* Flyout Mega Menu */}
                  {stemDropdownOpen && (
                    <div
                      className="absolute top-full left-0 mt-1 w-[530px] rounded-2xl border border-slate-200 dark:border-[#222222] bg-white dark:bg-[#0A0A0A] p-4 shadow-xl dark:shadow-[0_12px_45px_rgba(0,0,0,0.9)] z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                      onMouseEnter={() => {
                        if (stemTimeoutRef.current)
                          clearTimeout(stemTimeoutRef.current);
                      }}
                      onMouseLeave={() => {
                        stemTimeoutRef.current = setTimeout(() => {
                          setStemDropdownOpen(false);
                        }, 200);
                      }}
                    >
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-[#1F1F1F]">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                            Subjects for
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4] bg-teal-50 dark:bg-[#00D2B4]/15 px-1.5 py-0.5 rounded border border-transparent dark:border-[#00D2B4]/30">
                            {STEM_GRADE_SHORTCUTS.find(
                              (g) => g.id === selectedStemGrade,
                            )?.label || "Grade 11"}
                          </span>
                        </div>
                        <Link
                          href={`/academy?grade=${selectedStemGrade}`}
                          onClick={() => setStemDropdownOpen(false)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F172A] dark:text-white hover:text-[#00D2B4] dark:hover:text-[#00D2B4] transition-colors"
                        >
                          <span>Explore Academy Hub</span>
                          <span className="text-[#00D2B4]">→</span>
                        </Link>
                      </div>

                      {/* Interactive Grade Selector Tabs (6 Tabs: 9th, 10th, 11th, 12th, O-Level, A-Level) */}
                      <div className="grid grid-cols-6 gap-1 mb-3 p-1 bg-slate-100/80 dark:bg-[#141414] rounded-xl border border-slate-200/60 dark:border-[#222222]">
                        {STEM_GRADE_SHORTCUTS.map((g) => {
                          const isSelected = selectedStemGrade === g.id;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setSelectedStemGrade(g.id);
                              }}
                              className={`text-center py-1.5 px-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer truncate ${
                                isSelected
                                  ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#202020] dark:text-white dark:border dark:border-[#00D2B4]/60 dark:shadow-[0_0_12px_rgba(0,210,180,0.2)]"
                                  : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-white dark:hover:bg-[#1C1C1C]"
                              }`}
                              title={g.label}
                            >
                              {g.shortLabel}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {getStemDropdownSubjects(selectedStemGrade).map((s) => {
                          const href = getStemSubjectHref(
                            selectedStemGrade,
                            s.slug,
                            s.isExamPrep,
                            s.isPracticals,
                          );
                          return (
                            <Link
                              key={s.slug}
                              href={href}
                              onClick={() => setStemDropdownOpen(false)}
                              className="group flex items-start gap-2.5 rounded-xl p-2.5 hover:bg-slate-100/70 dark:hover:bg-[#161616] transition-colors"
                            >
                              <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 dark:bg-[#00D2B4]/10 text-[#00A890] dark:text-[#00D2B4] group-hover:bg-[#0F172A] group-hover:text-white dark:group-hover:bg-[#00D2B4] dark:group-hover:text-slate-950 transition-all">
                                <span className="material-symbols-outlined text-[17px]">
                                  {s.icon}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#00D2B4] dark:group-hover:text-[#00D2B4] transition-colors truncate">
                                  {s.title}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors truncate">
                                  {s.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#1F1F1F] flex flex-col gap-2 text-[11px] bg-slate-50 dark:bg-[#0E0E0E] -mx-4 -mb-4 p-3 rounded-b-2xl">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600 dark:text-slate-400 font-medium">
                            {selectedStemGrade === "o-level" || selectedStemGrade === "a-level"
                              ? "Preparing for Cambridge CAIE Exams?"
                              : "Preparing for FBISE or Punjab Boards?"}
                          </span>
                          <Link
                            href={
                              selectedStemGrade === "o-level" || selectedStemGrade === "a-level"
                                ? `/academy/${selectedStemGrade}`
                                : `/academy/exam-prep?grade=${selectedStemGrade}`
                            }
                            onClick={() => setStemDropdownOpen(false)}
                            className="font-bold text-[#0F172A] dark:text-white hover:text-[#00D2B4] dark:hover:text-[#00D2B4] inline-flex items-center gap-1 transition-colors"
                          >
                            <span>
                              {selectedStemGrade === "o-level" || selectedStemGrade === "a-level"
                                ? "Classified Past Papers & Schemes"
                                : "Past Papers & Formulas"}
                            </span>
                            <span className="text-[#00D2B4]">→</span>
                          </Link>
                        </div>
                        {selectedStemGrade !== "o-level" && selectedStemGrade !== "a-level" && (
                          <Link
                            href="/derivations"
                            onClick={() => setStemDropdownOpen(false)}
                            className="inline-flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300 hover:text-[#00D2B4]"
                          >
                            Derivation & Proof Builder
                            <span className="text-[#00D2B4]">→</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            const active =
              pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  active
                    ? "text-[#0F172A] dark:text-white font-bold"
                    : "text-slate-700 dark:text-slate-300 hover:text-[#00D2B4]"
                }`}
              >
                {isLab && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-pulse" />
                )}
                <span>{label}</span>
              </Link>
            );
          })}

          {/* "More" Dropdown Mega Flyout */}
          <div
            className="relative"
            onMouseEnter={() => {
              if (moreTimeoutRef.current) clearTimeout(moreTimeoutRef.current);
              setMoreDropdownOpen(true);
            }}
            onMouseLeave={() => {
              moreTimeoutRef.current = setTimeout(() => {
                setMoreDropdownOpen(false);
              }, 200);
            }}
          >
            <button
              type="button"
              onClick={() => setMoreDropdownOpen((prev) => !prev)}
              aria-expanded={moreDropdownOpen}
              className={`whitespace-nowrap transition-colors flex items-center gap-1 py-2 cursor-pointer ${
                moreDropdownOpen ||
                [
                  "/roadmap",
                  "/papers",
                  "/blog",
                  "/about",
                  "/ai-lab",
                  "/practice",
                  "/focus-rooms",
                ].some((p) => pathname.startsWith(p)) ||
                pathname.includes("/academy/exam-prep") ||
                pathname.startsWith("/practicals") ||
                pathname.startsWith("/test-session") ||
                pathname.startsWith("/paper-grader") ||
                pathname.startsWith("/derivations") ||
                pathname.startsWith("/mistakes") ||
                pathname.startsWith("/parent-report")
                  ? "text-[#0F172A] font-bold"
                  : "text-slate-700 hover:text-[#00D2B4]"
              }`}
            >
              <span>More</span>
              <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  moreDropdownOpen
                    ? "rotate-180 text-[#00D2B4]"
                    : "text-slate-400"
                }`} />
            </button>

            {/* Flyout Mega Menu */}
            {moreDropdownOpen && (
              <div
                className="absolute top-full right-0 mt-1 w-[600px] rounded-2xl border border-slate-200 dark:border-[#222222] bg-white dark:bg-[#0A0A0A] p-4 shadow-2xl dark:shadow-[0_12px_45px_rgba(0,0,0,0.9)] z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                onMouseEnter={() => {
                  if (moreTimeoutRef.current)
                    clearTimeout(moreTimeoutRef.current);
                }}
                onMouseLeave={() => {
                  moreTimeoutRef.current = setTimeout(() => {
                    setMoreDropdownOpen(false);
                  }, 200);
                }}
              >
                <div className="grid grid-cols-2 gap-x-5 gap-y-3.5">
                  {MORE_DROPDOWN_SECTIONS.map((section) => (
                    <div key={section.category} className="space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 px-2 pb-1 border-b border-slate-100 dark:border-[#1F1F1F]">
                        {section.category}
                      </div>
                      <div className="space-y-1 pt-0.5">
                        {section.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMoreDropdownOpen(false)}
                            className="group flex items-start gap-2.5 rounded-xl p-2 hover:bg-slate-100/70 dark:hover:bg-[#161616] transition-colors"
                          >
                            <div className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0F172A] dark:text-slate-200 group-hover:bg-[#0F172A] group-hover:text-white dark:group-hover:bg-[#00D2B4] dark:group-hover:text-slate-950 transition-all mt-0.5">
                              <span className="material-symbols-outlined text-[15px]">
                                {item.icon}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#00D2B4] dark:group-hover:text-[#00D2B4] transition-colors truncate">
                                  {item.title}
                                </span>
                                <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold group-hover:bg-teal-50 group-hover:text-teal-700 dark:group-hover:bg-[#00D2B4]/20 dark:group-hover:text-[#00D2B4]">
                                  {item.badge}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 line-clamp-1 leading-snug">
                                {item.desc}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Bar: Quick Launch AI Tutor */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#1F1F1F] flex items-center justify-between text-[11px] bg-slate-50 dark:bg-[#0E0E0E] -mx-4 -mb-4 px-4 py-2.5 rounded-b-2xl">
                  <span className="text-slate-500 dark:text-slate-400 font-mono text-[10px]">
                    Interactive Workstations & Research
                  </span>
                  <Link
                    href="/ai-tutor"
                    onClick={() => setMoreDropdownOpen(false)}
                    className="inline-flex items-center gap-1 font-bold text-[#00A890] dark:text-[#00D2B4] hover:text-[#0F766E] dark:hover:text-[#00ebd0] transition-colors"
                  >
                    <span>Launch TOI </span>
                    <span className="material-symbols-outlined text-[14px]">
                      auto_awesome
                    </span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Action: Live Class + Flagship TOI + Contact */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Live Online Classes Button */}
          <Link
            href="/live-classes"
            className="hidden 2xl:inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-[#00D2B4] px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-bold uppercase tracking-wider text-[#0F172A] transition-all shadow-2xs hover:shadow-xs active:scale-[0.98] whitespace-nowrap group"
            title="Online classes open soon — join the waitlist for the first batch"
          >
            <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
            <span>Join Class Waitlist</span>
          </Link>

          {/* Flagship Prominent TOI Button (Vibrant Teal) */}
          <Link
            href="/ai-tutor"
            className="hidden min-[420px]:inline-flex shrink-0 items-center gap-1.5 sm:gap-2 rounded-xl bg-[#00D2B4] hover:bg-[#00c2a6] px-2 py-1.5 sm:px-3 sm:py-2 text-xs font-black uppercase tracking-wider text-[#0F172A] transition-all shadow-[0_2px_12px_rgba(0,210,180,0.35)] hover:shadow-[0_4px_16px_rgba(0,210,180,0.45)] hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap group"
            aria-label="Ask TOI"
            title="Launch TOI "
          >
            <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0F172A] group-hover:rotate-12 transition-transform" />
            <span className="hidden md:inline">Ask TOI</span>
          </Link>

          {/* Account area: Dashboard is available only after session verification. */}
          {user ? (
            <>
              <Link
                href="/dashboard"
                aria-label="Dashboard"
                aria-current={pathname.startsWith("/dashboard") ? "page" : undefined}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-900 bg-[#0F172A] px-2 text-xs font-bold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-[#00D2B4] sm:px-3 dark:border-neutral-700 dark:bg-[#121212] dark:hover:bg-neutral-800"
                title={`Dashboard · ${user.name}`}
              >
                <LayoutDashboard aria-hidden="true" className="h-4 w-4 shrink-0 text-[#00D2B4]" />
                <span className="hidden md:inline">Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="hidden xl:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-neutral-800 dark:bg-[#121212] dark:text-slate-200 dark:hover:bg-neutral-800"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-2 text-xs font-bold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-[#00D2B4] whitespace-nowrap border border-slate-900 sm:px-3 dark:border-neutral-700 dark:bg-[#121212] dark:hover:bg-neutral-800"
              title="Sign in to Theory of Intelligence"
            >
              <LogIn aria-hidden="true" className="hidden h-4 w-4 shrink-0 text-[#00D2B4] sm:block" />
              <span>Sign in</span>
            </Link>
          )}

          <WhatsAppSupportLink label="WhatsApp support" labelClassName="sr-only" iconClassName="h-[22px] w-[22px]"
            className="hidden xl:inline-flex h-9 min-w-9 text-[#128C7E] hover:text-[#075E54] dark:text-[#25D366] dark:hover:text-[#83edaa]" />

          {/* Theme Switcher Toggle */}
          <div className="hidden xl:block">
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile: hamburger button */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-slate-200/80 dark:border-[#27272A] bg-white dark:bg-[#121212] text-slate-700 dark:text-[#F3F4F6] transition-colors hover:bg-slate-100 dark:hover:bg-[#1C1C1C] xl:hidden"
          aria-expanded={menuOpen}
          aria-label="Toggle menu"
        >
          {menuOpen ? (
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile nav: dropdown when menu open */}
      {menuOpen && (
        <nav
          className="border-t border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-black px-6 py-4 xl:hidden shadow-lg max-h-[85vh] overflow-y-auto"
          aria-label="Mobile navigation"
        >
          <ul className="flex flex-col gap-2">
            {/* Mobile Theme Toggle */}
            <li className="pb-1">
              <MobileThemeToggle />
            </li>

            {/* Flagship AI Tutor Mobile Banner */}
            <li className="pb-2">
              <Link
                href="/ai-tutor"
                onClick={() => setMenuOpen(false)}
                className="w-full relative group block p-[1.5px] rounded-2xl overflow-hidden cursor-pointer shadow-md text-left"
              >
                <span className="absolute inset-[-100%] animate-gradient-border bg-gradient-to-r from-[#00D2B4] via-indigo-500 to-[#00D2B4]" />
                <div className="relative flex items-center justify-between rounded-[14.5px] bg-[#00D2B4] px-4 py-3 text-[#0F172A]">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[22px] text-[#0F172A] animate-pulse">
                      auto_awesome
                    </span>
                    <div>
                      <div className="font-extrabold text-sm text-[#0F172A] flex items-center gap-2">
                        <span>TOI </span>
                      </div>
                      <div className="text-[11px] text-slate-800">
                        Theory of Intelligence: derivations, code & exam MCQs
                      </div>
                    </div>
                  </div>
                  <span className="text-[#0F172A] font-mono text-xs font-black">
                    Launch →
                  </span>
                </div>
              </Link>
            </li>

            {/* Mobile Auth Status / Sign In Button */}
            <li className="pb-2">
              {user ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
                  <div className="flex items-center gap-2.5">
                    <div className="h-6 w-6 rounded-full bg-[#00D2B4] text-[#0F172A] text-xs font-bold flex items-center justify-center">
                      {(user.name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[140px]">
                        {user.name}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[140px]">
                        {user.email}
                      </div>
                    </div>
                  </div>
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-bold text-white dark:bg-[#00D2B4] dark:text-[#0F172A]">
                    <LayoutDashboard aria-hidden="true" className="h-4 w-4" /> Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      handleSignOut();
                      setMenuOpen(false);
                    }}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 px-2.5 py-1 rounded-lg border border-rose-200 bg-white cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white text-center shadow-xs hover:bg-[#1E293B]"
                >
                  <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">
                    login
                  </span>
                  <span>Sign In</span>
                </Link>
              )}
            </li>

            <li className="pb-2">
              <WhatsAppSupportLink onClick={() => setMenuOpen(false)} iconClassName="h-[22px] w-[22px]"
                className="flex w-full px-4 py-2.5 text-sm font-bold text-[#128C7E] hover:text-[#075E54] dark:text-[#25D366] dark:hover:text-[#83edaa]" />
            </li>

            {/* Mobile Live Classes Link */}
            <li className="pb-2">
              <Link
                href="/live-classes"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-xl bg-gradient-to-r from-teal-500/10 via-emerald-500/10 to-teal-500/10 border border-teal-500/30 px-4 py-2.5 text-xs font-bold text-[#0F172A] hover:bg-teal-50"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
                  <span className="uppercase font-mono text-[11px] font-bold text-teal-800">
                    Join Class Waitlist
                  </span>
                  <span className="text-[10px] font-mono text-teal-600">Opening soon</span>
                </div>
                <span className="font-mono text-teal-700">→</span>
              </Link>
            </li>

            {MOBILE_NAV_LINKS.map(({ href, label, isLab }) => {
              if (href === "/ai-ml") {
                return (
                  <li
                    key={href}
                    className="border-b border-slate-100 pb-1 mb-1"
                  >
                    <div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50">
                      <Link
                        href="/ai-ml"
                        onClick={() => setMenuOpen(false)}
                        className="flex-1 hover:text-[#00D2B4]"
                      >
                        AI & ML Curriculum Hub
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileAimlExpanded((prev) => !prev)}
                        className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
                        aria-label="Toggle tracks"
                      >
                        <span className="material-symbols-outlined text-base">
                          {mobileAimlExpanded ? "expand_less" : "expand_more"}
                        </span>
                      </button>
                    </div>
                    {mobileAimlExpanded && (
                      <div className="pl-6 pr-2 py-1 space-y-1 bg-slate-50/70 rounded-xl mb-2">
                        {AIML_DROPDOWN_TRACKS.map((t) => (
                          <Link
                            key={t.href}
                            href={t.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center justify-between py-2 text-xs font-semibold text-slate-700 hover:text-[#00D2B4]"
                          >
                            <span className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-[15px] text-slate-400">
                                {t.icon}
                              </span>
                              <span>{t.title}</span>
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {t.units}
                            </span>
                          </Link>
                        ))}
                        <Link
                          href="/ai-ml"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-1 py-2 text-xs font-bold text-[#00D2B4] pt-2 border-t border-slate-200/60"
                        >
                          <span>Explore All 10 Tracks & Roadmap</span>
                          <span>→</span>
                        </Link>
                      </div>
                    )}
                  </li>
                );
              }

              if (href === "/academy") {
                return (
                  <li
                    key={href}
                    className="border-b border-slate-100 dark:border-[#1F1F1F] pb-1 mb-1"
                  >
                    <div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-white transition-colors hover:bg-slate-50 dark:hover:bg-[#141414]">
                      <Link
                        href="/academy"
                        onClick={() => setMenuOpen(false)}
                        className="flex-1 hover:text-[#00D2B4]"
                      >
                        STEM Academy (9th–12th & O/A-Level)
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileStemExpanded((prev) => !prev)}
                        className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                        aria-label="Toggle STEM subjects"
                      >
                        <span className="material-symbols-outlined text-base">
                          {mobileStemExpanded ? "expand_less" : "expand_more"}
                        </span>
                      </button>
                    </div>
                    {mobileStemExpanded && (
                      <div className="pl-6 pr-2 py-1 space-y-1 bg-slate-50/70 dark:bg-[#101010] rounded-xl mb-2">
                        {/* Grade Selector Tabs in Mobile (6 Tabs) */}
                        <div className="grid grid-cols-3 gap-1.5 py-1 mb-2">
                          {STEM_GRADE_SHORTCUTS.map((g) => {
                            const isSelected = selectedStemGrade === g.id;
                            return (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() => setSelectedStemGrade(g.id)}
                                className={`text-center py-1.5 px-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer truncate ${
                                  isSelected
                                    ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs dark:bg-[#202020] dark:text-white dark:border-[#00D2B4]/60"
                                    : "bg-white border-slate-200/60 text-slate-700 hover:text-[#00D2B4] dark:bg-[#161616] dark:border-[#222222] dark:text-slate-400 dark:hover:text-white"
                                }`}
                                title={g.label}
                              >
                                {g.shortLabel}
                              </button>
                            );
                          })}
                        </div>

                        {getStemDropdownSubjects(selectedStemGrade).map((s) => {
                          const href = getStemSubjectHref(
                            selectedStemGrade,
                            s.slug,
                            s.isExamPrep,
                            s.isPracticals,
                          );
                          return (
                            <Link
                              key={s.slug}
                              href={href}
                              onClick={() => setMenuOpen(false)}
                              className="flex items-center justify-between py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#00D2B4] dark:hover:text-[#00D2B4]"
                            >
                              <span className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[15px] text-[#00A890] dark:text-[#00D2B4]">
                                  {s.icon}
                                </span>
                                <span>{s.title}</span>
                              </span>
                              <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                                {s.isPracticals ? "Viva" : s.isExamPrep ? "Prep" : selectedStemGrade}
                              </span>
                            </Link>
                          );
                        })}
                        <Link
                          href={`/academy?grade=${selectedStemGrade}`}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-1 py-2 text-xs font-bold text-[#00D2B4] pt-2 border-t border-slate-200/60 dark:border-[#1F1F1F]"
                        >
                          <span>
                            Explore Academy Hub ({selectedStemGrade.toUpperCase()})
                          </span>
                          <span>→</span>
                        </Link>
                      </div>
                    )}
                  </li>
                );
              }

              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50 hover:text-[#00D2B4] dark:text-slate-200 dark:hover:bg-neutral-900"
                  >
                    <span className="flex items-center gap-2">
                      {isLab && (
                        <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
                      )}
                      <span>{label}</span>
                    </span>
                    <span className="text-slate-400 font-mono text-xs">→</span>
                  </Link>
                </li>
              );
            })}

            {/* Mobile Collapsible "More Destinations" Accordion */}
            <li className="border-t border-slate-100 pt-1 mt-1">
              <button
                type="button"
                onClick={() => setMobileMoreExpanded((prev) => !prev)}
                className="w-full flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer"
                aria-label="Toggle more destinations"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-slate-400">
                    explore
                  </span>
                  <span>More Destinations & Vaults</span>
                </span>
                <span className="material-symbols-outlined text-base text-slate-400">
                  {mobileMoreExpanded ? "expand_less" : "expand_more"}
                </span>
              </button>

              {mobileMoreExpanded && (
                <div className="pl-4 pr-2 py-2 space-y-3 bg-slate-50/70 rounded-xl mb-2">
                  {MORE_DROPDOWN_SECTIONS.map((section) => (
                    <div key={section.category} className="space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pt-1">
                        {section.category}
                      </div>
                      {section.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center justify-between py-2 px-2 text-xs font-semibold text-slate-700 hover:text-[#00D2B4] hover:bg-white rounded-lg transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[15px] text-[#00A890]">
                              {item.icon}
                            </span>
                            <span>{item.title}</span>
                          </span>
                          <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-slate-200/60 text-slate-600 font-bold">
                            {item.badge}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </li>

            <li className="pt-2">
              <Link
                href="/ai-lab"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white text-center shadow-md hover:bg-[#1E293B]"
              >
                <span>Launch 33+ Labs</span>
                <span className="text-[#00D2B4]">→</span>
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
