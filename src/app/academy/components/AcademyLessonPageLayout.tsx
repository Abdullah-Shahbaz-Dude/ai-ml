"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import katex from "katex";
import { ArrowLeft, BookOpen, ChevronLeft, FileDown, Focus, ListTree, Menu, Palette, PanelLeftOpen } from "lucide-react";
import { renderMathLabel } from "@/lib/renderMathLabel";
import logo from "@/app/logo.png";
import AcademyTextbookPanel from "./AcademyTextbookPanel";
import RealBookScanPanel, { type RealBookLayoutMode } from "./RealBookScanPanel";
import AcademyVideoCard from "./AcademyVideoCard";
import LessonDiscussion from "@/app/ai-ml/components/LessonDiscussion";
import ExerciseQuestionList from "./ExerciseQuestionList";
import AcademyLessonMarkdownClient from "./AcademyLessonMarkdownClient";
import SubtopicBottomNav from "./SubtopicBottomNav";
import Chapter5GuidedReader, { Chapter5Practice, Chapter5VideoLessons, collectChapter5Practice, type Chapter5PracticeGroup } from "./Chapter5GuidedReader";
import { isChapter5Guided, splitChapter5Guide, splitChapter5ExampleCards, chapter5NumberedSubtopics, splitChapter5SupplementaryTheory } from "@/lib/content/chapter5Guide";
import { splitMarkdownSubtopics, type SubtopicSection } from "@/lib/content/academySubtopics";
import { slugifyHeading } from "@/lib/slugifyHeading";
import type { AcademyTopicMeta } from "@/lib/content/academy";
import type { ExerciseQuestion } from "./exerciseQuestions";
import { questionPartId } from "./exerciseQuestions";
import type { AcademyWorkedExample } from "@/lib/content/academyUnitContent";
import { StemLabRenderer } from "@/components/lab/stem/StemLabRegistry";
import { useTheme } from "@/components/theme/ThemeProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useDashboardReaderFocus } from "@/components/dashboard/DashboardReaderFocus";
import readingStyles from "./AcademicReading.module.css";
import { AcademicChapterReader, AcademicPractice, AcademicVideoLessons, collectAcademicCatalog, type AcademicExerciseGroup } from "./AcademicChapterReader";
import { isNationalBoardReader } from "@/lib/content/academicReader";
import type { AcademyChapterNavigation, ChapterDestination } from "@/lib/content/academyChapterNavigation";
import type { PublicReaderChapterData } from "@/lib/content/academyChapterCatalog";
import { chapter5Transition } from "@/lib/chapter5Transition";

const PrintableNotesDialog = dynamic(() => import("./PrintableNotesDialog"), { ssr: false });

export type ReaderTheme = "paper" | "sepia" | "midnight";
export type ReaderFontSize = "compact" | "normal" | "large";
export type AcademyReaderTab = "unified" | "explanation" | "theory" | "exercise" | "examples" | "lab" | "lecture" | "textbook";

type TocItem = {
  depth: number;
  id: string;
  text: string;
  children?: TocItem[];
};

function getSearchParam(name: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

function flattenToc(items: TocItem[]): TocItem[] {
  return items.flatMap((item) => [
    item,
    ...(item.children ? flattenToc(item.children) : []),
  ]);
}

type SideNavItem = {
  label: string;
  href: string;
  active?: boolean;
  indent?: boolean;
};

function ComingSoonCard({
  icon,
  title,
  onReadTheory,
  children,
}: {
  icon: string;
  title: string;
  onReadTheory: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-2xs">
      <span className="material-symbols-outlined text-3xl text-slate-400">{icon}</span>
      <h3 className="font-bold text-[#0F172A] text-base">{title}</h3>
      <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">{children}</p>
      <button
        type="button"
        onClick={onReadTheory}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-700"
      >
        <span className="material-symbols-outlined text-base">menu_book</span>
        Read the Theory
      </button>
    </div>
  );
}

const renderNavLabel = renderMathLabel;

function titleFromSlug(slug: string) {
  const ex = slug.match(/^exercise-(\d+)-(\d+)$/i);
  if (ex) return `Exercise ${ex[1]}.${ex[2]}`;

  const rev = slug.match(/^review-exercise-(\d+)$/i);
  if (rev) return `Review Exercise ${rev[1]}`;

  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function subjectDisplayName(subject: string) {
  const names: Record<string, string> = {
    math: "Mathematics",
    physics: "Physics",
    chemistry: "Chemistry",
    biology: "Biology",
    computer: "Computer Science",
  };
  return names[subject.toLowerCase()] ?? titleFromSlug(subject);
}

function normalizeExerciseTitle(title: string) {
  const m = title.match(/^\s*exercise\s+(\d+)\s*[-\s]\s*(\d+)\s*$/i);
  if (!m) return title;
  return `Exercise ${m[1]}.${m[2]}`;
}

function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split("\n");
  const toc: TocItem[] = [];
  const seen = new Map<string, number>();
  let inCodeFence = false;
  let calloutDepth = 0;

  for (const raw of lines) {
    const line = raw.replace(/\r$/, "");
    if (/^\s*```/.test(line)) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    if (
      /^\s*:::\s*\{\s*[^{}]*\.callout-/.test(line) ||
      /^\s*:::(?:callout-)?(?:note|tip|warning|caution|important|solution|proof|details|collapse|accordion|sim|tabs|tab)\b/.test(
        line,
      )
    ) {
      calloutDepth += 1;
      continue;
    }
    if (/^\s*:::\s*$/.test(line) && calloutDepth > 0) {
      calloutDepth -= 1;
      continue;
    }
    if (calloutDepth > 0) continue;

    const m = /^(#{1,3})\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const depth = m[1].length;
    const text = m[2].replace(/`/g, "").trim();
    let id = slugifyHeading(text);
    const count = (seen.get(id) ?? 0) + 1;
    seen.set(id, count);
    if (count > 1) id = `${id}-${count}`;
    toc.push({ depth, id, text });
  }

  return toc;
}

function extractBookModeMarkdown(rawMd: string): string {
  const md = (rawMd || "").trim();
  if (!md) return "";
  // If the guide has an explicit MODULE 2: Textbook Curriculum section, extract it (stopping at MODULE 3 if present)
  const mod2Match = md.match(/^#\s+MODULE\s+2\b[^\n]*\n+/im);
  if (mod2Match && mod2Match.index !== undefined) {
    const afterMod2 = md.slice(mod2Match.index + mod2Match[0].length);
    const mod3Match = afterMod2.match(/^#\s+MODULE\s+3\b[^\n]*/im);
    if (mod3Match && mod3Match.index !== undefined) {
      return afterMod2.slice(0, mod3Match.index).trim();
    }
    return afterMod2.trim();
  }
  return md;
}

function extractExpandedGuideMarkdown(rawMd: string): string {
  const md = (rawMd || "").trim();
  if (!md) return "";
  // Strip verbatim MODULE 2 book section from Full Guide so it never duplicates the Textbook Companion
  const mod2Match = md.match(/^#\s+MODULE\s+2\b[^\n]*\n+/im);
  if (mod2Match && mod2Match.index !== undefined) {
    const before = md.slice(0, mod2Match.index).trimEnd();
    const afterMod2 = md.slice(mod2Match.index + mod2Match[0].length);
    const mod3Match = afterMod2.match(/^#\s+MODULE\s+3\b[^\n]*\n*/im);
    if (mod3Match && mod3Match.index !== undefined) {
      const mod3Body = afterMod2.slice(mod3Match.index + mod3Match[0].length).trimStart();
      return mod3Body ? `${before}\n\n---\n\n${mod3Body}` : before;
    }
    return before;
  }
  return md;
}

type LessonVideoProp = {
  title: string;
  youtubeId?: string | null;
  channelUrl?: string | null;
  thumbnailUrl?: string | null;
  embedUrl?: string | null;
  watchUrl?: string | null;
};

export type ChapterTopicBundle = {
  slug: string;
  title: string;
  description?: string;
  markdown: string;
  subtopics: SubtopicSection[];
  examples: AcademyWorkedExample[];
  exerciseQuestions?: ExerciseQuestion[] | null;
  exerciseMarkdown?: string | null;
  exerciseSlug?: string | null;
  explanationMarkdown?: string | null;
  video?: LessonVideoProp | null;
  /** Server-confirmed printable source, including for locally switched topics. */
  printableNotesPublished?: boolean;
};

type Props = {
  grade: string;
  subject: string;
  categorySlug: string;
  chapterNavigation?: AcademyChapterNavigation;
  topicsInCategory: AcademyTopicMeta[];
  currentTopicSlug: string;
  chapterTopics?: ChapterTopicBundle[];
  chapterExercises?: AcademicExerciseGroup[];
  /** Immutable public chapter asset, loaded only in response to reader navigation. */
  publicChapterAsset?: string;
  chapterPracticeCount?: number;
  meta?: AcademyTopicMeta;
  headerTitle?: string;
  headerDescription?: string;
  markdown: string;
  explanationMarkdown?: string | null;
  initialTab?: AcademyReaderTab;
  exerciseQuestions?: ExerciseQuestion[] | null;
  exerciseMarkdown?: string | null;
  exerciseSlug?: string | null;
  examples?: AcademyWorkedExample[];
  tocItems?: TocItem[];
  sideNavTitle?: string;
  sideNavItems?: SideNavItem[];
  backHref?: string;
  backLabel?: string;
  footerNav?: React.ReactNode;
  video?: LessonVideoProp | null;
  textbookMarkdown?: string | null;
  textbookPdfUrl?: string | null;
  textbookScanImages?: string[];
  textbookScanFolderHint?: string;
  subtopics?: SubtopicSection[];
  children?: React.ReactNode;
  /** Overrides the default `/academy/{grade}/{subject}` subject URL. */
  baseHref?: string;
  /** Render inside the authenticated DashboardShell, leaving public reader unchanged. */
  embeddedDashboard?: boolean;
  /** Overrides the grade shown in the breadcrumb and back label. */
  gradeLabel?: string;
  /** Set only for published, reviewed Academy theory routes, never practice or private material. */
  printableNotesOrigin?: string;
};

function ChapterDirection({
  direction, destination,
}: {
  direction: "previous" | "next";
  destination: ChapterDestination | null;
}) {
  const side = direction === "previous" ? "Previous" : "Next";
  const label = destination
    ? `${side} chapter: ${destination.number}. ${destination.title}`
    : `No ${direction} chapter`;
  const icon = direction === "previous" ? "chevron_left" : "chevron_right";
  const style = "inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1 rounded-md border border-current/15 px-1 text-[11px] font-semibold whitespace-nowrap text-slate-600 dark:text-slate-300 transition-colors";
  const content = <>
    {direction === "previous" && <span aria-hidden="true" className="material-symbols-outlined shrink-0 text-[17px]">{icon}</span>}
    {destination && <span data-reader-chapter-destination>Ch. {destination.number}</span>}
    {direction === "next" && <span aria-hidden="true" className="material-symbols-outlined shrink-0 text-[17px]">{icon}</span>}
  </>;
  return destination ? (
    <Link
      href={destination.href}
      prefetch={false}
      aria-label={label}
      title={label}
      data-reader-chapter-direction={direction}
      className={`${style} hover:bg-teal-50 hover:text-teal-700 dark:hover:bg-neutral-800 dark:hover:text-teal-200 focus-visible:outline-2 focus-visible:outline-teal-600`}
    >
      {content}
    </Link>
  ) : (
    <button type="button" disabled aria-label={label} title={label}
      data-reader-chapter-direction={direction}
      className={`${style} cursor-not-allowed opacity-30`}>
      {content}
    </button>
  );
}

function ChapterContentsNavigation({ navigation }: { navigation: AcademyChapterNavigation }) {
  return (
    <nav aria-label="Chapter navigation" data-reader-chapter-footer className="flex shrink-0 items-stretch gap-2 border-t border-current/10 px-3 py-2">
      <ChapterDirection direction="previous" destination={navigation.previous} />
      <ChapterDirection direction="next" destination={navigation.next} />
    </nav>
  );
}

let cachedAcademyLeftNavOpen = false;

export default function AcademyLessonPageLayout({
  grade,
  subject,
  categorySlug,
  chapterNavigation,
  topicsInCategory,
  currentTopicSlug: initialTopicSlug,
  chapterTopics: initialChapterTopics,
  chapterExercises: initialChapterExercises,
  publicChapterAsset,
  chapterPracticeCount,
  meta: initialMeta,
  headerTitle,
  headerDescription,
  markdown: initialMarkdown,
  explanationMarkdown: initialExplanationMarkdown,
  initialTab = "unified",
  exerciseQuestions: initialExerciseQuestions,
  exerciseMarkdown: initialExerciseMarkdown,
  exerciseSlug: initialExerciseSlug,
  examples: initialExamples = [],
  tocItems,
  sideNavTitle,
  sideNavItems,
  backHref,
  backLabel: propBackLabel,
  footerNav,
  video: initialVideo,
  textbookMarkdown,
  textbookPdfUrl,
  textbookScanImages = [],
  textbookScanFolderHint,
  subtopics: initialSubtopics,
  children,
  baseHref = `/academy/${grade}/${subject}`,
  embeddedDashboard = false,
  gradeLabel = grade,
  printableNotesOrigin,
}: Props) {
  // The initial static page carries only navigation metadata, the current
  // section's complete content, and its linked practice questions. Never fetch
  // other chapter content on mount unless the URL explicitly opens a chapter-wide tab.
  const [loadedPublicChapter, setLoadedPublicChapter] = useState<{ url: string; data: PublicReaderChapterData } | null>(null);
  const [publicChapterError, setPublicChapterError] = useState<string | null>(null);
  const pendingPublicChapter = useRef<{ url: string; request: Promise<PublicReaderChapterData> } | null>(null);
  const chapterNavigationRequest = useRef(0);
  const loadedChapter = loadedPublicChapter?.url === publicChapterAsset ? loadedPublicChapter?.data : undefined;
  const loadPublicChapter = useCallback((): Promise<PublicReaderChapterData | undefined> => {
    if (!publicChapterAsset) return Promise.resolve(undefined);
    if (loadedChapter) return Promise.resolve(loadedChapter);
    if (pendingPublicChapter.current?.url === publicChapterAsset) return pendingPublicChapter.current.request;
    setPublicChapterError(null);
    const request = fetch(publicChapterAsset, { credentials: "omit" })
      .then(async response => {
        if (!response.ok) throw new Error("Chapter data unavailable");
        const data: PublicReaderChapterData = await response.json();
        const expected = initialChapterTopics?.map(topic => topic.slug) ?? [];
        if (data.version !== 1 || !Array.isArray(data.topics) || !Array.isArray(data.exercises) ||
          data.topics.length !== expected.length || data.topics.some((topic, index) => topic.slug !== expected[index])) {
          throw new Error("Chapter data version mismatch");
        }
        setLoadedPublicChapter({ url: publicChapterAsset, data });
        return data;
      })
      .catch(error => {
        setPublicChapterError(publicChapterAsset);
        throw error;
      })
      .finally(() => {
        if (pendingPublicChapter.current?.request === request) pendingPublicChapter.current = null;
      });
    pendingPublicChapter.current = { url: publicChapterAsset, request };
    return request;
  }, [publicChapterAsset, loadedChapter, initialChapterTopics]);
  // Match the original reader's selected-topic data (including its fallback
  // standalone examples) rather than replacing it with a canonical inactive bundle.
  const chapterTopics = useMemo(() => loadedChapter ? loadedChapter.topics.map(topic =>
    topic.slug === initialTopicSlug ? {
      ...topic,
      markdown: initialMarkdown,
      subtopics: initialSubtopics ?? [],
      examples: initialExamples,
      exerciseQuestions: initialExerciseQuestions,
      exerciseMarkdown: initialExerciseMarkdown,
      exerciseSlug: initialExerciseSlug,
      explanationMarkdown: initialExplanationMarkdown,
      video: initialVideo,
    } : topic
  ) : initialChapterTopics, [
    loadedChapter, initialChapterTopics, initialTopicSlug, initialMarkdown, initialSubtopics,
    initialExamples, initialExerciseQuestions, initialExerciseMarkdown, initialExerciseSlug,
    initialExplanationMarkdown, initialVideo,
  ]);
  const chapterExercises = loadedChapter?.exercises ?? initialChapterExercises;
  const { resolvedTheme } = useTheme();
  const chapter5Academic = grade === "11th" && subject === "math" && categorySlug === "partial-fractions";
  const dashboardFocus = useDashboardReaderFocus();
  const nativeFocus = embeddedDashboard && dashboardFocus.enabled;
  const trackReader = baseHref.startsWith("/ai-ml/");
  const academicReader = trackReader || chapter5Academic || isNationalBoardReader(grade, subject, categorySlug);
  const genericGuided = academicReader && !chapter5Academic && initialTab !== "exercise" && !!chapterTopics?.some(topic => topic.slug === initialTopicSlug);
  const localChapterNavigation = genericGuided || (chapter5Academic && initialTab !== "exercise" && isChapter5Guided(grade, subject, categorySlug, initialTopicSlug));
  const [selectedChapterSlug, setSelectedChapterSlug] = useState(initialTopicSlug);
  const chapterBundle = localChapterNavigation && selectedChapterSlug !== initialTopicSlug ? chapterTopics?.find(topic => topic.slug === selectedChapterSlug) : undefined;
  const currentTopicSlug = chapterBundle?.slug ?? initialTopicSlug;
  const markdown = chapterBundle?.markdown ?? initialMarkdown;
  const explanationMarkdown = chapterBundle ? chapterBundle.explanationMarkdown : initialExplanationMarkdown;
  const exerciseQuestions = chapterBundle ? chapterBundle.exerciseQuestions : initialExerciseQuestions;
  const exerciseMarkdown = chapterBundle ? chapterBundle.exerciseMarkdown : initialExerciseMarkdown;
  const exerciseSlug = chapterBundle ? chapterBundle.exerciseSlug : initialExerciseSlug;
  const examples = chapterBundle ? chapterBundle.examples : initialExamples;
  const propSubtopics = chapterBundle ? chapterBundle.subtopics : initialSubtopics;
  const video = chapterBundle ? chapterBundle.video : initialVideo;
  const meta = chapterBundle ? topicsInCategory.find(topic => topic.slug === chapterBundle.slug) : initialMeta;
  const specialChapter5Guided = initialTab !== "exercise" && isChapter5Guided(grade, subject, categorySlug, currentTopicSlug) && splitChapter5Guide(currentTopicSlug, markdown).length > 0;
  const guidedReader = specialChapter5Guided || genericGuided;
  const identity = { gradeLabel: grade.replace(/\D/g, ""), subject: subjectDisplayName(subject), chapter: titleFromSlug(categorySlug), trackLabel: trackReader ? gradeLabel : undefined };
  const [activeTab, setActiveTab] = useState<AcademyReaderTab>(initialTab);
  const waitingForChapter = !!publicChapterAsset && !loadedChapter;
  useEffect(() => {
    if (waitingForChapter && (activeTab === "exercise" || activeTab === "lecture")) {
      void loadPublicChapter().catch(() => { /* the reader displays a retry button */ });
    }
  }, [activeTab, waitingForChapter, loadPublicChapter]);
  const renderChapterLoading = () => (
    <section className={readingStyles.studio} aria-live="polite">
      {publicChapterError === publicChapterAsset ? (
        <div className="p-5 text-center space-y-3">
          <p>Chapter materials could not be loaded. Please try again.</p>
          <button type="button" className="inline-flex rounded-md border border-current/20 px-4 py-2 text-sm font-semibold"
            onClick={() => void loadPublicChapter().catch(() => {})}>Retry</button>
        </div>
      ) : <div role="status" className="p-5 text-sm text-center">Loading chapter materials…</div>}
    </section>
  );
  const [notesPreviewOpen, setNotesPreviewOpen] = useState(false);
  const [theme, setTheme] = useState<ReaderTheme>(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("academy_reader_theme") as ReaderTheme;
      if (savedTheme === "sepia" || savedTheme === "midnight" || savedTheme === "paper") {
        return savedTheme;
      }
    }
    return "paper";
  });

  // Keep reader theme synced with site theme unless sepia
  useEffect(() => {
    if (resolvedTheme === "dark") {
      setTheme((prev) => (prev === "sepia" ? "sepia" : "midnight"));
    } else if (resolvedTheme === "light") {
      setTheme((prev) => (prev === "sepia" ? "sepia" : "paper"));
    }
  }, [resolvedTheme]);

  // Sync tab with URL query parameter (?tab=lecture, etc.) or hash
  useEffect(() => {
    const tabParam =
      getSearchParam("tab") ||
      (typeof window !== "undefined" && window.location.hash
        ? window.location.hash.replace("#", "")
        : null);
    if (
      tabParam &&
      [
        "unified",
        "theory",
        "explanation",
        "exercise",
        "examples",
        "lab",
        "lecture",
        "textbook",
      ].includes(tabParam)
    ) {
      setActiveTab(tabParam as AcademyReaderTab);
    }

    const qParam = getSearchParam("q");
    if (qParam && exerciseQuestions && exerciseQuestions.length > 0) {
      const qNum = parseInt(qParam, 10);
      const found = exerciseQuestions.find((q) => q.number === qNum);
      if (found) {
        setExerciseScope("all");
        setActiveExerciseQuestionNum(found.number);
        setActiveExercisePartLabel(found.parts?.[0]?.label ?? null);
        setExpandedQuestionsMap((prev) => ({ ...prev, [found.number]: true }));
      }
    }
  }, [exerciseQuestions]);

  const [fontSize, setFontSize] = useState<ReaderFontSize>("normal");
  const [leftNavOpen, setLeftNavOpen] = useState<boolean>(() => embeddedDashboard ? false : cachedAcademyLeftNavOpen);
  // Reuse the desktop reader's original outline, open by default; phones keep the
  // existing responsive drawer and independent toggle so content is never covered on entry.
  const [nativeDesktopContentsOpen,setNativeDesktopContentsOpen] = useState(true);
  const [nativeDesktopViewport,setNativeDesktopViewport] = useState(false);
  useLayoutEffect(() => {
    if (!embeddedDashboard) return;
    const media = window.matchMedia("(min-width: 1024px)");
    const sync = () => setNativeDesktopViewport(media.matches);
    sync();
    media.addEventListener("change",sync);
    return () => media.removeEventListener("change",sync);
  }, [embeddedDashboard]);
  const nativeDesktopContents = embeddedDashboard && nativeDesktopViewport;
  const lessonDrawerOpen = nativeDesktopContents ? nativeDesktopContentsOpen : leftNavOpen;
  const [rightTocOpen, setRightTocOpen] = useState(false);
  const [textbookOpen, setTextbookOpen] = useState(false);
  const [splitTextbookOpen, setSplitTextbookOpen] = useState(false);
  const [splitWidthPercent, setSplitWidthPercent] = useState(55);
  const [textbookZoom, setTextbookZoom] = useState(100);
  const [realBookOpen, setRealBookOpen] = useState(false);
  const [realBookLayout, setRealBookLayout] = useState<RealBookLayoutMode>("side");

  // Floating Pop-Up Window state (draggable & resizable across the entire screen)
  const [popupRect, setPopupRect] = useState({ x: 80, y: 76, width: 640, height: 540 });
  const [isPopupInteracting, setIsPopupInteracting] = useState(false);

  const startPopupDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const initRect = { ...popupRect };
    setIsPopupInteracting(true);

    const onMove = (ev: PointerEvent) => {
      const maxX = Math.max(16, window.innerWidth - 180);
      const maxY = Math.max(16, window.innerHeight - 120);
      setPopupRect((prev) => ({
        ...prev,
        x: Math.max(8, Math.min(maxX, initRect.x + (ev.clientX - startX))),
        y: Math.max(8, Math.min(maxY, initRect.y + (ev.clientY - startY))),
      }));
    };
    const onUp = () => {
      setIsPopupInteracting(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startPopupResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const initRect = { ...popupRect };
    setIsPopupInteracting(true);

    const onMove = (ev: PointerEvent) => {
      const maxW = Math.max(360, window.innerWidth - initRect.x - 12);
      const maxH = Math.max(280, window.innerHeight - initRect.y - 12);
      setPopupRect((prev) => ({
        ...prev,
        width: Math.max(340, Math.min(maxW, initRect.width + (ev.clientX - startX))),
        height: Math.max(260, Math.min(maxH, initRect.height + (ev.clientY - startY))),
      }));
    };
    const onUp = () => {
      setIsPopupInteracting(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const hasRightSplitPane =
    splitTextbookOpen || (realBookOpen && realBookLayout !== "popup");

  const isResizingSplit = useRef(false);

  const startResizeSplit = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizingSplit.current = true;
    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isResizingSplit.current) return;
      const containerWidth = window.innerWidth;
      const newPercent = (moveEvent.clientX / containerWidth) * 100;
      if (newPercent >= 30 && newPercent <= 75) {
        setSplitWidthPercent(Math.round(newPercent));
      }
    };
    const handleMouseUp = () => {
      isResizingSplit.current = false;
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  const [zenMode, setZenMode] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lastTopicSlugRef = useRef<string | null>(null);
  const lastSubIdxRef = useRef<number>(0);
  const lastSectionIdRef = useRef<string | null>(null);

  // Active Question and Part for the In-Tab Exercise Solver
  const [activeExerciseQuestionNum, setActiveExerciseQuestionNum] = useState<number>(
    () => exerciseQuestions?.[0]?.number ?? 1,
  );
  const [activeExercisePartLabel, setActiveExercisePartLabel] = useState<string | null>(
    () => exerciseQuestions?.[0]?.parts?.[0]?.label ?? null,
  );
  const [expandedQuestionsMap, setExpandedQuestionsMap] = useState<Record<number, boolean>>({ 1: true });

  const toggleQuestionExpanded = (qNum: number) => {
    setExpandedQuestionsMap((prev) => ({
      ...prev,
      [qNum]: !prev[qNum],
    }));
  };

  const handleSelectExerciseQuestion = (qNum: number, pLabel: string | null) => {
    setActiveExerciseQuestionNum(qNum);
    setActiveExercisePartLabel(pLabel);
    setExpandedQuestionsMap((prev) => ({
      ...prev,
      [qNum]: true,
    }));
    // If the question is outside the active subtopic questions, switch to full exercise view
    if (exerciseScope === "subtopic") {
      const isCurrentInSubtopic = activeSubtopicQuestions.some((q) => q.number === qNum);
      if (!isCurrentInSubtopic) {
        setExerciseScope("all");
      }
    }
    if (activeTab !== "exercise") {
      setActiveTab("exercise");
    }
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const updateLeftNavOpen = (value: boolean | ((prev: boolean) => boolean)) => {
    setLeftNavOpen((prev) => {
      const next = typeof value === "function" ? value(prev) : value;
      if (embeddedDashboard) return next;
      if (!guidedReader) cachedAcademyLeftNavOpen = next;
      try {
        if (!guidedReader || window.innerWidth >= 1024) {
          localStorage.setItem(specialChapter5Guided ? "academy_chapter5_left_nav_open" : genericGuided ? (trackReader ? "academy_ai_ml_left_nav_open" : "academy_academic_left_nav_open") : "academy_left_nav_open", String(next));
        }
      } catch {}
      return next;
    });
  };

  const wasNativeDrawerOpen = useRef(false);
  useEffect(() => {
    if (!embeddedDashboard) return;
    if (leftNavOpen) {
      document.querySelector<HTMLElement>('[data-dashboard-reader-lessons-drawer] button[aria-label="Close lessons drawer"]')?.focus({preventScroll:true});
    } else if (wasNativeDrawerOpen.current) {
      document.querySelector<HTMLElement>('[data-dashboard-reader-lessons-toggle]')?.focus({preventScroll:true});
    }
    wasNativeDrawerOpen.current = leftNavOpen;
  }, [embeddedDashboard, leftNavOpen]);
  const mainRef = useRef<HTMLElement>(null);
  const switchReaderMode = (tab: AcademyReaderTab) => {
    if (tab === activeTab) return;
    chapterNavigationRequest.current++;
    const update = () => { setActiveTab(tab); if (guidedReader) mainRef.current?.scrollTo({ top: 0, behavior: "instant" }); };
    if (guidedReader) chapter5Transition(update);
    else update();
  };
  const changeChapterSection = (slug: string, href: string) => {
    if (!localChapterNavigation || !chapterTopics?.some(topic => topic.slug === slug)) return false;
    if (slug === currentTopicSlug && activeTab === "unified") {
      chapterNavigationRequest.current++;
      if (embeddedDashboard) updateLeftNavOpen(false);
      mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
      return true;
    }
    const requestId = ++chapterNavigationRequest.current;
    const navigate = () => {
      if (requestId !== chapterNavigationRequest.current) return;
      chapter5Transition(() => {
        // Preserve native history updates and the original reader transitions.
        if (slug !== currentTopicSlug) window.history.pushState(null, "", href);
        setSelectedChapterSlug(slug);
        setActiveTab("unified");
        if (embeddedDashboard || window.innerWidth < 1024) updateLeftNavOpen(false);
        mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
      });
    };
    if (waitingForChapter && slug !== initialTopicSlug) {
      // No blank section or optimistic URL change if the asset cannot be read.
      void loadPublicChapter().then(navigate).catch(() => {
        if (requestId === chapterNavigationRequest.current) window.location.assign(href);
      });
    } else navigate();
    return true;
  };
  useEffect(() => {
    if (!localChapterNavigation) return;
    const prefix = `${baseHref}/${categorySlug}/`;
    const onPopState = () => {
      if (!location.pathname.startsWith(prefix)) return;
      const slug = location.pathname.slice(prefix.length).replace(/\/$/, "");
      if (!chapterTopics?.some(topic => topic.slug === slug)) return;
      chapterNavigationRequest.current++;
      if (waitingForChapter && slug !== initialTopicSlug) {
        // A restored history entry must never display a metadata-only bundle.
        window.location.reload();
        return;
      }
      setSelectedChapterSlug(slug);
      setActiveTab("unified");
      mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [localChapterNavigation, baseHref, categorySlug, chapterTopics, waitingForChapter, initialTopicSlug]);
  useEffect(() => {
    if (!localChapterNavigation) return;
    const title = topicsInCategory.find(topic => topic.slug === currentTopicSlug)?.frontmatter.title;
    if (title) document.title = trackReader ? `${title} – ${subjectDisplayName(subject)} | ${gradeLabel}` : `${title} – Class ${grade.replace(/\D/g, "")} ${subjectDisplayName(subject)} | Theory of Intelligence`;
  }, [localChapterNavigation, currentTopicSlug, topicsInCategory, trackReader, gradeLabel, grade, subject]);
  const appearanceRef = useRef<HTMLDivElement>(null);

  const displayTitle = normalizeExerciseTitle(
    headerTitle ?? meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug),
  );

  const canPrintNotes = !!printableNotesOrigin && !meta?.frontmatter.hidden &&
    (!chapterBundle || chapterBundle.printableNotesPublished === true) && !!markdown?.trim() &&
    !/^(?:exercise|questions-|review-exercise|textbook(?:-|$)|explanation(?:-|$))/.test(currentTopicSlug) &&
    !/-(?:textbook|explanation)$/.test(currentTopicSlug);

  // Split markdown into bite-sized subtopics with question and example mapping
  const subtopics: SubtopicSection[] = useMemo(() => {
    if (propSubtopics && propSubtopics.length > 0) return propSubtopics;
    return splitMarkdownSubtopics(
      markdown ?? "",
      exerciseQuestions,
      examples,
      subject,
      explanationMarkdown,
      { grade, subject, module: categorySlug, lesson: currentTopicSlug },
    );
  }, [propSubtopics, markdown, exerciseQuestions, examples, subject, explanationMarkdown, grade, categorySlug, currentTopicSlug]);

  const [activeSubtopicIndex, setActiveSubtopicIndex] = useState(0);
  const [activeTopicSlug, setActiveTopicSlug] = useState<string>(currentTopicSlug);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [subtopicsDropdownOpen, setSubtopicsDropdownOpen] = useState(true);
  const [exerciseScope, setExerciseScope] = useState<"subtopic" | "all">("subtopic");
  const [exampleScope, setExampleScope] = useState<"subtopic" | "all">("subtopic");

  useEffect(() => {
    setActiveTopicSlug(currentTopicSlug);
    const subParam = getSearchParam("subtopic");
    if (subParam !== null) {
      const idx = parseInt(subParam, 10);
      if (!isNaN(idx) && idx >= 0 && idx < subtopics.length) {
        setActiveSubtopicIndex(idx);
        setSubtopicsDropdownOpen(true);
        return;
      }
    }
    setActiveSubtopicIndex(0);
    setSubtopicsDropdownOpen(true);

    // If user navigated directly to topic 2, 3, 4... scroll main container to that topic
    if (!guidedReader && chapterTopics && chapterTopics.length > 1 && chapterTopics[0].slug !== currentTopicSlug) {
      const t = setTimeout(() => {
        const el = document.getElementById(`chapter-topic-${currentTopicSlug}`);
        if (el && mainRef.current) {
          const mainRect = mainRef.current.getBoundingClientRect();
          const targetRect = el.getBoundingClientRect();
          const offset = targetRect.top - mainRect.top + mainRef.current.scrollTop - 16;
          mainRef.current.scrollTo({ top: Math.max(0, offset), behavior: "auto" });
        }
      }, 120);
      return () => clearTimeout(t);
    }
  }, [currentTopicSlug, subtopics.length, chapterTopics]);

  const handleSelectSubtopic = (index: number) => {
    setActiveSubtopicIndex(index);
    const sub = subtopics[index];
    if (sub && sub.id) {
      setActiveSectionId(sub.id);
      const el = document.getElementById(sub.id);
      if (el && mainRef.current) {
        const mainRect = mainRef.current.getBoundingClientRect();
        const targetRect = el.getBoundingClientRect();
        const currentScroll = mainRef.current.scrollTop;
        const targetOffset = targetRect.top - mainRect.top + currentScroll - 24;
        mainRef.current.scrollTo({
          top: Math.max(0, targetOffset),
          behavior: "smooth",
        });
        return;
      }
    }
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const currentSubtopic = subtopics[activeSubtopicIndex] ?? subtopics[0];

  const activeSubtopicQuestions = useMemo(() => {
    if (!exerciseQuestions || exerciseQuestions.length === 0) return [];
    if (exerciseScope === "all") return exerciseQuestions;
    if (!currentSubtopic || currentSubtopic.questionNumbers.length === 0) {
      return exerciseQuestions;
    }
    const filtered = exerciseQuestions.filter((q) =>
      currentSubtopic.questionNumbers.includes(q.number),
    );
    return filtered.length > 0 ? filtered : exerciseQuestions;
  }, [currentSubtopic, exerciseQuestions, exerciseScope]);

  useEffect(() => {
    const qParam = getSearchParam("q");
    if (qParam) {
      setExerciseScope("all");
      return;
    }
    setExerciseScope("subtopic");
    setExampleScope("subtopic");
    if (activeSubtopicQuestions && activeSubtopicQuestions.length > 0) {
      const firstQ = activeSubtopicQuestions[0];
      setActiveExerciseQuestionNum(firstQ.number);
      setActiveExercisePartLabel(firstQ.parts?.[0]?.label ?? null);
      setExpandedQuestionsMap({ [firstQ.number]: true });
    }
  }, [activeSubtopicIndex, currentTopicSlug]);

  const activeSubtopicExamples = useMemo(() => {
    if (!examples || examples.length === 0) return [];
    if (exampleScope === "all") return examples;
    if (!currentSubtopic || currentSubtopic.exampleIds.length === 0) {
      return examples;
    }
    const filtered = examples.filter((ex) =>
      currentSubtopic.exampleIds.includes(ex.id),
    );
    return filtered.length > 0 ? filtered : examples;
  }, [currentSubtopic, examples, exampleScope]);

  const hasLab = Boolean(
    currentSubtopic?.interactiveLabId ||
      subtopics.some((s) => Boolean(s.interactiveLabId)),
  );
  const hasExercises = Boolean(
    (exerciseQuestions && exerciseQuestions.length > 0) || exerciseMarkdown,
  );
  const hasExamples = Boolean(examples && examples.length > 0);
  const chapterPractice = useMemo(() => specialChapter5Guided ? collectChapter5Practice(chapterTopics) : null, [specialChapter5Guided, chapterTopics]);
  const generalPractice = useMemo(() => genericGuided ? collectAcademicCatalog(chapterTopics, chapterExercises) : null, [genericGuided, chapterTopics, chapterExercises]);
  const [genericPracticeGroup, setGenericPracticeGroup] = useState("examples");
  const displayedPracticeGroup = genericPracticeGroup === "examples" && !generalPractice?.examples.length ? generalPractice?.exercises[0]?.slug ?? "examples" : genericPracticeGroup;
  const [practiceGroup, setPracticeGroup] = useState<Chapter5PracticeGroup>("examples");
  const practiceCount = chapterPracticeCount ?? (generalPractice ? generalPractice.count : chapterPractice ? chapterPractice.count : (exerciseQuestions?.length ?? 0) + (examples?.length ?? 0));
  const hasPractice = chapterPracticeCount !== undefined ? chapterPracticeCount > 0 :
    generalPractice ? generalPractice.count > 0 : chapterPractice ? chapterPractice.count > 0 : hasExercises || hasExamples;

  const readTimeMinutes = useMemo(() => {
    if (subtopics.length > 1 && currentSubtopic) {
      return currentSubtopic.readTimeMinutes;
    }
    const wordCount = (markdown ?? "").split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.ceil(wordCount / 180));
  }, [markdown, subtopics, currentSubtopic]);

  // Single continuous scroll: render full markdown directly
  const fullTheoryMarkdown = useMemo(() => {
    return (markdown || "").trim();
  }, [markdown]);

  const subtopicTheoryMarkdown = fullTheoryMarkdown;
  const bookModeMarkdown = useMemo(
    () => extractBookModeMarkdown(subtopicTheoryMarkdown),
    [subtopicTheoryMarkdown],
  );

  const markdownHasExamples = useMemo(
    () => /#+\s+(?:Textbook\s+)?Examples?/i.test(markdown || ""),
    [markdown],
  );
  const markdownHasExercises = useMemo(
    () => /#+\s+(?:Complete\s+Solutions\s+to\s+)?(?:Review\s+)?Exercise/i.test(markdown || ""),
    [markdown],
  );

  const subtopicExplanationMarkdown = useMemo(() => {
    const raw = (explanationMarkdown || currentSubtopic?.explanationContent || "").trim();
    if (!raw) return "";
    return raw;
  }, [currentSubtopic, explanationMarkdown]);

  // Build Dynamic TOC based on activeTab
  const currentToc = useMemo((): TocItem[] => {
    if (activeTab === "unified") {
      if (specialChapter5Guided) {
        if (currentTopicSlug === "5-quick-revision") return extractToc(markdown);
        const supplementary = splitChapter5SupplementaryTheory(markdown);
        const outlineMarkdown = supplementary ? `${supplementary.before}\n### Extra understanding: equality\n\n${supplementary.after}` : markdown;
        const visibleTheory = splitChapter5ExampleCards(chapter5NumberedSubtopics(outlineMarkdown))
          .filter(block => block.kind === "markdown")
          .map(block => block.markdown)
          .join("\n")
          .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
        const flat = extractToc(visibleTheory).filter(item => !/^Key formulas$/i.test(item.text) && item.text.trim() !== "5.1 Rational Fraction" && item.text.trim() !== "Chapter 5 Quick Revision");
        const items: TocItem[] = [];
        for (const item of flat) {
          const parent = items.at(-1);
          if (parent && item.depth > parent.depth) {
            parent.children = [...(parent.children ?? []), item];
          } else {
            items.push({ ...item });
          }
        }
        if (supplementary) {
          const extra = { depth: 3, id: "extra-understanding-clearing-denominators", text: "Why clearing denominators works" };
          const examples = items.find(item => /^Worked examples$/i.test(item.text));
          if (examples) examples.children = [...(examples.children ?? []), extra];
          else items.push({ ...extra, depth: 2 });
        }
        if (explanationMarkdown) items.push({ depth: 2, id: "unified-explanation", text: currentTopicSlug === "5-1-partial-fractions-intro" ? "Where is partial fraction resolution used?" : "Deeper understanding (optional)" });
        items.push({ depth: 2, id: "unified-exercises", text: currentTopicSlug.startsWith("5-1-") || currentTopicSlug.startsWith("5-2-") ? "Exercise 5.1" : "Exercise 5.2" });
        return items;
      }
      const items: TocItem[] = [];
      const theoryToc = extractToc(extractExpandedGuideMarkdown(markdown));

      items.push(...theoryToc);

      const expl = currentSubtopic?.explanationContent || explanationMarkdown;
      if (expl) {
        items.push({
          depth: 2,
          id: "unified-explanation",
          text: "Visual Mechanics & Deep Dive",
          children: extractToc(expl),
        });
      }

      if (currentSubtopic?.interactiveLabId) {
        items.push({
          depth: 2,
          id: "unified-lab",
          text: "Virtual Simulation Lab",
        });
      }

      if (!markdownHasExamples && examples && examples.length > 0) {
        items.push({
          depth: 2,
          id: "unified-examples",
          text: `Worked Examples (${examples.length})`,
        });
      }

      if (!markdownHasExercises && hasExercises && !(genericGuided && exerciseSlug?.startsWith("questions-"))) {
        items.push({
          depth: 2,
          id: "unified-exercises",
          text: `Practice Exercises (${exerciseQuestions?.length ?? 0})`,
        });
      }

      return items;
    }

    if (activeTab === "theory") {
      return extractToc(bookModeMarkdown);
    }

    if (activeTab === "explanation") {
      const expl = currentSubtopic?.explanationContent || explanationMarkdown;
      return expl ? extractToc(expl) : [];
    }

    if (activeTab === "exercise") {
      if (generalPractice) {
        if (displayedPracticeGroup === "examples") return generalPractice.examples.map(ex => ({ depth: 2, id: "practice-example-" + ex.key, text: "Example " + ex.number }));
        return (generalPractice.exercises.find(item=>item.slug===displayedPracticeGroup)?.questions ?? []).map(q=>({depth:2,id:"practice-"+displayedPracticeGroup+"-q"+q.number,text:"Question "+q.number}));
      }
      if (chapterPractice) {
        if (practiceGroup === "examples") return chapterPractice.examples.map(block => ({ depth: 2, id: `practice-example-${block.number}`, text: `Example ${block.number}` }));
        const exercise = chapterPractice.exercises.find(item => item.slug === practiceGroup);
        return (exercise?.questions ?? []).map(q => ({ depth: 2, id: `practice-${practiceGroup}-q${q.number}`, text: `Question ${q.number}` }));
      }
      const qList = exerciseScope === "all" ? exerciseQuestions : activeSubtopicQuestions;
      if (qList && qList.length > 0) {
        return qList.map((q) => ({
          depth: 2,
          id: `question-${q.number}`,
          text: `Question ${q.number}: ${q.statement.slice(0, 36)}`,
          children:
            q.parts && q.parts.length > 0
              ? q.parts.map((p) => ({
                  depth: 3,
                  id: questionPartId(q.number, p.label),
                  text: `(${p.label})`,
                }))
              : undefined,
        }));
      }
      if (exerciseMarkdown) {
        return extractToc(exerciseMarkdown);
      }
      return [];
    }

    if (activeTab === "examples") {
      const exList = activeSubtopicExamples;
      if (exList && exList.length > 0) {
        return exList.map((ex) => ({
          depth: 2,
          id: ex.id,
          text: ex.title,
        }));
      }
      return [];
    }

    if (activeTab === "lab") {
      return [{ depth: 2, id: "simulation-lab", text: "Interactive STEM Simulation" }];
    }

    if (activeTab === "lecture") {
      return [{ depth: 2, id: "lecture-player", text: "Video Walkthrough" }];
    }

    if (activeTab === "textbook" && textbookMarkdown) {
      return extractToc(textbookMarkdown);
    }

    return [];
  }, [
    activeTab,
    guidedReader,
    chapterPractice,
    generalPractice,
    displayedPracticeGroup,
    specialChapter5Guided,
    genericGuided,
    exerciseSlug,
    practiceGroup,
    currentTopicSlug,
    markdown,
    bookModeMarkdown,
    explanationMarkdown,
    exerciseScope,
    exerciseQuestions,
    activeSubtopicQuestions,
    exerciseMarkdown,
    examples,
    activeSubtopicExamples,
    markdownHasExamples,
    markdownHasExercises,
    textbookMarkdown,
    currentSubtopic,
    hasExercises,
  ]);

  const [activeTocId, setActiveTocId] = useState<string | null>(
    () => guidedReader ? null : currentToc[0]?.id ?? null,
  );

  const activeOutlineGroup = currentToc.find(item => item.id === activeTocId || item.children?.some(child => child.id === activeTocId))?.id ?? null;
  const [manualOutlineGroup, setManualOutlineGroup] = useState<{ anchor: string | null; open: string | null } | null>(null);
  const openOutlineGroup = manualOutlineGroup?.anchor === activeOutlineGroup ? manualOutlineGroup.open : activeOutlineGroup;

  useEffect(() => {
    setManualOutlineGroup(null);
  }, [activeOutlineGroup, currentToc]);

  useEffect(() => {
    setActiveTocId(guidedReader && activeTab === "unified" ? null : currentToc[0]?.id ?? null);
  }, [activeTab, currentToc, guidedReader]);

  // Sidebar curriculum topics (filtering out redundant standalone exercise files when their theory counterpart exists)
  const effectiveSideNavItems: SideNavItem[] = useMemo(() => {
    if (sideNavItems && sideNavItems.length > 0) return sideNavItems;

    const isExerciseSlug = (slug: string) =>
      slug.startsWith("exercise-") ||
      slug.startsWith("exercise") ||
      slug.startsWith("review-exercise") ||
      slug.startsWith("questions-");

    const hasTheoryTopics = topicsInCategory.some(
      (t) =>
        !isExerciseSlug(t.slug) &&
        t.slug !== "explanation" &&
        !t.slug.endsWith("-explanation") &&
        !t.slug.startsWith("explanation-") &&
        t.slug !== "textbook" &&
        !t.slug.endsWith("-textbook") &&
        (t.frontmatter as any)?.hidden !== true
    );

    const sorted = [...topicsInCategory].sort((a, b) => {
      const aOrder = a.frontmatter.order;
      const bOrder = b.frontmatter.order;
      if (typeof aOrder === "number" || typeof bOrder === "number") {
        return (aOrder ?? 1e9) - (bOrder ?? 1e9);
      }
      const aTitle = a.frontmatter.title || a.slug;
      const bTitle = b.frontmatter.title || b.slug;
      return aTitle.localeCompare(bTitle);
    });

    // Filter out auxiliary explanation/hidden items and redundant exercises
    const filtered = sorted.filter((t) => {
      if (
        t.slug === "explanation" ||
        t.slug.endsWith("-explanation") ||
        t.slug.startsWith("explanation-") ||
        t.slug === "textbook" ||
        t.slug.endsWith("-textbook") ||
        (t.frontmatter as any)?.hidden === true
      ) {
        return false;
      }

      // If the module has theory lessons, keep the sidebar dedicated to theory lessons;
      // exercises are accessed through the top "Exercises" tab like Chapter 1.
      if (hasTheoryTopics && isExerciseSlug(t.slug)) {
        return false;
      }

      return true;
    });

    return filtered.map((t) => ({
      label: t.frontmatter.title ?? t.slug,
      href: `${baseHref}/${categorySlug}/${t.slug}`,
      active: t.slug === currentTopicSlug,
    }));
  }, [sideNavItems, topicsInCategory, baseHref, categorySlug, currentTopicSlug]);

  const currentNavIdx = effectiveSideNavItems.findIndex((t) => t.active);
  const prevNav = currentNavIdx > 0 ? effectiveSideNavItems[currentNavIdx - 1] : undefined;
  const nextNav =
    currentNavIdx >= 0 && currentNavIdx < effectiveSideNavItems.length - 1
      ? effectiveSideNavItems[currentNavIdx + 1]
      : undefined;

  const subjectIndexHref = baseHref;

  // Restore saved preferences
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("academy_reader_theme") as ReaderTheme;
      if (savedTheme === "sepia") {
        setTheme("sepia");
      } else if (resolvedTheme === "dark") {
        setTheme("midnight");
      } else if (savedTheme === "midnight") {
        setTheme("midnight");
      } else {
        setTheme("paper");
      }
      const savedFont = localStorage.getItem("academy_reader_font_size") as ReaderFontSize;
      if (savedFont === "compact" || savedFont === "normal" || savedFont === "large") {
        setFontSize(savedFont);
      }
      const savedCompleted = localStorage.getItem("academy_completed_lessons");
      if (savedCompleted) {
        setCompletedMap(JSON.parse(savedCompleted));
      }
      const savedNav = localStorage.getItem(specialChapter5Guided ? "academy_chapter5_left_nav_open" : genericGuided ? (trackReader ? "academy_ai_ml_left_nav_open" : "academy_academic_left_nav_open") : "academy_left_nav_open");
      if (embeddedDashboard) {
        setLeftNavOpen(false);
      } else if (guidedReader) {
        setLeftNavOpen(window.innerWidth >= 1024 && savedNav !== "false");
      } else if (savedNav !== null) {
        const val = savedNav === "true";
        cachedAcademyLeftNavOpen = val;
        setLeftNavOpen(val);
      } else if (window.innerWidth < 1024) {
        cachedAcademyLeftNavOpen = false;
        setLeftNavOpen(false);
      }
    } catch {}
  }, []);

  const updateTheme = (newTheme: ReaderTheme) => {
    setTheme(newTheme);
    try {
      localStorage.setItem("academy_reader_theme", newTheme);
    } catch {}
  };

  const updateFontSize = (newSize: ReaderFontSize) => {
    setFontSize(newSize);
    try {
      localStorage.setItem("academy_reader_font_size", newSize);
    } catch {}
  };

  // Close appearance popup on outside click
  useEffect(() => {
    if (!appearanceOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (appearanceRef.current && !appearanceRef.current.contains(target)) {
        setAppearanceOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [appearanceOpen]);

  // Track scroll progress on main content pane via direct DOM ref (zero React re-renders)
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const maxScroll = el.scrollHeight - el.clientHeight;
      const pct =
        maxScroll > 0
          ? Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100))
          : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${pct}%`;
      }
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    updateProgress();
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Keyboard escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        updateLeftNavOpen(false);
        setRightTocOpen(false);
        setAppearanceOpen(false);
        setZenMode(false);
        setTextbookOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // High-performance 60fps Scrollspy using requestAnimationFrame on main content pane
  useEffect(() => {
    if (guidedReader && activeTab === "unified") return;
    const el = mainRef.current;
    if (!el) return;

    let ticking = false;

    const commitScrollSpy = (
      topicSlug: string | null,
      subIdx: number,
      sectionId: string | null,
    ) => {
      if (topicSlug !== null && lastTopicSlugRef.current !== topicSlug) {
        lastTopicSlugRef.current = topicSlug;
        setActiveTopicSlug(topicSlug);
      }
      if (lastSubIdxRef.current !== subIdx) {
        lastSubIdxRef.current = subIdx;
        setActiveSubtopicIndex(subIdx);
      }
      if (sectionId && lastSectionIdRef.current !== sectionId) {
        lastSectionIdRef.current = sectionId;
        setActiveSectionId(sectionId);
      }
    };

    const onScrollSpy = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          if (!el) return;
          const containerTop = el.getBoundingClientRect().top;
          const isBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60;

          if (activeTab === "unified" && chapterTopics && chapterTopics.length > 0) {
            if (isBottom) {
              const lastTopic = chapterTopics[chapterTopics.length - 1];
              const lastSubIdx = Math.max(0, lastTopic.subtopics.length - 1);
              const lastSub = lastTopic.subtopics[lastSubIdx];
              commitScrollSpy(lastTopic.slug, lastSubIdx, lastSub?.id ?? null);
              ticking = false;
              return;
            }

            let bestTopic = chapterTopics[0];
            let bestTopicTop = -Infinity;

            for (const ct of chapterTopics) {
              const secEl = document.getElementById(`chapter-topic-${ct.slug}`);
              if (secEl) {
                const relTop = secEl.getBoundingClientRect().top - containerTop;
                if (relTop <= 140 && relTop > bestTopicTop) {
                  bestTopicTop = relTop;
                  bestTopic = ct;
                }
              }
            }

            if (bestTopic) {
              const topicContainer = document.getElementById(`chapter-topic-${bestTopic.slug}`);
              let bestIdx = 0;
              let bestId = bestTopic.subtopics[0]?.id || null;
              let bestTop = -Infinity;

              for (let i = 0; i < bestTopic.subtopics.length; i++) {
                const sub = bestTopic.subtopics[i];
                const headingEl =
                  topicContainer?.querySelector(`[id="${sub.id}"]`) ??
                  document.getElementById(sub.id);
                if (headingEl) {
                  const relativeTop = headingEl.getBoundingClientRect().top - containerTop;
                  if (relativeTop <= 140 && relativeTop > bestTop) {
                    bestTop = relativeTop;
                    bestIdx = i;
                    bestId = sub.id;
                  }
                }
              }

              commitScrollSpy(bestTopic.slug, bestIdx, bestId);
            }

            ticking = false;
            return;
          }

          if (subtopics.length === 0) {
            ticking = false;
            return;
          }

          if (isBottom) {
            const lastIdx = subtopics.length - 1;
            commitScrollSpy(null, lastIdx, subtopics[lastIdx]?.id ?? null);
            ticking = false;
            return;
          }

          let bestIdx = 0;
          let bestId = subtopics[0]?.id || null;
          let bestTop = -Infinity;

          for (let i = 0; i < subtopics.length; i++) {
            const sub = subtopics[i];
            const headingEl = document.getElementById(sub.id);
            if (headingEl) {
              const relativeTop = headingEl.getBoundingClientRect().top - containerTop;
              if (relativeTop <= 140 && relativeTop > bestTop) {
                bestTop = relativeTop;
                bestIdx = i;
                bestId = sub.id;
              }
            }
          }

          commitScrollSpy(null, bestIdx, bestId);
          ticking = false;
        });
        ticking = true;
      }
    };

    el.addEventListener("scroll", onScrollSpy, { passive: true });
    const t = setTimeout(onScrollSpy, 150);
    return () => {
      el.removeEventListener("scroll", onScrollSpy);
      clearTimeout(t);
    };
  }, [subtopics, chapterTopics, activeTab, guidedReader]);

  // TOC active intersection tracking
  useEffect(() => {
    if (currentToc.length === 0) return;

    const flatToc = flattenToc(currentToc);
    if (guidedReader && activeTab === "unified") {
      const root = mainRef.current;
      if (!root) return;
      let frame = 0;
      const update = () => {
        frame = 0;
        const threshold = root.getBoundingClientRect().top + 100;
        let active: string | null = null;
        let best = -Infinity;
        for (const item of flatToc) {
          const el = document.getElementById(item.id);
          if (!el || !el.getClientRects().length) continue;
          const top = el.getBoundingClientRect().top;
          if (top <= threshold && top >= best) { best = top; active = item.id; }
        }
        setActiveTocId(active);
      };
      const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
      root.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      const resize = new ResizeObserver(schedule);
      for (const el of Array.from(root.children)) resize.observe(el);
      schedule();
      const initial = window.setTimeout(schedule, 400);
      return () => {
        root.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        clearTimeout(initial);
        resize.disconnect();
        if (frame) cancelAnimationFrame(frame);
      };
    }
    const depthById = new Map(flatToc.map((t) => [t.id, t.depth]));
    const els = flatToc
      .map((t) => document.getElementById(t.id))
      .filter((el): el is HTMLElement => !!el);
    if (els.length === 0) return;

    const scrollRoot = mainRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length === 0) return;

        const withTop = visible
          .map((e) => ({
            id: (e.target as HTMLElement).id,
            top: e.boundingClientRect.top,
            depth: depthById.get((e.target as HTMLElement).id) ?? 0,
          }))
          .filter((e) => !!e.id);
        if (withTop.length === 0) return;

        const below = withTop
          .filter((e) => e.top >= 0)
          .sort((a, b) => b.depth - a.depth || a.top - b.top);
        const best =
          below[0] ??
          withTop.sort((a, b) => b.depth - a.depth || b.top - a.top)[0] ??
          null;
        if (best?.id) setActiveTocId(best.id);
      },
      {
        root: scrollRoot,
        threshold: [0],
        rootMargin: "0px 0px -70% 0px",
      },
    );

    for (const el of els) observer.observe(el);

    return () => observer.disconnect();
  }, [currentToc, activeTab, guidedReader]);

  const scrollToSection = (id: string) => {
    setManualOutlineGroup(null);
    setActiveTocId(id);
    const target = document.getElementById(id);
    if (target && mainRef.current) {
      const root = mainRef.current;
      const jump = () => {
        const targetOffset = target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - 24;
        root.scrollTo({ top: Math.max(0, targetOffset), behavior: guidedReader && activeTab === "unified" ? "instant" : "smooth" });
      };
      // A direct jump avoids activating intermediate outline groups along a lengthy smooth scroll.
      jump();
    }
  };

  const compactChapterOutline = guidedReader && (activeTab === "unified" || activeTab === "exercise" || activeTab === "lecture");
  const prominentReaderSidebars = !chapter5Academic && (activeTab === "unified" || activeTab === "theory" || activeTab === "explanation" || genericGuided && (activeTab === "exercise" || activeTab === "lecture"));
  const readerSidebarTint = prominentReaderSidebars ? readingStyles.readerSidebarTint : "";
  const renderChapterLinks = () => effectiveSideNavItems.map(item => {
                const slug = item.href.split("/").pop() || "";
                const numberAndTitle = String(item.label).match(/^(\d+(?:\.\d+)+)\s*[:.–—-]?\s*(.*)$/);
                const slugNumber = slug.match(/^(\d+(?:-\d+)+)(?=-[a-z]|$)/i)?.[1]?.replace(/-/g, ".") ?? "";
                const label: [string,string] = genericGuided ? [numberAndTitle?.[1] ?? slugNumber,numberAndTitle?.[2] || item.label] : ({
                  "5-1-partial-fractions-intro": ["5.1", "Introduction & Case I"],
                  "5-2-repeated-linear-factors": ["5.2", "Repeated linear factors"],
                  "5-3-irreducible-quadratic-factors": ["5.3", "Irreducible quadratics"],
                  "5-4-repeated-quadratic-factors": ["5.4", "Repeated quadratics"],
                  "5-quick-revision": ["", "Quick Revision"],
                } as Record<string, [string, string]>)[slug] ?? ["", item.label];
                const active = !!item.active;
                return (
                  <Link key={item.href} href={item.href} prefetch={false}
                    aria-current={active ? "page" : undefined}
                    onClick={e => {
                      if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && changeChapterSection(slug, item.href)) e.preventDefault();
                      else if (embeddedDashboard || window.innerWidth < 1024) updateLeftNavOpen(false);
                    }}
                    className={`${readingStyles.simpleChapterLink} ${active ? readingStyles.simpleChapterLinkActive : ""}`}>
                    <span className={readingStyles.chapterNumber}>{label[0]}</span>
                    <span>{renderNavLabel(label[1])}</span>
                  </Link>
                );
              });
  const renderCompactOutline = (className: string) => activeTab === "exercise" && (chapterPractice || generalPractice) ? (
    <aside aria-label="Practice question shortcuts" className={`${className} ${readerSidebarTint} [overflow-anchor:none] border rounded-md shrink-0 self-start ${theme === "midnight" ? "border-slate-700 bg-[#212529] text-slate-300" : theme === "sepia" ? "border-[#e5d8be] bg-[#fbf7ee] text-slate-700" : "border-slate-200 bg-white text-slate-600"}`}>
      <div data-reader-sidebar-heading className="border-b border-current/10 px-3 py-2 text-[11px] font-semibold tracking-wide">{(generalPractice ? displayedPracticeGroup : practiceGroup) === "examples" ? "Jump to example" : "Jump to question"}</div>
      <nav aria-label="Numbered shortcuts" className="grid grid-cols-5 gap-1.5 p-3">
        {currentToc.map(item => <button key={item.id} type="button" aria-label={item.text} aria-current={activeTocId === item.id ? "location" : undefined} onClick={() => scrollToSection(item.id)} className={`aspect-square rounded border text-xs font-semibold transition-colors ${activeTocId === item.id ? "border-teal-600 bg-teal-50 text-teal-800 dark:bg-teal-900/30 dark:text-teal-200" : "border-current/15 hover:border-teal-500 hover:text-teal-700"}`}>{item.text.split(" ").at(-1)}</button>)}
      </nav>
    </aside>
  ) : (
    <aside aria-label="Current section outline" className={`${className} ${readerSidebarTint} [overflow-anchor:none] border rounded-md shrink-0 self-start ${theme === "midnight" ? "border-slate-700 bg-[#212529] text-slate-300" : theme === "sepia" ? "border-[#e5d8be] bg-[#fbf7ee] text-slate-700" : "border-slate-200 bg-white text-slate-600"}`}>
      <div data-reader-sidebar-heading className="border-b border-current/10 px-3 py-2 text-[11px] font-semibold tracking-wide">In this section</div>
      <nav aria-label="Internal topics" className="max-h-[360px] overflow-y-auto px-2 py-1.5">
        {currentToc.map(item => {
          const children = item.children ?? [];
          const expanded = children.length > 0 && item.id === openOutlineGroup;
          const selected = item.id === activeOutlineGroup;
          const label = item.id === "introduction-partial-fractions-conditional-equation-vs-identity" ? "Introduction" :
            item.id === "rational-fraction-proper-511-improper-512-equal-polynomials" ? "5.1 Rational Fractions" : item.text;
          return (
            <div key={item.id} data-outline-group={item.id}>
              <div data-sidebar-active={selected || undefined} className={`flex items-start gap-1 border-l-2 ${selected ? "border-teal-600 text-teal-700 dark:text-teal-300" : "border-transparent"}`}>
                <a href={`#${item.id}`} aria-current={item.id === activeTocId ? "location" : undefined}
                  onClick={e => { e.preventDefault(); scrollToSection(item.id); }}
                  className="min-w-0 flex-1 block py-1.5 pl-1.5 pr-1 text-[11px] leading-snug font-semibold hover:text-teal-700 dark:hover:text-teal-300">
                  {renderNavLabel(label)}
                </a>
                {children.length ? <button type="button" aria-label={`${expanded ? "Collapse" : "Expand"} ${label}`} aria-expanded={expanded}
                  className="shrink-0 flex items-center justify-center w-6 h-7 cursor-pointer hover:text-teal-700 dark:hover:text-teal-300"
                  onClick={() => setManualOutlineGroup({ anchor: activeOutlineGroup, open: expanded ? null : item.id })}>
                  <svg className={expanded ? "rotate-180" : ""} width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button> : null}
              </div>
              {expanded ? <div className="ml-2 pb-1">
                {children.map(child => <a key={child.id} href={`#${child.id}`} aria-current={activeTocId === child.id ? "location" : undefined}
                  onClick={e => { e.preventDefault(); scrollToSection(child.id); }}
                  className={`block border-l-2 py-1.5 pl-2 pr-1 text-[11px] leading-snug ${activeTocId === child.id ? "border-teal-600 text-teal-700 dark:text-teal-300 font-semibold" : "border-transparent hover:text-teal-700 dark:hover:text-teal-300"}`}>
                  {renderNavLabel(child.text)}
                </a>)}
              </div> : null}
            </div>
          );
        })}
      </nav>
    </aside>
  );

  const effectiveBackLabel =
    propBackLabel?.trim() ||
    sideNavTitle?.trim() ||
    `${subjectDisplayName(subject)} (${gradeLabel})`;
  const effectiveBackHref = backHref || subjectIndexHref;

  const tabs: Array<{
    id: AcademyReaderTab;
    label: string;
    icon: string;
    count?: number;
    disabled?: boolean;
  }> = [
    { id: "unified", label: guidedReader ? "Lesson Guide" : "Full Guide", icon: "menu_book" },
    {
      id: "exercise" as AcademyReaderTab,
      label: "Practice",
      icon: "edit_note",
      disabled: !hasPractice,
      count: hasPractice && practiceCount > 0 ? practiceCount : undefined,
    },
    {
      id: "lecture" as AcademyReaderTab,
      label: guidedReader ? "Video Lessons" : "Lecture",
      icon: "smart_display",
      disabled: !guidedReader && !video,
    },
  ];

  const unifiedChapterContent = useMemo(() => {
    if (guidedReader || !chapterTopics || chapterTopics.length === 0) return null;
    const shownExercises = new Set<string>();
    if (markdownHasExercises && exerciseSlug) {
      shownExercises.add(exerciseSlug);
    }
    return chapterTopics.map((topic, tIdx) => {
      const tHasExercisesInMd =
        /#+\s+(?:Complete\s+Solutions\s+to\s+)?(?:Review\s+)?Exercise/i.test(
          topic.markdown || "",
        );
      const shouldShowTopicExercise =
        tIdx > 0 &&
        !tHasExercisesInMd &&
        topic.exerciseSlug &&
        !shownExercises.has(topic.exerciseSlug) &&
        ((topic.exerciseQuestions && topic.exerciseQuestions.length > 0) ||
          !!topic.exerciseMarkdown);

      if (topic.exerciseSlug && (tHasExercisesInMd || shouldShowTopicExercise)) {
        shownExercises.add(topic.exerciseSlug);
      }

      return (
        <section
          key={topic.slug}
          id={`chapter-topic-${topic.slug}`}
          className="scroll-mt-6 space-y-6"
        >
          {tIdx > 0 ? (
            <div className="pt-8 pb-4 border-t-2 border-[#e1e1e2] dark:border-[#2d3238]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2780e3] dark:text-[#6ea8fe] mb-1">
                Section {String(tIdx + 1).padStart(2, "0")} of {chapterTopics.length}
              </div>
              <h1 className="text-[2rem] font-normal text-[#373a3c] dark:text-[#f8f9fa] leading-[1.2] m-0">
                {renderNavLabel(topic.title)}
              </h1>
              {topic.description ? (
                <p className="mt-1.5 text-[1.05rem] font-light text-[#6c757d] dark:text-[#adb5bd] leading-[1.5]">
                  {topic.description}
                </p>
              ) : null}
            </div>
          ) : null}

          <article className="quarto-cosmo-article w-full max-w-none break-words">
            <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"}
              markdown={extractExpandedGuideMarkdown(topic.markdown)}
              hideSimulations={false}
            />
          </article>

          {shouldShowTopicExercise ? (
            <div className="pt-6 border-t border-[#e1e1e2] dark:border-[#2d3238] space-y-4">
              <div className="flex items-center gap-2 pb-1">
                <span className="flex h-7 w-7 items-center justify-center rounded bg-[#e9f2fc] text-[#2780e3]">
                  <span className="material-symbols-outlined text-[18px]">edit_note</span>
                </span>
                <h2 className="text-lg font-semibold text-[#373a3c] dark:text-white">
                  {normalizeExerciseTitle(topic.exerciseSlug || "Practice Exercises")}
                </h2>
              </div>
              {topic.exerciseQuestions && topic.exerciseQuestions.length > 0 ? (
                <ExerciseQuestionList
                  grade={grade}
                  subject={subject}
                  module={categorySlug}
                  lesson={topic.slug}
                  exerciseSlug={topic.exerciseSlug || undefined}
                  questions={topic.exerciseQuestions}
                />
              ) : topic.exerciseMarkdown ? (
                <article className="quarto-cosmo-article w-full max-w-none break-words">
                  <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={topic.exerciseMarkdown} />
                </article>
              ) : null}
            </div>
          ) : null}
        </section>
      );
    });
  }, [chapterTopics, markdownHasExercises, exerciseSlug, grade, subject, categorySlug, guidedReader]);

  return (
    <div
      className={`flex ${embeddedDashboard ? "h-full min-h-0 relative" : "h-screen"} flex-col overflow-hidden reader-theme-${theme} ${
        theme === "sepia"
          ? "bg-[#fbf7ee] text-[#292524]"
          : theme === "midnight"
            ? "bg-[#212529] text-neutral-100"
            : "bg-white text-[#373a3c]"
      }`}
    >
      {canPrintNotes && notesPreviewOpen && <PrintableNotesDialog
        key={currentTopicSlug}
        title={displayTitle}
        gradeLabel={grade.replace(/\D/g, "")}
        subject={subjectDisplayName(subject)}
        chapter={chapterNavigation ? `Chapter ${chapterNavigation.current.number}: ${chapterNavigation.current.title}` :
          `${chapter5Academic ? "Chapter 5: " : ""}${titleFromSlug(categorySlug)}`}
        sourceUrl={`${printableNotesOrigin}${embeddedDashboard ? `/academy/${grade}/${subject}` : baseHref}/${categorySlug}/${currentTopicSlug}`}
        chapterUrl={`${printableNotesOrigin}${embeddedDashboard ? `/academy/${grade}/${subject}` : baseHref}/${categorySlug}`}
        markdown={markdown}
        explanationMarkdown={explanationMarkdown}
        examples={examples}
        chapter5={chapter5Academic}
        onClose={() => setNotesPreviewOpen(false)}
      />}
      {/* Reader Top Header Bar */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md shrink-0 w-full transition-colors ${guidedReader ? readingStyles.quietReaderToolbar : ""} ${
          zenMode ? "hidden" : ""
        } ${
          theme === "sepia"
            ? "border-[#e5d8be] bg-[#fbf7ee]/95"
            : theme === "midnight"
              ? "border-[#1F1F1F] bg-[#000000]/95 text-neutral-200"
              : "border-slate-200 bg-white/95 text-slate-800"
        }`}
      >
        {/* Scroll Reading Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-slate-100/70 overflow-hidden pointer-events-none">
          <div
            ref={progressBarRef}
            data-reader-progress
            className="h-full bg-gradient-to-r from-[#0F172A] via-[#00D2B4] to-[#00D2B4]"
            style={{ width: "0%" }}
          />
        </div>

        <div className={`relative flex h-14 w-full items-center justify-between px-3 sm:px-4 lg:px-6 ${embeddedDashboard ? "gap-2" : ""}`}>
          {/* Left Brand + Lessons Drawer Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 z-10">
            {!embeddedDashboard && <Link
              href="/"
              className="flex shrink-0 items-center text-indigo-800 hover:opacity-80 transition-opacity"
              aria-label="Home"
            >
              <Image
                src={logo}
                alt="Theory of Intelligence"
                width={34}
                height={34}
                className="h-8 w-8 object-contain"
                priority
              />
            </Link>}
            <Link
              href={subjectIndexHref} prefetch={false}
              data-reader-toolbar-control
              aria-label={`Back to chapters: ${subjectDisplayName(subject)} (${gradeLabel})`}
              title={`Back to chapters: ${subjectDisplayName(subject)} (${gradeLabel})`}
              className="inline-flex h-8 w-8 xl:w-auto xl:px-2 xl:gap-1 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#121212] text-slate-700 dark:text-neutral-300 hover:border-slate-400 hover:text-[#0F172A] hover:bg-slate-50 dark:hover:bg-[#1C1C1C] dark:hover:text-white transition-colors shadow-2xs"
            >
              {embeddedDashboard ? <ArrowLeft size={17} aria-hidden="true" /> : <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_back</span>}<span className="hidden xl:inline text-xs font-semibold whitespace-nowrap">Back to chapters</span>
            </Link>
            {(embeddedDashboard || !(guidedReader && activeTab === "lecture")) && <><div className="h-4 w-px bg-slate-200 dark:bg-neutral-800" aria-hidden="true" />
            <button
              type="button"
              onClick={() => nativeDesktopContents ? setNativeDesktopContentsOpen(v => !v) : updateLeftNavOpen(v => !v)}
              data-reader-toolbar-control
              aria-pressed={lessonDrawerOpen}
              aria-expanded={embeddedDashboard ? lessonDrawerOpen : undefined}
              aria-controls={embeddedDashboard ? (nativeDesktopContents && compactChapterOutline && !hasRightSplitPane && activeTab !== "lecture" ? "dashboard-reader-chapter-contents" : "dashboard-reader-lessons") : undefined}
              data-dashboard-reader-lessons-toggle={embeddedDashboard || undefined}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all shadow-2xs shrink-0 cursor-pointer ${
                lessonDrawerOpen
                  ? "border-slate-400 bg-slate-100 text-[#0F172A] dark:border-neutral-700 dark:bg-[#1C1C1C] dark:text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50 dark:border-neutral-800 dark:bg-[#121212] dark:text-neutral-300 dark:hover:bg-[#1C1C1C]"
              }`}
              aria-label={lessonDrawerOpen ? "Close lessons drawer" : "Open lessons drawer"}
            >
              {embeddedDashboard ? <Menu size={17} aria-hidden="true" /> : <span className="material-symbols-outlined text-[16px] text-slate-500">menu</span>}
              <span>Lessons</span>
            </button></>}
          </div>

          {/* Center Segmented Reader Tabs (Desktop xl+) */}
          <div className={`${embeddedDashboard ? "hidden" : "hidden xl:flex"} items-center justify-center min-w-0 flex-1 px-3`}>
            <nav
              className="flex items-center gap-1 rounded-xl bg-slate-100/90 dark:bg-[#121212] p-1 border border-slate-200/80 dark:border-[#222222] shrink-0 shadow-2xs pointer-events-auto max-w-full overflow-x-auto scrollbar-none"
              aria-label="Learning modes"
            >
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    disabled={tab.disabled}
                    aria-pressed={active}
                    onClick={() => {
                      if (!tab.disabled) switchReaderMode(tab.id);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 2xl:px-3 py-1 text-xs font-semibold transition-all shrink-0 ${
                      tab.disabled
                        ? "opacity-40 cursor-not-allowed text-slate-400 dark:text-neutral-600"
                        : active
                          ? "bg-[#0F172A] dark:bg-[#1C1C1C] text-white dark:text-[#00D2B4] shadow-2xs font-bold border border-[#0F172A] dark:border-[#2E2E2E] cursor-pointer"
                          : "text-slate-600 dark:text-neutral-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#18181B] cursor-pointer"
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[15px] ${
                        active ? "text-[#00D2B4]" : "text-slate-500"
                      }`}
                      style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                    {tab.count !== undefined && tab.count > 0 ? (
                      <span
                        data-reader-mode-count
                        className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                          active
                            ? "bg-white/20 text-[#00D2B4]"
                            : "bg-slate-200/80 text-slate-600 dark:bg-neutral-800 dark:text-neutral-300"
                        }`}
                      >
                        {tab.count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 shrink-0 z-10">
            {canPrintNotes && <button
              type="button"
              onClick={() => setNotesPreviewOpen(true)}
              aria-label="Print or save lesson notes as PDF"
              title="Print or save lesson notes as PDF"
              data-reader-toolbar-control
              data-print-notes-trigger
              className="inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg border border-teal-200 bg-white px-2 text-xs font-semibold text-teal-800 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-teal-600 dark:border-teal-900 dark:bg-[#121212] dark:text-teal-300 dark:hover:bg-[#18312f]"
            >
              <FileDown size={17} className="hidden 2xl:inline-block" aria-hidden="true" />
              <span className="2xl:hidden" aria-hidden="true">PDF</span>
              <span className="hidden 2xl:inline whitespace-nowrap">Print / Save PDF</span>
            </button>}
            {/* Global Light/Night 1-Click Toggle */}
            <ThemeToggle className={`!h-8 !w-8 !rounded-lg ${guidedReader ? readingStyles.quietToolbarIcon : ""}`} />

            {/* Reading Appearance Popover */}
            <div ref={appearanceRef} className="relative">
              <button
                type="button"
                onClick={() => setAppearanceOpen((v) => !v)}
                data-reader-toolbar-control
                aria-expanded={appearanceOpen}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition-all shadow-2xs cursor-pointer ${
                  appearanceOpen
                    ? "border-slate-400 bg-slate-100 text-[#0F172A]"
                    : theme === "midnight"
                      ? "border-[#1e293b] bg-[#111827] text-slate-200 hover:border-slate-500"
                      : theme === "sepia"
                        ? "border-[#e5d8be] bg-[#f5eedc] text-[#292524] hover:border-amber-400"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
                }`}
                title="Reading Display & Theme"
                aria-label="Reading appearance settings"
              >
                {embeddedDashboard ? <Palette size={17} aria-hidden="true" /> : <span className="material-symbols-outlined text-[17px]">
                  {theme === "midnight"
                    ? "dark_mode"
                    : theme === "sepia"
                      ? "auto_stories"
                      : "palette"}
                </span>}
              </button>

              {appearanceOpen ? (
                <div
                  onMouseDown={(e) => e.stopPropagation()}
                  className={`absolute right-0 top-full mt-1.5 z-50 w-52 rounded-xl border p-2.5 shadow-xl ${
                    theme === "midnight"
                      ? "border-[#1e293b] bg-[#111827] text-slate-200 shadow-black/60"
                      : theme === "sepia"
                        ? "border-[#e5d8be] bg-[#f5eedc] text-[#292524] shadow-amber-950/20"
                        : "border-slate-200 bg-white text-slate-800 shadow-slate-200/90"
                  }`}
                >
                  <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Reading Theme
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 mb-3">
                    {(
                      [
                        { id: "paper", label: "Paper", icon: "light_mode", bg: "bg-white border-slate-200" },
                        { id: "sepia", label: "Sepia", icon: "auto_stories", bg: "bg-[#f5eedc] border-[#e5d8be]" },
                        { id: "midnight", label: "Dark", icon: "dark_mode", bg: "bg-[#090d16] text-white border-slate-700" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateTheme(item.id)}
                        className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${item.bg} ${
                          theme === item.id
                            ? "ring-2 ring-[#00D2B4] font-bold shadow-2xs"
                            : "opacity-75 hover:opacity-100"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px] mb-0.5">{item.icon}</span>
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    Text Scale
                  </div>
                  <div className="grid grid-cols-3 gap-1 mb-3">
                    {(
                      [
                        { id: "compact", label: "Small" },
                        { id: "normal", label: "Default" },
                        { id: "large", label: "Large" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateFontSize(item.id)}
                        className={`py-1.5 rounded-md text-[11px] font-semibold text-center transition-all cursor-pointer ${
                          fontSize === item.id
                            ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    Focus Mode
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAppearanceOpen(false);
                      if (nativeFocus) dashboardFocus.setMode("focused");
                      else setZenMode(true);
                    }}
                    className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                      theme === "midnight"
                        ? "bg-slate-800 text-slate-200 hover:bg-slate-700"
                        : theme === "sepia"
                          ? "bg-[#eedcb4] text-amber-950 hover:bg-[#e6d0a4]"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-[#0F172A]"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">center_focus_strong</span>
                    <span>{nativeFocus ? "Focus reading" : "Enter Zen Mode"}</span>
                  </button>
                </div>
              ) : null}
            </div>

            {/* Zen Focus Mode Button */}
            <button
              type="button"
              onClick={() => nativeFocus ? dashboardFocus.setMode(dashboardFocus.active ? "visible" : "focused") : setZenMode(true)}
              title={nativeFocus ? (dashboardFocus.active ? "Show navigation" : "Focus mode") : "Zen Focus Mode"}
              data-reader-toolbar-control
              data-dashboard-reader-focus-toggle={nativeFocus || undefined}
              aria-pressed={nativeFocus ? dashboardFocus.active : undefined}
              aria-label={nativeFocus ? (dashboardFocus.active ? "Show navigation" : "Focus mode") : "Zen Focus Mode"}
              className={`${nativeFocus ? "order-first sm:order-none inline-flex w-9 px-0 min-[380px]:w-auto min-[380px]:gap-1 min-[380px]:px-1.5 sm:px-2" : "hidden sm:inline-flex w-8"} h-8 items-center justify-center rounded-lg border text-xs font-semibold transition-all shadow-2xs shrink-0 cursor-pointer ${
                theme === "midnight"
                  ? "border-[#1e293b] bg-[#111827] text-slate-300 hover:border-slate-500 hover:text-white"
                  : theme === "sepia"
                    ? "border-[#e5d8be] bg-[#f5eedc] text-[#292524] hover:border-amber-400"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
              }`}
            >
              {embeddedDashboard ? <>{dashboardFocus.active ? <PanelLeftOpen size={17} aria-hidden="true" /> : <Focus size={17} aria-hidden="true" />}<span aria-hidden="true" className="hidden min-[380px]:inline sm:hidden whitespace-nowrap">{dashboardFocus.active ? "Nav" : "Focus"}</span><span className="hidden sm:inline whitespace-nowrap">{dashboardFocus.active ? "Show navigation" : "Focus mode"}</span></> : <span className="material-symbols-outlined text-[17px]">center_focus_strong</span>}
            </button>

            {/* Split Screen Textbook Companion Button */}
            <button
              type="button"
              onClick={() => setSplitTextbookOpen((v) => !v)}
              data-reader-toolbar-control
              aria-pressed={splitTextbookOpen}
              title={splitTextbookOpen ? "Close Split Textbook" : "Open Split Textbook Companion"}
              aria-label={splitTextbookOpen ? "Close split textbook" : "Open split textbook"}
              className={`hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-semibold transition-all shadow-2xs shrink-0 cursor-pointer ${
                splitTextbookOpen
                  ? "border-[#00D2B4] bg-[#00D2B4]/10 text-[#00A890] dark:text-[#00D2B4] font-bold"
                  : theme === "midnight"
                    ? "border-[#1e293b] bg-[#111827] text-slate-300 hover:border-slate-500 hover:text-white"
                    : theme === "sepia"
                      ? "border-[#e5d8be] bg-[#f5eedc] text-[#292524] hover:border-amber-400"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
              }`}
            >
              {embeddedDashboard ? <BookOpen size={17} aria-hidden="true" /> : <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">menu_book</span>}
              <span className="hidden lg:inline">{splitTextbookOpen ? "Close Split" : "Split Textbook"}</span>
            </button>

            {/* Outline Drawer Toggle Button */}
            {!compactChapterOutline ? <button
              type="button"
              onClick={() => setRightTocOpen((v) => !v)}
              className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition-all shadow-2xs cursor-pointer ${
                rightTocOpen
                  ? "border-slate-400 bg-slate-100 text-[#0F172A]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
              }`}
              title={rightTocOpen ? "Close Outline" : "Open Page Outline"}
              aria-label={rightTocOpen ? "Close outline drawer" : "Open page outline"}
            >
              {embeddedDashboard ? <ListTree size={17} aria-hidden="true" /> : <span className="material-symbols-outlined text-[17px] text-slate-600">toc</span>}
              {currentToc.length > 0 ? (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0F172A] px-1 text-[9px] font-bold text-[#00D2B4] shadow-2xs">
                  {currentToc.length}
                </span>
              ) : null}
            </button> : null}
          </div>
        </div>

        {/* Responsive Sub-Header Mode Tabs (< xl: tablet, split-screen, mobile) */}
        <div
          className={`flex ${embeddedDashboard ? "" : "xl:hidden"} h-11 items-center gap-1.5 overflow-x-auto px-3 sm:px-4 border-t scrollbar-none ${
            theme === "sepia"
              ? "border-[#e5d8be] bg-[#f5ebd6]/60 text-[#292524]"
              : theme === "midnight"
                ? "border-[#1F1F1F] bg-[#0a0a0a] text-neutral-200"
                : "border-slate-200/80 bg-slate-50/90 text-slate-800"
          }`}
          aria-label="Learning modes"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={tab.disabled}
                    aria-pressed={active}
                onClick={() => {
                  if (!tab.disabled) switchReaderMode(tab.id);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                  tab.disabled
                    ? "opacity-40 cursor-not-allowed text-slate-400 dark:text-neutral-600"
                    : active
                      ? "bg-[#0F172A] dark:bg-[#1C1C1C] text-white dark:text-[#00D2B4] border border-[#0F172A] dark:border-[#2E2E2E] shadow-2xs font-bold cursor-pointer"
                      : "text-slate-600 dark:text-neutral-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#18181B] cursor-pointer"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[15px] ${
                    active ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                  style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 ? (
                  <span
                    data-reader-mode-count
                        className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      active
                        ? "bg-white/20 text-[#00D2B4]"
                        : "bg-slate-200/80 text-slate-600 dark:bg-neutral-800 dark:text-neutral-300"
                    }`}
                  >
                    {tab.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </header>

      {/* Symmetrical 3-Column Body Below Header */}
      <div className="flex flex-1 min-h-0 w-full overflow-hidden relative">
        {/* Left Drawer Backdrop (Mobile only) */}
        {leftNavOpen && (embeddedDashboard || !(guidedReader && activeTab === "lecture")) ? (
          <div
            className={`${embeddedDashboard ? "absolute inset-0 lg:hidden" : "fixed inset-0 top-[56px] lg:hidden"} z-40 bg-black/5`}
            onClick={() => updateLeftNavOpen(false)}
            aria-hidden="true"
          />
        ) : null}

        {/* Left Navigation Sidebar / Drawer */}
        <aside
          className={`${readerSidebarTint} ${embeddedDashboard ? "absolute left-0 top-0 h-full z-50 lg:z-30" : "fixed lg:absolute left-0 top-[56px] lg:top-0 h-[calc(100vh-56px)] lg:h-full z-50 lg:z-30"} flex flex-col justify-between border-r transition-transform duration-200 ease-in-out shrink-0 overflow-hidden ${
            (zenMode || guidedReader && activeTab === "lecture") && !embeddedDashboard ? "hidden!" : compactChapterOutline && !hasRightSplitPane && (!embeddedDashboard || activeTab !== "lecture") ? (genericGuided ? "lg:hidden" : "xl:hidden") : ""
          } ${
            theme === "sepia"
              ? "border-[#e5d8be] bg-[#fbf7ee]"
              : theme === "midnight"
                ? "border-[#1F1F1F] bg-[#212529] text-neutral-200"
                : guidedReader ? "border-slate-200 bg-white text-slate-600" : "border-[#e1e1e2] bg-[#f8f9fa]"
          } ${
            lessonDrawerOpen
              ? `translate-x-0 ${guidedReader ? "w-[228px]" : "w-72 sm:w-80"} shadow-xl`
              : `-translate-x-full ${guidedReader ? "w-[228px]" : "w-72 sm:w-80"} shadow-none pointer-events-none`
          }`}
          data-chapter5-sidebar={guidedReader || undefined}
          id={embeddedDashboard ? "dashboard-reader-lessons" : undefined}
          data-dashboard-reader-lessons-drawer={embeddedDashboard || undefined}
          data-open={embeddedDashboard ? String(leftNavOpen) : undefined}
          aria-hidden={embeddedDashboard && !lessonDrawerOpen ? true : undefined}
          inert={embeddedDashboard && !lessonDrawerOpen ? true : undefined}
          onClick={embeddedDashboard ? (event) => { if (event.target instanceof Element && event.target.closest("a") && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) updateLeftNavOpen(false); } : undefined}
          aria-label="Lessons navigation drawer"
        >
          <div className={`${guidedReader ? "w-[228px]" : "w-72 sm:w-80"} h-full flex flex-col justify-between shrink-0`}>
            <div data-reader-sidebar-heading className={`mb-2 ${guidedReader ? "px-3" : "px-5 border-b border-slate-100 dark:border-neutral-800"} pt-4 shrink-0 flex items-center justify-between pb-3`}>
              {chapterNavigation && !backHref ? (
                <span className="min-w-0 pr-2 text-xs font-semibold leading-snug text-slate-700 dark:text-slate-200">
                  {chapterNavigation.current.number}. {chapterNavigation.current.title}
                </span>
              ) : (
              <Link
                href={effectiveBackHref} prefetch={false}
                className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-neutral-400 hover:text-[#0F172A] dark:hover:text-white transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base">
                  arrow_back
                </span>
                <span>{effectiveBackLabel}</span>
              </Link>
              )}
              <button
                type="button"
                onClick={() => nativeDesktopContents ? setNativeDesktopContentsOpen(false) : updateLeftNavOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#121212] text-slate-500 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-[#1C1C1C] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Close lessons drawer"
                title="Collapse sidebar"
              >
                {embeddedDashboard ? <ChevronLeft size={17} aria-hidden="true" /> : <span className="material-symbols-outlined text-[16px]">chevron_left</span>}
              </button>
            </div>

            {guidedReader ? (
              <div className="px-4 pt-2 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">{specialChapter5Guided ? "Chapter 5 · Partial Fractions" : identity.chapter}</div>
            ) : currentNavIdx >= 0 ? (
              <div className="mx-5 mb-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#121212] border border-[#e1e1e2] dark:border-neutral-800 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-neutral-400 shrink-0">
                <span>Unit {currentNavIdx + 1} of {effectiveSideNavItems.length}</span>
                <span className="flex items-center gap-1 text-slate-500 dark:text-neutral-400">
                  <span className="material-symbols-outlined text-[13px] text-[#2780e3]">timer</span>
                  ~{readTimeMinutes} min read
                </span>
              </div>
            ) : null}

            <nav className={`flex-1 min-h-0 overflow-y-auto pb-6 ${guidedReader ? "px-2" : "divide-y divide-slate-100 dark:divide-neutral-800/80"}`}>
              {guidedReader ? renderChapterLinks() : effectiveSideNavItems.map((item, idx) => {
                const itemSlug = item.href.split("/").pop() || "";
                const isUnifiedChapter = !guidedReader && activeTab === "unified" && !!chapterTopics && chapterTopics.length > 0;
                const active = isUnifiedChapter ? itemSlug === activeTopicSlug : !!item.active;
                const topicSubtopics = isUnifiedChapter
                  ? (chapterTopics?.find((ct) => ct.slug === itemSlug)?.subtopics ?? [])
                  : subtopics;
                const numStr = String(idx + 1).padStart(2, "0");
                const isItemCompleted = !!(completedMap[itemSlug] || completedMap[item.href]);

                const scrollToTopicSection = () => {
                  setActiveTopicSlug(itemSlug);
                  setSubtopicsDropdownOpen(true);
                  const sec = document.getElementById(`chapter-topic-${itemSlug}`);
                  if (sec && mainRef.current) {
                    const mainRect = mainRef.current.getBoundingClientRect();
                    const targetRect = sec.getBoundingClientRect();
                    const offset = targetRect.top - mainRect.top + mainRef.current.scrollTop - 16;
                    mainRef.current.scrollTo({ top: Math.max(0, offset), behavior: "smooth" });
                  }
                  if (typeof window !== "undefined" && window.innerWidth < 1024) {
                    updateLeftNavOpen(false);
                  }
                };

                return (
                  <div key={`${item.href}-${idx}`} className="flex flex-col">
                    <div data-sidebar-active={active || undefined}
                      className={`group flex items-center justify-between ${compactChapterOutline ? "py-2.5 px-3" : "py-3 px-4"} transition-all ${
                        active
                          ? "bg-slate-100/90 dark:bg-[#161616] text-[#0F172A] dark:text-white font-bold border-l-[3px] border-[#00D2B4]"
                          : "text-slate-700 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-[#121212] hover:text-[#0F172A] dark:hover:text-white hover:pl-5"
                      }`}
                    >
                      <Link
                        href={item.href}
                        prefetch={false}
                        onClick={(e) => {
                          if (isUnifiedChapter && document.getElementById(`chapter-topic-${itemSlug}`)) {
                            e.preventDefault();
                            if (active && topicSubtopics.length > 1) {
                              setSubtopicsDropdownOpen((prev) => !prev);
                            } else {
                              scrollToTopicSection();
                            }
                          } else if (!guidedReader && active && topicSubtopics.length > 1) {
                            e.preventDefault();
                            setSubtopicsDropdownOpen((prev) => !prev);
                          } else if (typeof window !== "undefined" && window.innerWidth < 1024) {
                            updateLeftNavOpen(false);
                          }
                        }}
                        className="flex items-baseline gap-3 min-w-0 flex-1 cursor-pointer"
                      >
                        {isItemCompleted ? (
                          <span className="material-symbols-outlined text-[15px] font-bold text-emerald-600 shrink-0 self-center">
                            check_circle
                          </span>
                        ) : (
                          <span
                            className={`text-xs font-mono shrink-0 ${
                              active
                                ? "font-bold text-[#00D2B4]"
                                : "text-slate-400 group-hover:text-[#0F172A] transition-colors"
                            }`}
                          >
                            {numStr}
                          </span>
                        )}
                        <span
                          className={`text-xs sm:text-[13px] leading-snug ${
                            active
                              ? "font-bold text-[#0F172A]"
                              : "font-normal text-slate-700 group-hover:text-[#0F172A] transition-colors"
                          }`}
                        >
                          {renderNavLabel(compactChapterOutline ? ({
                            "5-1-partial-fractions-intro": "5.1 Introduction & Case I",
                            "5-2-repeated-linear-factors": "5.2 Case II — Repeated linear factors",
                            "5-3-irreducible-quadratic-factors": "5.3 Case III — Irreducible quadratics",
                            "5-4-repeated-quadratic-factors": "5.4 Case IV — Repeated quadratics",
                          } as Record<string, string>)[itemSlug] ?? item.label : item.label)}
                        </span>
                      </Link>

                      {isItemCompleted && !compactChapterOutline ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                          Done
                        </span>
                      ) : active ? (
                        <span className="h-2 w-2 rounded-full bg-[#00D2B4] shrink-0 ml-1.5" />
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </nav>

            {/* Bottom Quick Links (not in the compact Chapter 5 text reader) */}
            {!guidedReader && !embeddedDashboard ? <div className="mt-auto shrink-0 space-y-1 px-4 py-3 border-t border-slate-100 dark:border-slate-800">
              <Link
                href="/academy/exam-prep"
                className="flex items-center gap-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base text-[#00D2B4]">fact_check</span>
                <span>Board Exam Prep</span>
              </Link>
              <Link
                href="/ai-lab"
                className="flex items-center gap-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base text-[#00D2B4]">science</span>
                <span>STEM Visual Labs</span>
              </Link>
              <Link
                href="/concepts"
                className="flex items-center gap-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base text-[#00D2B4]">menu_book</span>
                <span>Concept Book Index</span>
              </Link>
            </div> : null}
            {chapterNavigation && <ChapterContentsNavigation navigation={chapterNavigation} />}
          </div>
        </aside>

        {/* Desktop chapter outline overlays the reader without reflowing its column. */}
          {compactChapterOutline && activeTab !== "lecture" && (embeddedDashboard ? nativeDesktopContentsOpen : leftNavOpen) && !zenMode && !hasRightSplitPane ? (
            <aside id={embeddedDashboard ? "dashboard-reader-chapter-contents" : undefined} aria-label="Chapter contents" className={`${readerSidebarTint} ${genericGuided ? readingStyles.genericDesktopChapterOutline : ""} ${genericGuided ? "hidden lg:block lg:absolute w-[220px] left-0 ml-3 2xl:ml-8" : "hidden xl:block xl:absolute w-[260px] left-0 ml-8"} top-6 z-30 max-h-[calc(100%_-_3rem)] overflow-y-auto border rounded-md shadow-lg ${theme === "midnight" ? "border-slate-700 bg-[#212529] text-slate-300" : theme === "sepia" ? "border-[#e5d8be] bg-[#fbf7ee] text-slate-700" : "border-slate-200 bg-white text-slate-600"}`}>
              <div data-reader-sidebar-heading className="flex items-center justify-between gap-2 border-b border-current/10 px-3 py-2 text-[11px] font-semibold tracking-wide"><span>{specialChapter5Guided ? "Chapter 5 · Partial Fractions" : identity.chapter}</span><button type="button" onClick={() => embeddedDashboard ? setNativeDesktopContentsOpen(false) : updateLeftNavOpen(false)} className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/15 hover:bg-slate-100/60 dark:hover:bg-neutral-800 cursor-pointer" aria-label="Close chapter contents" title="Close chapter contents"><span aria-hidden="true" className="material-symbols-outlined text-[16px]">chevron_left</span></button></div>
              <nav aria-label="Chapter sections" className="px-2 py-1.5">{renderChapterLinks()}</nav>
              {(!chapterNavigation || backHref) && <Link href={effectiveBackHref} prefetch={false} className="block border-t border-current/10 px-3 py-2 text-[11px] hover:text-teal-700">‹ {effectiveBackLabel}</Link>}
              {chapterNavigation && <ChapterContentsNavigation navigation={chapterNavigation} />}
            </aside>
          ) : null}
        {/* Main Focus Reading Container */}
        <main
          ref={mainRef}
          data-dashboard-reading-scroll={embeddedDashboard || undefined}
          style={
            hasRightSplitPane
              ? {
                  width: `${
                    splitTextbookOpen && realBookOpen && realBookLayout === "side"
                      ? Math.min(splitWidthPercent, 42)
                      : splitWidthPercent
                  }%`,
                  flex: "none",
                }
              : undefined
          }
          className={`relative min-h-0 min-w-0 flex-1 overflow-y-auto reader-font-${fontSize} ${compactChapterOutline ? (genericGuided ? "lg:flex lg:items-start" : "xl:flex xl:items-start") : ""} ${guidedReader && activeTab === "lecture" ? readingStyles.videoDashboardMain : ""} ${
            theme === "sepia"
              ? "bg-[#fbf7ee]"
              : theme === "midnight"
                ? "bg-[#212529]"
                : "bg-white"
          }`}
        >
          <div
            data-chapter5-mode={guidedReader ? activeTab : undefined}
            data-track-reader={trackReader || undefined}
            style={{ fontFamily: 'var(--font-cosmo), "Source Sans Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
            className={`${genericGuided && activeTab === "unified" && !hasRightSplitPane && !zenMode ? readingStyles.centeredGenericLesson : ""} ${trackReader && genericGuided && activeTab === "unified" && !hasRightSplitPane && !zenMode ? readingStyles.trackGuidedReading : ""} mx-auto w-full max-w-[1360px] px-4 pt-6 pb-12 sm:px-6 md:px-8 md:pt-7 md:pb-16  ${compactChapterOutline ? (genericGuided ? "min-w-0 lg:flex-1 lg:px-4 xl:px-6 2xl:px-8" : "min-w-0 xl:flex-1") : ""} ${guidedReader && activeTab === "lecture" ? readingStyles.videoDashboardContent : ""}`}
          >
            {/* ARTICLE HEADER */}
            {!(guidedReader && (activeTab === "unified" || activeTab === "exercise" || activeTab === "lecture")) ? <header className="relative border-b border-[#e1e1e2] dark:border-[#2d3238] pb-4 mb-6">
              <div className="flex items-center gap-2 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#2780e3] dark:text-[#6ea8fe]">
                <span>{subjectDisplayName(subject)} • {trackReader ? gradeLabel : `Class ${gradeLabel.toUpperCase()}`}</span>
              </div>

              <h1 className="text-[2rem] font-normal text-[#373a3c] dark:text-[#f8f9fa] leading-[1.2] tracking-normal m-0">
                {renderNavLabel(displayTitle)}
              </h1>

              {headerDescription ? (
                <p className="mt-1.5 text-[1.05rem] font-light text-[#6c757d] dark:text-[#adb5bd] leading-[1.5]">
                  {headerDescription}
                </p>
              ) : null}
            </header> : null}

            {/* TAB: FULL GUIDE (Integrated deep intuition + textbook + examples + exercises) */}
            {activeTab === "unified" && guidedReader ? (
              <><div className={`mx-auto max-w-[830px] ${genericGuided ? "lg:hidden" : "xl:hidden"} mb-4`}>{renderCompactOutline("w-full max-w-[280px] [&_nav]:max-h-[168px]")}</div><>{specialChapter5Guided ? <Chapter5GuidedReader key={currentTopicSlug} topic={currentTopicSlug} markdown={markdown} chapterTopics={chapterTopics} explanationMarkdown={explanationMarkdown} basePath={`${baseHref}/${categorySlug}`} navigateSection={changeChapterSection} /> : <AcademicChapterReader key={currentTopicSlug} identity={identity} chapterTopics={chapterTopics ?? []} topic={currentTopicSlug} markdown={markdown} examples={examples} explanationMarkdown={explanationMarkdown} exerciseSlug={exerciseSlug?.startsWith("questions-") ? null : exerciseSlug} exerciseQuestions={exerciseSlug?.startsWith("questions-") ? null : exerciseQuestions} exerciseMarkdown={exerciseSlug?.startsWith("questions-") ? null : exerciseMarkdown} basePath={`${baseHref}/${categorySlug}`} navigateSection={changeChapterSection} onOpenPractice={()=>switchReaderMode("exercise")} canPractice={hasPractice} questionCatalog={generalPractice ?? undefined} deferCanonicalSolutions={!!publicChapterAsset} lab={currentSubtopic?.interactiveLabId ? <StemLabRenderer labId={currentSubtopic.interactiveLabId}/> : null} />}</></>
            ) : activeTab === "unified" ? (
              <div className="space-y-10">

                {/* Section 1: Full Chapter Core Theory, Examples & Exercises */}
                <section id="unified-theory" className="scroll-mt-24 space-y-10">
                  {unifiedChapterContent ? (
                    unifiedChapterContent
                  ) : (
                    <article className="quarto-cosmo-article w-full max-w-none break-words">
                      <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"}
                        markdown={extractExpandedGuideMarkdown(subtopicTheoryMarkdown)}
                        hideSimulations={false}
                      />
                    </article>
                  )}
                </section>

                {/* Section 2: Visual Mechanics & Intuition (if present) */}
                {subtopicExplanationMarkdown ? (
                  <section id="unified-explanation" className="scroll-mt-24 pt-8 border-t border-slate-200/80 dark:border-neutral-800 space-y-4">
                    <div className="flex items-center gap-2 pb-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                        <span className="material-symbols-outlined text-[19px]">psychology</span>
                      </span>
                      <div>
                        <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
                          Visual Mechanics &amp; Intuitive Breakdown
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-neutral-400">
                          Geometric intuition, real-world analogies, and interactive concept models
                        </p>
                      </div>
                    </div>
                    <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A] dark:prose-headings:text-slate-100">
                      <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"}
                        markdown={subtopicExplanationMarkdown}
                        hideSimulations={false}
                      />
                    </article>
                  </section>
                ) : null}

                {/* Section 3: Interactive Virtual Lab (if present) */}
                {currentSubtopic?.interactiveLabId ? (
                  <section id="unified-lab" className="scroll-mt-24 pt-8 border-t border-slate-200/80 dark:border-neutral-800 space-y-4">
                    <div className="flex items-center gap-2 pb-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                        <span className="material-symbols-outlined text-[19px]">science</span>
                      </span>
                      <div>
                        <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
                          Interactive STEM Simulation
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-neutral-400">
                          Manipulate parameters live to inspect the mathematical state transitions
                        </p>
                      </div>
                    </div>
                    <StemLabRenderer labId={currentSubtopic.interactiveLabId} />
                  </section>
                ) : null}

                {/* Section 4: Worked Examples with Collapsible Solutions (when not already in markdown) */}
                {!markdownHasExamples && examples && examples.length > 0 ? (
                  <section id="unified-examples" className="scroll-mt-24 pt-8 border-t border-slate-200/80 dark:border-neutral-800 space-y-5">
                    <div className="flex items-center justify-between pb-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
                          <span className="material-symbols-outlined text-[19px]">lightbulb</span>
                        </span>
                        <div>
                          <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
                            Worked Step-by-Step Examples
                          </h2>
                          <p className="text-xs text-slate-500 dark:text-neutral-400">
                            Apply the principles to standard examination &amp; proof scenarios
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-amber-100/70 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                        {examples.length} Examples
                      </span>
                    </div>

                    <div className="space-y-5">
                      {examples.map((ex, idx) => (
                        <div
                          key={ex.id}
                          id={ex.id}
                          className="scroll-mt-24 rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#121212] p-5 sm:p-7 shadow-2xs space-y-4"
                        >
                          <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100 dark:border-neutral-800">
                            <span className="flex h-6 w-6 items-center justify-center rounded bg-amber-500 text-white font-mono text-xs font-bold">
                              {idx + 1}
                            </span>
                            <h3 className="font-bold text-base sm:text-lg text-[#0F172A] dark:text-white leading-snug">
                              {renderNavLabel(ex.title)}
                            </h3>
                          </div>

                          <div className="text-slate-800 dark:text-neutral-200 leading-relaxed text-sm sm:text-base">
                            <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={ex.statement} />
                          </div>

                          {ex.solution ? (
                            <details className="group rounded-md border border-l-[5px] border-l-teal-500 border-slate-200/90 dark:border-neutral-800 bg-teal-50/30 dark:bg-[#091a18]/30 overflow-hidden transition-all duration-150">
                              <summary className="flex items-center justify-between cursor-pointer px-3.5 py-2.5 sm:px-4 sm:py-2.5 bg-teal-100/50 hover:bg-teal-100/70 dark:bg-teal-950/40 dark:hover:bg-teal-950/60 transition-colors select-none text-sm font-semibold text-teal-950 dark:text-teal-100">
                                <span className="flex items-center gap-2 tracking-tight">
                                  <span className="material-symbols-outlined text-[19px] text-teal-600 dark:text-teal-400">
                                    check_circle
                                  </span>
                                  <span>Step-by-Step Solution</span>
                                </span>
                                <span className="material-symbols-outlined text-slate-400 dark:text-neutral-400 text-lg group-open:rotate-180 transition-transform duration-200 shrink-0">
                                  expand_more
                                </span>
                              </summary>
                              <div className="px-4 py-3.5 sm:px-5 sm:py-4 text-[14.5px] leading-relaxed text-slate-800 dark:text-slate-200 border-t border-teal-100/80 dark:border-teal-900/30 bg-white/40 dark:bg-transparent">
                                <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={ex.solution} />
                              </div>
                            </details>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* Section 5: Exercises & Practice Problems (when not already in markdown) */}
                {!markdownHasExercises && hasExercises ? (
                  <section id="unified-exercises" className="scroll-mt-24 pt-8 border-t border-slate-200/80 dark:border-neutral-800 space-y-4">
                    <div className="flex items-center gap-2 pb-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400">
                        <span className="material-symbols-outlined text-[19px]">edit_note</span>
                      </span>
                      <div>
                        <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
                          Practice Exercises &amp; Verification
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-neutral-400">
                          Solve questions and verify your working with step-by-step checking
                        </p>
                      </div>
                    </div>

                    {exerciseQuestions && exerciseQuestions.length > 0 ? (
                      <ExerciseQuestionList
                        grade={grade}
                        subject={subject}
                        module={categorySlug}
                        lesson={currentTopicSlug}
                        exerciseSlug={exerciseSlug || undefined}
                        questions={exerciseQuestions}
                        onOpenOutline={() => setRightTocOpen((prev) => !prev)}
                      />
                    ) : exerciseMarkdown ? (
                      <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A]">
                        <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={exerciseMarkdown} />
                      </article>
                    ) : null}
                  </section>
                ) : null}
              </div>
            ) : null}

            {/* TAB: BOOK MODE (Concise Board Textbook) */}
            {activeTab === "theory" ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-neutral-800 bg-slate-50/80 dark:bg-[#121212] px-4 py-2.5 text-xs">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-medium">
                    <span className="material-symbols-outlined text-[17px] text-[#2780e3]">auto_stories</span>
                    <span>
                      <strong>Book Mode:</strong> Concise board textbook curriculum (exact definitions, formulas &amp; examples)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {(textbookPdfUrl || textbookMarkdown) ? (
                      <button
                        type="button"
                        onClick={() => setSplitTextbookOpen(true)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-100 cursor-pointer"
                      >
                        Side-by-Side Book Pages
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setActiveTab("unified")}
                      className="px-2.5 py-1 rounded-lg bg-[#0F172A] dark:bg-[#1C1C1C] text-white dark:text-[#00D2B4] font-semibold hover:opacity-90 cursor-pointer"
                    >
                      Open Full Guide →
                    </button>
                  </div>
                </div>
                <article className="quarto-cosmo-article w-full max-w-none break-words">
                  <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"}
                    markdown={bookModeMarkdown}
                    hideSimulations={false}
                  />
                </article>
              </div>
            ) : null}

            {/* TAB 2: EXPLANATION */}
            {activeTab === "explanation" ? (
              <div className="space-y-6">
                {subtopicExplanationMarkdown ? (
                  <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A] dark:prose-headings:text-slate-100">
                    <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"}
                      markdown={subtopicExplanationMarkdown}
                    />
                  </article>
                ) : (
                  <ComingSoonCard
                    icon="psychology"
                    title="Explanation — coming soon"
                    onReadTheory={() => setActiveTab("theory")}
                  >
                    A detailed explanation with visuals, analogies and key points for{" "}
                    <strong>{displayTitle}</strong> will be added soon. Meanwhile, read Book Mode.
                  </ComingSoonCard>
                )}

                {subtopics.length > 1 ? (
                  <SubtopicBottomNav
                    subtopics={subtopics}
                    currentIndex={activeSubtopicIndex}
                    onSelect={handleSelectSubtopic}
                    hasExercises={hasExercises}
                    exerciseCount={activeSubtopicQuestions?.length}
                    theme={theme}
                    onGoToExercises={() => {
                      setActiveTab("exercise");
                      if (mainRef.current) {
                        mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                  />
                ) : null}
              </div>
            ) : null}

            {/* TAB: PRACTICE (Worked Examples + Exercises) */}
            {activeTab === "exercise" && waitingForChapter ? renderChapterLoading() : activeTab === "exercise" && generalPractice ? <AcademicPractice catalog={generalPractice} identity={identity} basePath={`${baseHref}/${categorySlug}`} group={displayedPracticeGroup} onGroupChange={group=>{setGenericPracticeGroup(group);setActiveTocId(null);mainRef.current?.scrollTo({top:0,behavior:"instant"})}} mobileOutline={renderCompactOutline("lg:hidden mb-4 w-full max-w-[300px]")} /> : activeTab === "exercise" && chapterPractice ? <Chapter5Practice data={chapterPractice} group={practiceGroup} onGroupChange={group => { if (group !== practiceGroup) chapter5Transition(() => { setPracticeGroup(group); setActiveTocId(null); mainRef.current?.scrollTo({ top: 0, behavior: "instant" }); }); }} mobileOutline={renderCompactOutline("xl:hidden mb-4 w-full max-w-[300px]")} /> : activeTab === "exercise" ? (
              <div className="space-y-10">
                {examples && examples.length > 0 ? (
                  <section className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-neutral-800 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[20px] text-amber-500">lightbulb</span>
                        <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">
                          Worked Examples ({examples.length})
                        </h2>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {examples.map((ex, idx) => (
                        <details
                          key={ex.id}
                          id={ex.id}
                          className="group rounded-md border border-l-[5px] border-l-[#2780e3] border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#16181c] overflow-hidden"
                        >
                          <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden select-none px-4 py-2.5 bg-[#e9f2fc] dark:bg-sky-950/40 text-[15px] font-semibold text-[#373a3c] dark:text-sky-100">
                            <span className="flex items-center gap-2 min-w-0 pr-2">
                              <span className="font-mono text-xs font-bold text-[#2780e3] shrink-0">
                                Ex {idx + 1}
                              </span>
                              <span className="truncate">{renderNavLabel(ex.title)}</span>
                            </span>
                            <span className="material-symbols-outlined text-[20px] text-slate-500 group-open:rotate-180 transition-transform duration-200 shrink-0">
                              expand_more
                            </span>
                          </summary>
                          <div className="px-5 py-4 text-[16px] leading-[1.8] space-y-3 text-slate-800 dark:text-slate-200">
                            <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={ex.statement} />
                            {ex.solution ? (
                              <div className="pt-3 border-t border-slate-100 dark:border-neutral-800">
                                <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={ex.solution} />
                              </div>
                            ) : null}
                          </div>
                        </details>
                      ))}
                    </div>
                  </section>
                ) : null}

                {exerciseQuestions && exerciseQuestions.length > 0 ? (
                  <ExerciseQuestionList
                    grade={grade}
                    subject={subject}
                    module={categorySlug}
                    lesson={currentTopicSlug}
                    exerciseSlug={exerciseSlug || undefined}
                    questions={exerciseScope === "all" ? exerciseQuestions : activeSubtopicQuestions}
                    activeQuestionNumber={activeExerciseQuestionNum}
                    activePartLabel={activeExercisePartLabel}
                    onSelectQuestion={(qNum, partLabel) => {
                      setActiveExerciseQuestionNum(qNum);
                      setActiveExercisePartLabel(partLabel);
                      setExpandedQuestionsMap((prev) => ({
                        ...prev,
                        [qNum]: true,
                      }));
                    }}
                    onOpenOutline={() => setRightTocOpen((prev) => !prev)}
                  />
                ) : exerciseMarkdown ? (
                  <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A]">
                    <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={exerciseMarkdown} />
                  </article>
                ) : !examples || examples.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-2xs">
                    <span className="material-symbols-outlined text-3xl text-slate-400">edit_note</span>
                    <h3 className="font-bold text-[#0F172A] text-base">Practice Synchronizing</h3>
                    <p className="text-xs text-slate-600 max-w-sm mx-auto">
                      Practice questions for this unit are being prepared. Check back shortly!
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* TAB 3: WORKED EXAMPLES */}
            {activeTab === "examples" ? (
              <div className="space-y-6">
                {examples && examples.length > 0 ? (
                  <div className="space-y-6">
                    {activeSubtopicExamples.map((ex, idx) => (
                      <div
                        key={ex.id}
                        id={ex.id}
                        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-4"
                      >
                        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E6FAF7] text-[#00A890]">
                            <span className="material-symbols-outlined text-[17px]">lightbulb</span>
                          </span>
                          <h3 className="font-bold text-base sm:text-lg text-[#0F172A] leading-snug">
                            {renderNavLabel(ex.title)}
                          </h3>
                        </div>

                        <div className="text-slate-800 leading-relaxed">
                          <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={ex.statement} />
                        </div>

                        {ex.solution ? (
                          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-5 mt-4 space-y-2">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#00A890] font-mono flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-[15px]">check_circle</span>
                              <span>Step-by-step Solution</span>
                            </div>
                            <div className="text-slate-700 leading-relaxed">
                              <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={ex.solution} />
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-2xs">
                    <span className="material-symbols-outlined text-3xl text-slate-400">lightbulb</span>
                    <h3 className="font-bold text-[#0F172A] text-base">Examples Included in Explanation</h3>
                    <p className="text-xs text-slate-600 max-w-sm mx-auto">
                      Worked examples for this topic are integrated throughout the Explanation tab. Explore the explanation text above.
                    </p>
                  </div>
                )}
              </div>
            ) : null}

            {/* TAB: INTERACTIVE SIMULATION LAB */}
            {activeTab === "lab" && currentSubtopic?.interactiveLabId ? (
              <div className="space-y-6">
                <div id="simulation-lab" className="scroll-mt-24">
                  <StemLabRenderer labId={currentSubtopic.interactiveLabId} />
                </div>
              </div>
            ) : null}

            {/* TAB 4: LECTURE VIDEO */}
            {activeTab === "lecture" && waitingForChapter ? renderChapterLoading() : activeTab === "lecture" && generalPractice ? <AcademicVideoLessons catalog={generalPractice} topics={chapterTopics ?? []} basePath={`${baseHref}/${categorySlug}`} /> : activeTab === "lecture" && specialChapter5Guided ? <Chapter5VideoLessons chapterTopics={chapterTopics} basePath={`${baseHref}/${categorySlug}`} navigateSection={changeChapterSection} /> : activeTab === "lecture" && video ? (
              <div className="space-y-6">
                <div id="lecture-player" className="scroll-mt-24">
                  <AcademyVideoCard
                    variant="lesson"
                    title={video.title}
                    youtubeId={video.youtubeId}
                    channelUrl={video.channelUrl}
                    thumbnailUrl={video.thumbnailUrl}
                    embedUrl={video.embedUrl}
                    watchUrl={video.watchUrl}
                  />
                </div>
              </div>
            ) : null}

            {/* TAB: BOOK PAGES */}
            {activeTab === "textbook" ? (
              <div className="space-y-6">
                {textbookMarkdown ? (
                  <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A]">
                    <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={textbookMarkdown} />
                  </article>
                ) : (
                  <ComingSoonCard
                    icon="auto_stories"
                    title="Book Pages — coming soon"
                    onReadTheory={() => setActiveTab("theory")}
                  >
                    Book pages for this chapter will be added soon. Meanwhile, read the Theory tab.
                  </ComingSoonCard>
                )}
              </div>
            ) : null}

            {/* Discussion stays in the reading view; the video dashboard is a fixed workspace. */}
            {!(guidedReader && activeTab === "lecture") && <div className="mt-12">
              <LessonDiscussion
                key={`academy_${grade}_${subject}_${categorySlug}_${currentTopicSlug}`}
                lessonKey={`academy_${grade}_${subject}_${categorySlug}_${currentTopicSlug}`}
                lessonTitle={displayTitle}
                activeTab="theory"
                tabLabel="Lesson"
                theme={theme}
              />
            </div>}

            {/* Rich Next / Previous Lesson Progression Cards */}
            {!(guidedReader && (activeTab === "unified" || activeTab === "exercise" || activeTab === "lecture")) ? (footerNav ?? (
              <div className="mt-8 grid grid-cols-1 gap-4 pt-8 border-t border-slate-200 sm:grid-cols-2">
                {prevNav ? (
                  <Link
                    href={prevNav.href} prefetch={false}
                    className="group reader-nav-card flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-slate-300 hover:shadow-md"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-[#00D2B4] transition-colors">
                      <span className="material-symbols-outlined text-sm transition-transform group-hover:-translate-x-1">
                        arrow_back
                      </span>
                      <span>Previous Lesson</span>
                    </div>
                    <div className="mt-2 font-semibold text-base text-slate-900 group-hover:text-[#0F172A] transition-colors line-clamp-1">
                      {renderNavLabel(prevNav.label)}
                    </div>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {nextNav ? (
                  <Link
                    href={nextNav.href} prefetch={false}
                    className="group reader-nav-card flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-slate-300 hover:shadow-md sm:text-right"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 group-hover:text-[#00D2B4] transition-colors sm:justify-end">
                      <span>Next Lesson</span>
                      <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
                        arrow_forward
                      </span>
                    </div>
                    <div className="mt-2 font-semibold text-base text-slate-900 group-hover:text-[#0F172A] transition-colors line-clamp-1">
                      {renderNavLabel(nextNav.label)}
                    </div>
                  </Link>
                ) : null}
              </div>
            )) : null}
          </div>
          {compactChapterOutline && activeTab !== "lecture" && !zenMode ? renderCompactOutline(genericGuided ? "hidden lg:block lg:sticky top-6 w-[185px] mt-6 mr-3 2xl:mr-8 mb-6 [&_nav]:max-h-[min(360px,calc(100vh-150px))]" : "hidden xl:block xl:sticky top-6 w-[228px] mt-6 mr-8 mb-6 [&_nav]:max-h-[min(360px,calc(100vh-150px))]") : null}
        </main>

        {/* Split Screen Textbook Resizer & Companion / Real Book Panel */}
        {hasRightSplitPane ? (
          <div
            onMouseDown={startResizeSplit}
            className="relative z-20 hidden md:flex w-2 cursor-col-resize select-none items-center justify-center bg-slate-200/80 hover:bg-[#00D2B4] active:bg-[#00D2B4] transition-colors border-x border-slate-300/60 dark:bg-neutral-800 dark:border-neutral-700 group"
            title="Drag to resize split view"
          >
            <div className="h-8 w-1 rounded-full bg-slate-400 group-hover:bg-white transition-colors" />
          </div>
        ) : null}

        {hasRightSplitPane ? (
          <aside
            style={{
              width: `${
                splitTextbookOpen && realBookOpen && realBookLayout === "side"
                  ? 100 - Math.min(splitWidthPercent, 42)
                  : 100 - splitWidthPercent
              }%`,
            }}
            className={`relative min-h-0 shrink-0 hidden md:flex ${
              splitTextbookOpen && realBookOpen && realBookLayout === "side"
                ? "flex-row"
                : "flex-col"
            } border-l border-slate-200 dark:border-neutral-800 overflow-hidden ${
              theme === "sepia"
                ? "bg-[#f5eedc]"
                : theme === "midnight"
                  ? "bg-[#090d16] text-white"
                  : "bg-slate-50 text-slate-900"
            }`}
            aria-label="Textbook companion view"
          >
            {/* Textbook Companion Column (only when splitTextbookOpen is true) */}
            {splitTextbookOpen ? (
              <div
                className={`flex flex-col min-w-0 min-h-0 overflow-hidden ${
                  realBookOpen && realBookLayout === "side"
                    ? "w-1/2 border-r border-slate-200 dark:border-neutral-800"
                    : "flex-1"
                }`}
              >
                {/* Textbook Header toolbar with Original Scan button, Zoom, presets & close */}
                <div className="flex h-11 items-center justify-between gap-2 px-3 border-b border-slate-200 dark:border-neutral-800 bg-white/80 dark:bg-black/40 backdrop-blur-xs shrink-0 overflow-x-auto scrollbar-none">
                  <div className="flex items-center gap-2 min-w-0 shrink-0">
                    <span className="material-symbols-outlined text-base text-[#00D2B4]">menu_book</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 truncate">
                      Textbook Companion
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Original Scan (3-Split or Floating Pop-Up Window) trigger */}
                    <button
                      type="button"
                      onClick={() => setRealBookOpen((prev) => !prev)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer whitespace-nowrap ${
                        realBookOpen
                          ? "bg-[#00A890] text-white border-[#00A890] shadow-2xs"
                          : "bg-[#E6FAF7] dark:bg-teal-950/40 text-[#007a69] dark:text-[#00D2B4] border-[#00D2B4]/40 hover:bg-[#ccf5ee]"
                      }`}
                      title="View original textbook PDF (3-Split or Floating Pop-Up Window)"
                    >
                      <span className="material-symbols-outlined text-[15px]">document_scanner</span>
                      <span>Original Scan</span>
                    </button>

                    {/* Preset 50:50 / 65:35 */}
                    {!(realBookOpen && realBookLayout === "side") ? (
                      <button
                        type="button"
                        onClick={() => setSplitWidthPercent((p) => (p === 50 ? 65 : 50))}
                        className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold border border-slate-200 dark:border-neutral-700 hover:bg-slate-100 dark:hover:bg-neutral-800 cursor-pointer"
                        title="Toggle 50/50 vs 65/35 split width"
                      >
                        {splitWidthPercent === 50 ? "50 : 50" : "65 : 35"}
                      </button>
                    ) : null}

                    {/* Zoom Out */}
                    <button
                      type="button"
                      onClick={() => setTextbookZoom((z) => Math.max(75, z - 10))}
                      className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                      title="Zoom Out"
                    >
                      <span className="material-symbols-outlined text-[16px]">zoom_out</span>
                    </button>
                    <span className="text-[10px] font-mono text-slate-500 w-8 text-center">{textbookZoom}%</span>
                    {/* Zoom In */}
                    <button
                      type="button"
                      onClick={() => setTextbookZoom((z) => Math.min(150, z + 10))}
                      className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                      title="Zoom In"
                    >
                      <span className="material-symbols-outlined text-[16px]">zoom_in</span>
                    </button>
                    {/* Reset Zoom */}
                    <button
                      type="button"
                      onClick={() => setTextbookZoom(100)}
                      className="h-7 px-1.5 flex items-center justify-center rounded text-[10px] hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-500 cursor-pointer"
                      title="Reset Zoom"
                    >
                      100%
                    </button>

                    {/* Close Textbook Companion ONLY (keeps Real Book Scan open if open) */}
                    <button
                      type="button"
                      onClick={() => setSplitTextbookOpen(false)}
                      className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-500 hover:text-slate-800 cursor-pointer ml-1"
                      title="Close Textbook Companion (keeps Real Book Scan open)"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                </div>

                {/* Concise Board Textbook Markdown */}
                <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6" style={{ fontSize: `${textbookZoom}%` }}>
                  <article className="quarto-cosmo-article w-full max-w-none break-words">
                    <AcademyLessonMarkdownClient variant={academicReader ? "academic" : "classic"} markdown={textbookMarkdown || bookModeMarkdown} />
                  </article>
                </div>
              </div>
            ) : null}

            {/* 3rd Split / Standalone Real Book Scan Pane */}
            {realBookOpen && realBookLayout === "side" ? (
              <div
                className={`flex flex-col min-w-0 min-h-0 overflow-hidden ${
                  !splitTextbookOpen ? "flex-1" : "w-1/2"
                }`}
              >
                <RealBookScanPanel
                  pdfUrl={textbookPdfUrl}
                  scanImages={textbookScanImages}
                  folderHint={textbookScanFolderHint}
                  layout={realBookLayout}
                  onChangeLayout={setRealBookLayout}
                  onClose={() => setRealBookOpen(false)}
                  isDark={theme === "midnight"}
                />
              </div>
            ) : null}
          </aside>
        ) : null}

        {/* Floating, Draggable & Resizable Pop-Up Window for Real Book Scan (non-blocking!) */}
        {realBookOpen && realBookLayout === "popup" ? (
          <div
            style={{
              left: `${popupRect.x}px`,
              top: `${popupRect.y}px`,
              width: `${popupRect.width}px`,
              height: `${popupRect.height}px`,
            }}
            className="fixed z-50 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(15,23,42,0.28)] border border-slate-300 dark:border-neutral-700 bg-white dark:bg-[#0b0f19] flex flex-col"
          >
            <RealBookScanPanel
              pdfUrl={textbookPdfUrl}
              scanImages={textbookScanImages}
              folderHint={textbookScanFolderHint}
              layout={realBookLayout}
              onChangeLayout={setRealBookLayout}
              onClose={() => setRealBookOpen(false)}
              isDark={theme === "midnight"}
              onHeaderPointerDown={startPopupDrag}
              isInteracting={isPopupInteracting}
            />
            {/* Bottom-right Resize Grip */}
            <div
              onPointerDown={startPopupResize}
              className="absolute bottom-0 right-0 z-40 h-5 w-5 cursor-nwse-resize flex items-end justify-end p-1 text-slate-400 hover:text-[#00A890] select-none"
              title="Drag to resize window"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M9 1L1 9M9 5L5 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        ) : null}

        {/* Right Drawer Backdrop (Mobile only) */}
        {rightTocOpen && !compactChapterOutline ? (
          <div
            className={`${embeddedDashboard ? "absolute inset-0" : "fixed inset-0 top-[100px] lg:hidden"} z-40 bg-black/5`}
            onClick={() => setRightTocOpen(false)}
            aria-hidden="true"
          />
        ) : null}

        {/* Right Dynamic Outline Drawer (TOC) */}
        {compactChapterOutline ? null : <aside
          className={`${readerSidebarTint} ${embeddedDashboard ? "absolute right-0 top-0 h-full lg:relative" : "fixed lg:relative right-0 top-[100px] lg:top-0 h-[calc(100vh-100px)] lg:h-full"} z-50 lg:z-10 flex flex-col border-l transition-all duration-300 ease-in-out shrink-0 overflow-hidden ${
            zenMode ? "hidden!" : ""
          } ${
            theme === "sepia"
              ? "border-[#e5d8be] bg-[#fbf7ee]"
              : theme === "midnight"
                ? "border-[#1e293b] bg-[#0b0f19] text-slate-200"
                : "border-slate-200 bg-white"
          } ${
            rightTocOpen
              ? "translate-x-0 w-72 sm:w-80 shadow-xl lg:shadow-none"
              : "translate-x-full lg:translate-x-0 w-72 sm:w-80 lg:w-0 lg:border-l-0 shadow-none"
          }`}
          aria-label="Outline navigation drawer"
        >
          <div className="w-72 sm:w-80 h-full flex flex-col p-5 pb-16 shrink-0">
            <div data-reader-sidebar-heading className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-[#00D2B4]">
                  toc
                </span>
                <div>
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 leading-none">
                    {activeTab === "theory"
                      ? "Book Mode Outline"
                      : activeTab === "explanation"
                        ? "Explanation Outline"
                        : activeTab === "textbook"
                          ? "Book Pages Outline"
                          : activeTab === "exercise"
                            ? "Practice Outline"
                            : activeTab === "examples"
                              ? "Examples Outline"
                              : activeTab === "lecture"
                                ? "Lecture Outline"
                                : "Outline"}
                  </h5>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {activeTab === "exercise" && exerciseQuestions && exerciseQuestions.length > 0
                      ? `${exerciseScope === "all" ? exerciseQuestions.length : activeSubtopicQuestions.length} Questions (${exerciseScope === "all" ? "Full Book" : "Subtopic"})`
                      : `${currentToc.length} items • ~${readTimeMinutes} min`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRightTocOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                aria-label="Close outline drawer"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>

            {/* Scope Switcher Inside Outline Drawer */}
            {activeTab === "exercise" &&
            exerciseQuestions &&
            exerciseQuestions.length > 0 &&
            currentSubtopic &&
            currentSubtopic.questionNumbers.length > 0 &&
            currentSubtopic.questionNumbers.length < exerciseQuestions.length ? (
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-[11px] font-semibold mb-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setExerciseScope("subtopic")}
                  className={`flex-1 py-1.5 px-2 text-center rounded-lg transition-all cursor-pointer ${
                    exerciseScope === "subtopic"
                      ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  This Concept ({activeSubtopicQuestions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setExerciseScope("all")}
                  className={`flex-1 py-1.5 px-2 text-center rounded-lg transition-all cursor-pointer ${
                    exerciseScope === "all"
                      ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All Questions ({exerciseQuestions.length})
                </button>
              </div>
            ) : null}

            <nav className="flex-1 min-h-0 space-y-1 overflow-y-auto border-l-2 border-slate-100 pr-1">
              {activeTab === "exercise" && exerciseQuestions && exerciseQuestions.length > 0 ? (
                <div className="space-y-1.5 pt-1">
                  {(exerciseScope === "all" ? exerciseQuestions : activeSubtopicQuestions).map((q) => {
                    const isQuestionActive = activeExerciseQuestionNum === q.number;
                    const isExpanded = expandedQuestionsMap[q.number] ?? isQuestionActive;
                    const parts = q.parts ?? [];
                    const hasParts = parts.length > 0;

                    return (
                      <div key={q.number} className="rounded-lg transition-colors">
                        <div
                          className={`flex items-center justify-between gap-1 py-1.5 px-2 rounded-lg text-xs transition-all ${
                            isQuestionActive
                              ? "bg-slate-100 font-bold text-[#0F172A] ring-1 ring-[#00D2B4]"
                              : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectExerciseQuestion(
                                q.number,
                                parts[0]?.label ?? null,
                              );
                              if (typeof window !== "undefined" && window.innerWidth < 1024) {
                                setRightTocOpen(false);
                              }
                            }}
                            className="flex-1 flex items-baseline gap-1.5 min-w-0 text-left cursor-pointer"
                          >
                            <span className="font-mono font-bold text-[11px] text-[#00A890] shrink-0">
                              Q{q.number}
                            </span>
                            <span className="min-w-0 text-xs line-clamp-1 leading-snug">
                              {renderNavLabel(q.statement) || `Question ${q.number}`}
                            </span>
                          </button>

                          {hasParts ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleQuestionExpanded(q.number);
                              }}
                              className="p-1 rounded hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-colors shrink-0 cursor-pointer"
                              aria-label={isExpanded ? "Collapse parts" : "Expand parts"}
                            >
                              <span className="material-symbols-outlined text-[15px] block">
                                {isExpanded ? "expand_more" : "chevron_right"}
                              </span>
                            </button>
                          ) : null}
                        </div>

                        {/* Collapsible Sub-Questions / Parts */}
                        {hasParts && isExpanded ? (
                          <div className="ml-4 pl-2 my-1 border-l-2 border-slate-200 space-y-0.5">
                            {parts.map((p) => {
                              const isPartActive =
                                isQuestionActive &&
                                activeExercisePartLabel?.trim().toLowerCase() ===
                                  p.label.trim().toLowerCase();

                              return (
                                <button
                                  key={p.label}
                                  type="button"
                                  onClick={() => {
                                    handleSelectExerciseQuestion(q.number, p.label);
                                    if (typeof window !== "undefined" && window.innerWidth < 1024) {
                                      setRightTocOpen(false);
                                    }
                                  }}
                                  className={`w-full flex items-baseline gap-2 py-1 px-2 rounded-md text-[11px] transition-all text-left cursor-pointer ${
                                    isPartActive
                                      ? "bg-[#E6FAF7] font-bold text-[#00A890] ring-1 ring-[#00D2B4]"
                                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                  }`}
                                >
                                  <span className="font-mono font-semibold shrink-0">
                                    ({p.label})
                                  </span>
                                  <span className="min-w-0 text-xs line-clamp-1 leading-snug">
                                    {renderNavLabel(p.text || `Part (${p.label})`)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}

                  {exerciseScope === "subtopic" &&
                  exerciseQuestions.length > activeSubtopicQuestions.length ? (
                    <button
                      type="button"
                      onClick={() => setExerciseScope("all")}
                      className="w-full mt-3 py-2 px-3 rounded-xl border border-dashed border-slate-300 hover:border-[#00D2B4] hover:bg-teal-50/50 text-[11px] text-slate-600 hover:text-[#00A890] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">add_circle</span>
                      <span>Show All {exerciseQuestions.length} Book Questions</span>
                    </button>
                  ) : null}
                </div>
              ) : currentToc.length === 0 ? (
                <div className="pl-3 text-xs text-slate-400">No outline items available</div>
              ) : (
                flattenToc(currentToc).map((item, idx) => {
                  const isActive = activeTocId === item.id;
                  return (
                    <a
                      key={`${item.id}-${idx}`}
                      className={`block py-1.5 transition-all text-xs -ml-[2px] leading-snug rounded-r ${
                        item.depth <= 2
                          ? "pl-3.5 pr-2 font-medium"
                          : "pl-6 pr-2 text-[11px]"
                      } ${
                        isActive
                          ? "border-l-2 border-[#00D2B4] font-bold text-[#0F172A] bg-slate-100/80"
                          : "border-l-2 border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300"
                      }`}
                      href={`#${item.id}`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(item.id);
                        if (typeof window !== "undefined" && window.innerWidth < 1024) {
                          setRightTocOpen(false);
                        }
                      }}
                    >
                      <span className="line-clamp-2">{renderNavLabel(item.text)}</span>
                    </a>
                  );
                })
              )}
            </nav>

            {/* Quick-action to Lesson Discussion */}
            <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800 shrink-0">
              <a
                href="#lesson-discussion"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("aiml:open-discussion"));
                    if (window.innerWidth < 1024) {
                      setRightTocOpen(false);
                    }
                  }
                }}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-[#0F172A] border border-slate-200 transition-colors text-xs font-semibold cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">forum</span>
                  <span>Lesson Discussion</span>
                </div>
                <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
              </a>
            </div>
          </div>
        </aside>}

        {/* Floating Zen Focus Mode Exit Pill */}
        {zenMode ? (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZenMode(false)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-[#0F172A]/90 text-white px-4 py-2.5 text-xs font-semibold shadow-2xl backdrop-blur-md hover:bg-[#0F172A] hover:scale-105 transition-all cursor-pointer"
              title="Exit Zen Focus Mode (or press Esc)"
            >
              <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">fullscreen_exit</span>
              <span>Exit Zen Mode (Esc)</span>
            </button>
          </div>
        ) : null}

        {/* Textbook Slide-Over Panel */}
        {textbookMarkdown ? (
          <AcademyTextbookPanel
            isOpen={textbookOpen}
            onClose={() => setTextbookOpen(false)}
            title="Textbook Chapter"
            markdown={textbookMarkdown}
          />
        ) : null}
      </div>
    </div>
  );
}
