"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import katex from "katex";
import AcademyTextbookPanel from "./AcademyTextbookPanel";
import { slugifyHeading } from "@/lib/slugifyHeading";
import type { AcademyTopicMeta } from "@/lib/content/academy";
import {
  isComputerExampleLessonSlug,
  isComputerExerciseLessonSlug,
  isMathExampleLessonSlug,
  isMathExerciseLessonSlug,
  isPhysicsExampleLessonSlug,
  isPhysicsExerciseLessonSlug,
} from "@/lib/content/academyExercises";
import AcademyVideoCard from "./AcademyVideoCard";

type TocItem = {
  depth: number;
  id: string;
  text: string;
  children?: TocItem[];
};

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

function renderNavLabel(label: string) {
  const raw = String(label ?? "").trim();
  if (!raw) return raw;

  const block = raw.match(/\$\$([\s\S]+?)\$\$/);
  if (block) {
    const before = raw.slice(0, block.index ?? 0).trimEnd();
    const expr = (block[1] ?? "").trim();
    const after = raw.slice((block.index ?? 0) + block[0].length).trimStart();

    const html = katex.renderToString(expr, {
      throwOnError: false,
      displayMode: false,
      strict: "ignore",
    });

    return (
      <span className="min-w-0">
        {before ? <span className="mr-1">{before}</span> : null}
        <span
          className="inline-block max-w-full overflow-hidden text-ellipsis align-bottom"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {after ? <span className="ml-1">{after}</span> : null}
      </span>
    );
  }

  const inline = raw.match(/\$([^$\n]+)\$/);
  if (inline) {
    const before = raw.slice(0, inline.index ?? 0).trimEnd();
    const expr = (inline[1] ?? "").trim();
    const after = raw.slice((inline.index ?? 0) + inline[0].length).trimStart();

    const html = katex.renderToString(expr, {
      throwOnError: false,
      displayMode: false,
      strict: "ignore",
    });

    return (
      <span className="min-w-0">
        {before ? <span className="mr-1">{before}</span> : null}
        <span
          className="inline-block max-w-full overflow-hidden text-ellipsis align-bottom"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {after ? <span className="ml-1">{after}</span> : null}
      </span>
    );
  }

  return raw;
}

function titleFromSlug(slug: string) {
  const ex = slug.match(/^exercise-(\d+)-(\d+)$/i);
  if (ex) return `Exercise ${ex[1]}.${ex[2]}`;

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
    computer: "Computer",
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

  for (const line of lines) {
    const m = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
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

type LessonVideoProp = {
  title: string;
  youtubeId?: string | null;
  channelUrl?: string | null;
  thumbnailUrl?: string | null;
  embedUrl?: string | null;
  watchUrl?: string | null;
};

type Props = {
  grade: string;
  subject: string;
  categorySlug: string;
  topicsInCategory: AcademyTopicMeta[];
  currentTopicSlug: string;
  meta?: AcademyTopicMeta;
  headerTitle?: string;
  headerDescription?: string;
  markdown: string;
  tocItems?: TocItem[];
  sideNavTitle?: string;
  sideNavItems?: SideNavItem[];
  footerNav?: React.ReactNode;
  video?: LessonVideoProp | null;
  textbookMarkdown?: string | null;
  children: React.ReactNode;
};

type LessonTopicSet = "exercise" | "examples" | "theory" | "all";

function isExerciseLessonSlug(subject: string, slug: string): boolean {
  if (subject === "physics") return isPhysicsExerciseLessonSlug(slug);
  if (subject === "math") return isMathExerciseLessonSlug(slug);
  if (subject === "computer") return isComputerExerciseLessonSlug(slug);
  return false;
}

function isExampleLessonSlug(subject: string, slug: string): boolean {
  if (subject === "physics") return isPhysicsExampleLessonSlug(slug);
  if (subject === "math") return isMathExampleLessonSlug(slug);
  if (subject === "computer") return isComputerExampleLessonSlug(slug);
  return false;
}

function lessonTopicSet(subject: string, slug: string): LessonTopicSet {
  if (subject !== "physics" && subject !== "math" && subject !== "computer") {
    return "all";
  }
  if (isExerciseLessonSlug(subject, slug)) return "exercise";
  if (isExampleLessonSlug(subject, slug)) return "examples";
  return "theory";
}

function matchesLessonTopicSet(
  subject: string,
  slug: string,
  set: LessonTopicSet,
): boolean {
  if (set === "all") return true;
  if (set === "exercise") return isExerciseLessonSlug(subject, slug);
  if (set === "examples") return isExampleLessonSlug(subject, slug);
  return (
    !isExerciseLessonSlug(subject, slug) && !isExampleLessonSlug(subject, slug)
  );
}

function subjectIndexHrefForSet(
  grade: string,
  subject: string,
  set: LessonTopicSet,
): string {
  if (set === "exercise") {
    return subject === "physics"
      ? `/academy/${grade}/physics?exercise=all`
      : `/academy/${grade}/${subject}?view=exercise`;
  }
  if (set === "examples") {
    return `/academy/${grade}/${subject}?view=examples`;
  }
  return `/academy/${grade}/${subject}`;
}

export default function AcademyLessonPageLayout({
  grade,
  subject,
  categorySlug,
  topicsInCategory,
  currentTopicSlug,
  meta,
  markdown,
  tocItems,
  sideNavItems,
  footerNav,
  video,
  textbookMarkdown,
  children,
}: Props) {
  const toc = tocItems && tocItems.length > 0 ? tocItems : extractToc(markdown);

  const displayTitle = normalizeExerciseTitle(
    meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug),
  );

  const sidebarSubjectTitle = `${subjectDisplayName(subject)} (${grade})`;

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [textbookOpen, setTextbookOpen] = useState(false);
  const [activeTocId, setActiveTocId] = useState<string | null>(
    toc[0]?.id ?? null,
  );

  useEffect(() => {
    if (toc.length === 0) return;

    const flatToc = flattenToc(toc);
    const depthById = new Map(flatToc.map((t) => [t.id, t.depth]));
    const els = flatToc
      .map((t) => document.getElementById(t.id))
      .filter((el): el is HTMLElement => !!el);
    if (els.length === 0) return;

    const scrollRoot = document.getElementById("academy-scroll");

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

    const onScroll = () => {
      const scrollEl = document.documentElement;
      const bottomGap =
        scrollEl.scrollHeight - (scrollEl.scrollTop + scrollEl.clientHeight);
      if (bottomGap <= 2) {
        const last = flatToc[flatToc.length - 1];
        if (last?.id) setActiveTocId(last.id);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [toc]);

  useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash;
      const id = hash.startsWith("#") ? hash.slice(1) : hash;
      if (!id) return;

      let attempts = 0;
      const maxAttempts = 12;

      const tryScroll = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ block: "start" });
          return;
        }

        attempts += 1;
        if (attempts >= maxAttempts) return;
        window.setTimeout(tryScroll, 50);
      };

      tryScroll();
    };

    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => window.removeEventListener("hashchange", scrollToHash);
  }, []);

  const sortedTopicsUnfiltered = [...topicsInCategory].sort((a, b) => {
    const aOrder = a.frontmatter.order;
    const bOrder = b.frontmatter.order;
    if (typeof aOrder === "number" || typeof bOrder === "number") {
      return (aOrder ?? 1e9) - (bOrder ?? 1e9);
    }
    const aTitle = a.frontmatter.title || a.slug;
    const bTitle = b.frontmatter.title || b.slug;
    return aTitle.localeCompare(bTitle);
  });

  const currentTopicSet = lessonTopicSet(subject, currentTopicSlug);

  const sortedTopics = sortedTopicsUnfiltered.filter((t) =>
    matchesLessonTopicSet(subject, t.slug, currentTopicSet),
  );

  const subjectIndexHref = subjectIndexHrefForSet(
    grade,
    subject,
    currentTopicSet,
  );

  const currentIdx = sortedTopics.findIndex((t) => t.slug === currentTopicSlug);
  const prev = currentIdx > 0 ? sortedTopics[currentIdx - 1] : undefined;
  const next =
    currentIdx >= 0 && currentIdx < sortedTopics.length - 1
      ? sortedTopics[currentIdx + 1]
      : undefined;

  const effectiveSideNavItems: SideNavItem[] =
    sideNavItems && sideNavItems.length > 0
      ? sideNavItems
      : sortedTopics.map((t) => {
          const active = t.slug === currentTopicSlug;
          return {
            label: t.frontmatter.title ?? t.slug,
            href: `/academy/${grade}/${subject}/${categorySlug}/${t.slug}`,
            active,
          };
        });

  return (
    <div className="flex min-h-full bg-[#f7f9fb]">
      <aside className="fixed left-0 top-[var(--academy-header-h,0px)] z-40 hidden h-[calc(100vh-var(--academy-header-h,0px))] w-64 flex-col gap-2 border-r border-slate-200 bg-slate-50 py-6 md:flex">
        <div className="mb-6 px-6">
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-700">
              <span
                className="material-symbols-outlined text-white"
                style={{ fontVariationSettings: '"FILL" 1' }}
              >
                terminal
              </span>
            </div>
            <div>
              <div className="text-xs font-black uppercase text-slate-500">
                {subject}
              </div>
              <div className="font-bold text-indigo-900">
                {sidebarSubjectTitle}
              </div>
            </div>
          </div>

          <Link
            className="mt-4 flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
            href={subjectIndexHref}
          >
            <span className="material-symbols-outlined">arrow_back</span>
            Back
          </Link>
        </div>

        <nav className="flex-grow space-y-1 overflow-y-auto">
          {effectiveSideNavItems.map((item) => {
            const active = !!item.active;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "flex items-center gap-3 border-l-4 border-indigo-800 bg-indigo-50 px-6 py-3 font-semibold text-indigo-800 transition-colors duration-150"
                    : "flex items-center gap-3 px-6 py-3 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition-colors duration-150"
                }
              >
                <span className="material-symbols-outlined">menu_book</span>
                <span className="flex min-w-0 items-center gap-2">
                  {item.indent ? (
                    <span className="text-slate-300" aria-hidden>
                      •
                    </span>
                  ) : null}
                  <span className="truncate">{renderNavLabel(item.label)}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-1 px-6">
          <button
            type="button"
            className="mb-4 w-full rounded-lg bg-indigo-900 py-2.5 font-bold text-white transition-colors hover:bg-indigo-700"
          >
            View Certificate
          </button>
          <Link
            href="#"
            className="flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
          >
            <span className="material-symbols-outlined">settings</span>
            Settings
          </Link>
          <Link
            href="#"
            className="flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
          >
            <span className="material-symbols-outlined">contact_support</span>
            Support
          </Link>
        </div>
      </aside>

      <main className="relative min-w-0 flex-grow bg-[#f7f9fb] min-h-screen md:ml-64 xl:mr-64">
        {mobileNavOpen ? (
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 z-40 bg-black/30 md:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
        ) : null}

        <aside
          className={
            mobileNavOpen
              ? "absolute left-0 top-0 z-50 flex h-full w-80 max-w-[85vw] flex-col border-r border-slate-200 bg-slate-50 pt-4 pb-8 text-sm md:hidden"
              : "hidden"
          }
        >
          <div className="mb-6 flex items-center justify-between px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-700">
                <span
                  className="material-symbols-outlined text-white"
                  style={{ fontVariationSettings: '"FILL" 1' }}
                >
                  terminal
                </span>
              </div>
              <div>
                <div className="text-xs font-black uppercase text-slate-500">
                  {subject}
                </div>
                <div className="font-bold text-indigo-900">
                  {sidebarSubjectTitle}
                </div>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700"
              onClick={() => setMobileNavOpen(false)}
            >
              <span className="material-symbols-outlined text-[18px]">
                close
              </span>
            </button>
          </div>

          <Link
            className="mb-2 flex items-center gap-3 px-6 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
            href={subjectIndexHref}
            onClick={() => setMobileNavOpen(false)}
          >
            <span className="material-symbols-outlined">arrow_back</span>
            Back
          </Link>

          <nav className="flex-grow space-y-1 overflow-y-auto">
            {effectiveSideNavItems.map((item) => {
              const active = !!item.active;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={
                    active
                      ? "flex items-center gap-3 border-l-4 border-indigo-800 bg-indigo-50 px-6 py-3 font-semibold text-indigo-800 transition-colors duration-150"
                      : "flex items-center gap-3 px-6 py-3 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition-colors duration-150"
                  }
                >
                  <span className="material-symbols-outlined">menu_book</span>
                  <span className="flex min-w-0 items-center gap-2">
                    {item.indent ? (
                      <span className="text-slate-300" aria-hidden>
                        •
                      </span>
                    ) : null}
                    <span className="truncate">
                      {renderNavLabel(item.label)}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-1 px-6">
            <button
              type="button"
              className="mb-4 w-full rounded-lg bg-indigo-900 py-2.5 font-bold text-white transition-colors hover:bg-indigo-700"
            >
              View Certificate
            </button>
            <Link
              href="#"
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
            >
              <span className="material-symbols-outlined">settings</span>
              Settings
            </Link>
            <Link
              href="#"
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
            >
              <span className="material-symbols-outlined">contact_support</span>
              Support
            </Link>
          </div>
        </aside>

        <div className="sticky top-0 z-30 border-b border-slate-200 bg-[#f7f9fb]">
          <div className="flex items-center justify-start gap-1 overflow-x-auto px-3 py-1 text-[10px] font-medium uppercase tracking-[0.04em] text-slate-400">
            <Link
              href="/academy"
              className="hover:text-indigo-600 transition-colors"
            >
              Academy
            </Link>
            <span className="material-symbols-outlined text-[12px]">
              chevron_right
            </span>
            <Link
              href={`/academy/${grade}`}
              className="hover:text-indigo-600 transition-colors"
            >
              {grade}
            </Link>
            <span className="material-symbols-outlined text-[12px]">
              chevron_right
            </span>
            <Link
              href={`/academy/${grade}/${subject}`}
              className="hover:text-indigo-600 transition-colors"
            >
              {subject}
            </Link>
            <span className="material-symbols-outlined text-[12px]">
              chevron_right
            </span>
            <span className="text-indigo-700">
              {titleFromSlug(categorySlug)}
            </span>
            <span className="material-symbols-outlined text-[12px]">
              chevron_right
            </span>
            <Link
              href={`/academy/${grade}/${subject}/${categorySlug}/${currentTopicSlug}`}
              className="text-indigo-700 hover:text-indigo-900 transition-colors"
            >
              {displayTitle}
            </Link>
          </div>
        </div>

        <div className="w-full px-5 pt-3 pb-8 sm:px-6 md:px-16 md:pt-3 md:pb-12">
          <div className="mb-6 md:hidden">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
              onClick={() => setMobileNavOpen(true)}
            >
              <span className="material-symbols-outlined text-[18px]">
                menu
              </span>
              <span>Contents</span>
            </button>
          </div>

          <article className="prose prose-slate max-w-none break-words prose-base md:prose-lg prose-h2:text-2xl prose-h2:leading-tight md:prose-h2:text-3xl prose-h3:text-xl md:prose-h3:text-2xl">
            {children}
          </article>

          {video ? (
            <AcademyVideoCard
              variant="lesson"
              title={video.title}
              youtubeId={video.youtubeId}
              channelUrl={video.channelUrl}
              thumbnailUrl={video.thumbnailUrl}
              embedUrl={video.embedUrl}
              watchUrl={video.watchUrl}
            />
          ) : null}

          {footerNav ?? (
            <div className="mt-20 flex flex-col gap-8 pt-10 border-t border-slate-200 sm:flex-row sm:items-center sm:justify-between">
              {prev ? (
                <Link
                  href={`/academy/${grade}/${subject}/${categorySlug}/${prev.slug}`}
                  className="flex items-center gap-3 text-slate-500 hover:text-indigo-700 transition-all"
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                  <div className="text-left">
                    <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                      Previous
                    </div>
                    <div className="font-semibold text-sm">
                      {prev.frontmatter.title ?? prev.slug}
                    </div>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {next ? (
                <Link
                  href={`/academy/${grade}/${subject}/${categorySlug}/${next.slug}`}
                  className="flex items-center gap-3 text-indigo-700 hover:text-indigo-900 transition-all text-right sm:justify-end"
                >
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-bold tracking-widest text-indigo-400">
                      Next Lesson
                    </div>
                    <div className="font-semibold text-sm">
                      {next.frontmatter.title ?? next.slug}
                    </div>
                  </div>
                  <span className="material-symbols-outlined">
                    arrow_forward
                  </span>
                </Link>
              ) : null}
            </div>
          )}
        </div>
      </main>

      <aside className="hidden xl:block w-64 fixed right-0 top-[var(--academy-header-h,2.5rem)] z-40 h-[calc(100vh-var(--academy-header-h,2.5rem))] bg-[#f7f9fb] px-6 pt-4">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h5 className="text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-400">
            On this page
          </h5>
          {textbookMarkdown ? (
            <button
              type="button"
              onClick={() => setTextbookOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-indigo-200 hover:text-indigo-700"
            >
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: '"FILL" 1' }}
              >
                book_2
              </span>
              Textbook
            </button>
          ) : null}
        </div>
        <nav className="space-y-3 border-l border-slate-100">
          {toc.length === 0 ? (
            <div className="pl-4 text-xs text-slate-400">No headings yet</div>
          ) : (
            toc.map((item) => {
              const children = item.children ?? [];
              const parentActive =
                activeTocId === item.id ||
                children.some((child) => child.id === activeTocId);
              const parentClass =
                item.depth === 2
                  ? parentActive
                    ? "text-xs font-semibold text-indigo-900"
                    : "text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                  : parentActive
                    ? "text-xs font-medium text-indigo-900"
                    : "text-xs font-medium text-slate-500 hover:text-indigo-700";

              if (children.length === 0) {
                return (
                  <a
                    key={`${item.id}-${item.depth}`}
                    className={
                      item.depth === 2
                        ? activeTocId === item.id
                          ? "block pl-4 pr-2 py-1 text-xs font-semibold text-indigo-900 bg-indigo-50 transition-colors"
                          : "block pl-4 pr-2 py-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 transition-colors"
                        : activeTocId === item.id
                          ? "block pl-6 pr-2 py-1 text-xs font-medium text-indigo-900 bg-indigo-50 transition-colors"
                          : "block pl-6 pr-2 py-1 text-xs font-medium text-slate-500 hover:text-indigo-700 transition-colors"
                    }
                    href={`#${item.id}`}
                    onClick={() => setActiveTocId(item.id)}
                  >
                    {renderNavLabel(item.text)}
                  </a>
                );
              }

              return (
                <details key={`${item.id}-${item.depth}`} className="group/toc">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-1 py-1 pl-4 pr-1">
                    <a
                      className={`${parentClass} min-w-0 truncate transition-colors`}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTocId(item.id);
                      }}
                    >
                      {renderNavLabel(item.text)}
                    </a>
                    <span className="material-symbols-outlined shrink-0 text-[16px] text-slate-400 transition-transform group-open/toc:rotate-180">
                      expand_more
                    </span>
                  </summary>
                  <div className="mt-1 space-y-1">
                    {children.map((child) => (
                      <a
                        key={child.id}
                        className={
                          activeTocId === child.id
                            ? "block pl-6 pr-2 py-1 text-xs font-medium text-indigo-900 bg-indigo-50 transition-colors"
                            : "block pl-6 pr-2 py-1 text-xs font-medium text-slate-500 hover:text-indigo-700 transition-colors"
                        }
                        href={`#${child.id}`}
                        onClick={() => setActiveTocId(child.id)}
                      >
                        {renderNavLabel(child.text)}
                      </a>
                    ))}
                  </div>
                </details>
              );
            })
          )}
        </nav>
      </aside>

      {textbookMarkdown ? (
        <AcademyTextbookPanel
          isOpen={textbookOpen}
          onClose={() => setTextbookOpen(false)}
          title="Textbook"
          markdown={textbookMarkdown}
        />
      ) : null}
    </div>
  );
}
