"use client";

import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import { slugifyHeading } from "@/lib/slugifyHeading";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import AcademyVideoCard from "@/app/academy/components/AcademyVideoCard";

type TocItem = {
  depth: number;
  id: string;
  text: string;
};

export function extractToc(markdown: string): TocItem[] {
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

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export type LessonSideNavItem = {
  label: string;
  href: string;
  active?: boolean;
};

type LessonVideoProp = {
  title: string;
  youtubeId?: string | null;
  channelUrl?: string | null;
  thumbnailUrl?: string | null;
  embedUrl?: string | null;
  watchUrl?: string | null;
};

type Props = {
  sectionLabel: string;
  sectionSlug: string;
  categorySlug: string;
  topicsInCategory: LearnTopicMeta[];
  currentTopicSlug: string;
  meta?: LearnTopicMeta;
  markdown: string;
  children: ReactNode;
  sideNavItems?: LessonSideNavItem[];
  backHref?: string;
  sidebarKicker?: string;
  sidebarTitle?: string;
  variant?: "default" | "academy";
  video?: LessonVideoProp | null;
};

export default function LessonPageLayout({
  sectionLabel,
  sectionSlug,
  categorySlug,
  topicsInCategory,
  currentTopicSlug,
  meta,
  markdown,
  children,
  sideNavItems,
  backHref,
  sidebarKicker,
  sidebarTitle,
  variant = "default",
  video = null,
}: Props) {
  const toc = extractToc(markdown);
  const mainRef = useRef<HTMLElement>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTocId, setActiveTocId] = useState<string | null>(
    toc[0]?.id ?? null,
  );

  useEffect(() => {
    if (toc.length === 0) return;

    const els = toc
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
          }))
          .filter((e) => !!e.id);
        if (withTop.length === 0) return;

        // Prefer the heading closest to the top of the viewport.
        // If none are below the top (top >= 0), use the one closest above it.
        const below = withTop
          .filter((e) => e.top >= 0)
          .sort((a, b) => a.top - b.top);
        const best =
          below[0] ?? withTop.sort((a, b) => b.top - a.top)[0] ?? null;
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
      const scrollEl = scrollRoot ?? document.documentElement;
      const bottomGap =
        scrollEl.scrollHeight - (scrollEl.scrollTop + scrollEl.clientHeight);
      if (bottomGap <= 2) {
        const last = toc[toc.length - 1];
        if (last?.id) setActiveTocId(last.id);
      }
    };

    const scrollTarget: HTMLElement | Window = scrollRoot ?? window;
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      scrollTarget.removeEventListener("scroll", onScroll);
    };
  }, [toc]);

  const sortedTopics = [...topicsInCategory].sort((a, b) => {
    const aOrder = a.frontmatter.order;
    const bOrder = b.frontmatter.order;
    if (typeof aOrder === "number" || typeof bOrder === "number") {
      return (aOrder ?? 1e9) - (bOrder ?? 1e9);
    }
    const aTitle = a.frontmatter.title || a.slug;
    const bTitle = b.frontmatter.title || b.slug;
    return aTitle.localeCompare(bTitle);
  });

  const derivedNav: LessonSideNavItem[] = sortedTopics.map((t) => ({
    label: t.frontmatter.title ?? t.slug,
    href: `/learn/${sectionSlug}/${categorySlug}/${t.slug}`,
    active: t.slug === currentTopicSlug,
  }));
  const navItems =
    sideNavItems && sideNavItems.length > 0 ? sideNavItems : derivedNav;
  const currentNavIdx = navItems.findIndex((t) => t.active);
  const prevNav = currentNavIdx > 0 ? navItems[currentNavIdx - 1] : undefined;
  const nextNav =
    currentNavIdx >= 0 && currentNavIdx < navItems.length - 1
      ? navItems[currentNavIdx + 1]
      : undefined;
  const indexHref = backHref ?? `/learn/${sectionSlug}`;
  const academy = variant === "academy";
  const kicker = sidebarKicker ?? sectionLabel;
  const title = sidebarTitle ?? titleFromSlug(categorySlug);

  return (
    <div className="flex h-full min-h-0 overflow-hidden bg-[#f7f9fb]">
      <aside
        className={
          academy
            ? "fixed left-0 top-0 hidden h-screen w-64 flex-col gap-2 border-r border-slate-200 bg-slate-50 py-6 md:flex"
            : "fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-slate-200 bg-slate-50 pt-4 pb-8 font-[var(--font-ui)] text-sm md:flex"
        }
      >
        <div className={academy ? "mb-6 px-6" : "px-6 mb-8"}>
          <div
            className={
              academy
                ? "mb-2 flex items-center gap-3"
                : "flex items-center gap-3 mb-4"
            }
          >
            {academy ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-700">
                <span
                  className="material-symbols-outlined text-white"
                  style={{ fontVariationSettings: '"FILL" 1' }}
                >
                  terminal
                </span>
              </div>
            ) : (
              <div className="relative w-12 h-12 rounded overflow-hidden bg-indigo-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-indigo-800">
                  school
                </span>
                <div className="absolute top-0 left-0 w-full h-1 bg-indigo-700" />
              </div>
            )}
            <div>
              {academy ? (
                <>
                  <div className="text-xs font-black uppercase text-slate-500">
                    {kicker}
                  </div>
                  <div className="font-bold text-indigo-900">{title}</div>
                </>
              ) : (
                <>
                  <h4 className="text-indigo-900 font-bold uppercase tracking-widest text-[10px]">
                    {sectionLabel}
                  </h4>
                  <p className="text-slate-500 text-[11px]">
                    {titleFromSlug(categorySlug)}
                  </p>
                </>
              )}
            </div>
          </div>
          {academy ? (
            <Link
              className="mt-4 flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
              href={indexHref}
            >
              <span className="material-symbols-outlined text-lg">
                arrow_back
              </span>
              <span>Back</span>
            </Link>
          ) : null}
        </div>

        <nav className="flex-grow space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = !!item.active;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  academy
                    ? active
                      ? "flex items-center gap-3 border-l-4 border-indigo-800 bg-indigo-50 px-6 py-3 font-semibold text-indigo-800 transition-colors duration-150"
                      : "flex items-center gap-3 px-6 py-3 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition-colors duration-150"
                    : active
                      ? "flex items-center gap-3 px-6 py-3 border-l-4 border-indigo-800 bg-indigo-50/50 text-indigo-900 font-bold transition-all"
                      : "flex items-center gap-3 px-6 py-3 text-slate-600 hover:bg-slate-100 transition-all"
                }
              >
                <span
                  className="material-symbols-outlined text-lg"
                  style={
                    active ? { fontVariationSettings: "'FILL' 1" } : undefined
                  }
                >
                  menu_book
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {academy ? null : (
          <div className="mt-auto border-t border-slate-200 pt-4">
            <Link
              className="flex items-center gap-3 px-6 py-2 text-slate-500 hover:text-indigo-600 transition-all"
              href={indexHref}
            >
              <span className="material-symbols-outlined text-lg">
                arrow_back
              </span>
              <span>Back to syllabus</span>
            </Link>
          </div>
        )}
      </aside>

      <main
        ref={mainRef}
        className={
          academy
            ? "relative min-h-0 min-w-0 flex-1 overflow-y-auto bg-[#f7f9fb] md:ml-64 xl:mr-64"
            : "relative min-h-0 min-w-0 flex-1 overflow-y-auto bg-white md:ml-64 xl:mr-64"
        }
      >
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
          <div className="px-6 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded overflow-hidden bg-indigo-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-indigo-800">
                  school
                </span>
                <div className="absolute top-0 left-0 w-full h-1 bg-indigo-700" />
              </div>
              <div>
                {academy ? (
                  <>
                    <div className="text-xs font-black uppercase text-slate-500">
                      {kicker}
                    </div>
                    <div className="font-bold text-indigo-900">{title}</div>
                  </>
                ) : (
                  <>
                    <h4 className="text-indigo-900 font-bold uppercase tracking-widest text-[10px]">
                      {sectionLabel}
                    </h4>
                    <p className="text-slate-500 text-[11px]">
                      {titleFromSlug(categorySlug)}
                    </p>
                  </>
                )}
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

          {academy ? (
            <Link
              className="mb-2 flex items-center gap-3 px-6 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
              href={indexHref}
              onClick={() => setMobileNavOpen(false)}
            >
              <span className="material-symbols-outlined text-lg">
                arrow_back
              </span>
              <span>Back</span>
            </Link>
          ) : null}

          <nav className="flex-grow space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const active = !!item.active;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={
                    academy
                      ? active
                        ? "flex items-center gap-3 border-l-4 border-indigo-800 bg-indigo-50 px-6 py-3 font-semibold text-indigo-800 transition-colors duration-150"
                        : "flex items-center gap-3 px-6 py-3 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition-colors duration-150"
                      : active
                        ? "flex items-center gap-3 px-6 py-3 border-l-4 border-indigo-800 bg-indigo-50/50 text-indigo-900 font-bold transition-all"
                        : "flex items-center gap-3 px-6 py-3 text-slate-600 hover:bg-slate-100 transition-all"
                  }
                >
                  <span
                    className="material-symbols-outlined text-lg"
                    style={
                      active ? { fontVariationSettings: "'FILL' 1" } : undefined
                    }
                  >
                    menu_book
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {academy ? null : (
            <div className="mt-auto border-t border-slate-200 pt-4">
              <Link
                className="flex items-center gap-3 px-6 py-2 text-slate-500 hover:text-indigo-600 transition-all"
                href={indexHref}
                onClick={() => setMobileNavOpen(false)}
              >
                <span className="material-symbols-outlined text-lg">
                  arrow_back
                </span>
                <span>Back to syllabus</span>
              </Link>
            </div>
          )}
        </aside>

        {academy ? (
          <div className="sticky top-0 z-30 border-b border-slate-200 bg-[#f7f9fb]">
            <div className="flex items-center justify-start gap-1 overflow-x-auto px-3 py-1 text-[10px] font-medium uppercase tracking-[0.04em] text-slate-400">
              <Link
                href="/learn"
                className="hover:text-indigo-600 transition-colors"
              >
                Learn
              </Link>
              <span className="material-symbols-outlined text-[12px]">
                chevron_right
              </span>
              <Link
                href={indexHref}
                className="hover:text-indigo-600 transition-colors"
              >
                {sectionLabel}
              </Link>
              <span className="material-symbols-outlined text-[12px]">
                chevron_right
              </span>
              <span className="text-indigo-700">{title}</span>
            </div>
          </div>
        ) : null}

        <div
          className={
            academy
              ? "w-full px-6 pt-3 pb-8 md:px-8 md:pt-4 md:pb-12"
              : "max-w-[980px] mx-auto px-4 py-8 sm:px-6 sm:py-10 md:px-10 md:py-12"
          }
        >
          {academy ? null : (
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-400 mb-8">
              <span>Learn</span>
              <span className="material-symbols-outlined text-[14px]">
                chevron_right
              </span>
              <Link
                href={indexHref}
                className="hover:text-indigo-600 transition-colors"
              >
                {sectionLabel}
              </Link>
              <span className="material-symbols-outlined text-[14px]">
                chevron_right
              </span>
              <span className="text-indigo-700">
                {titleFromSlug(categorySlug)}
              </span>
            </div>
          )}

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

          {academy ? null : (
            <header className="mb-12">
              <h1 className="text-3xl leading-[1.2] tracking-[-0.02em] font-semibold text-slate-900 mb-4 sm:text-[40px]">
                {meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
              </h1>
              <div className="flex flex-wrap items-center gap-6 text-slate-500">
                {meta?.frontmatter.readingTime ? (
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">
                      schedule
                    </span>
                    <span className="text-sm">
                      {meta.frontmatter.readingTime}
                    </span>
                  </div>
                ) : null}
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">
                    auto_stories
                  </span>
                  <span className="text-sm">Academic Material</span>
                </div>
              </div>
              {meta?.frontmatter.description ? (
                <p className="mt-6 text-base leading-[1.7] text-slate-600 sm:text-[20px]">
                  {meta.frontmatter.description}
                </p>
              ) : null}
            </header>
          )}

          <article className="prose prose-slate w-full max-w-none! break-words prose-base md:prose-lg prose-h2:text-2xl prose-h2:leading-tight md:prose-h2:text-3xl prose-h3:text-xl md:prose-h3:text-2xl">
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

          <div className="mt-20 flex flex-col gap-8 pt-10 border-t border-slate-200 sm:flex-row sm:items-center sm:justify-between">
            {prevNav ? (
              <Link
                href={prevNav.href}
                className="flex items-center gap-3 text-slate-500 hover:text-indigo-700 transition-all"
              >
                <span className="material-symbols-outlined">arrow_back</span>
                <div className="text-left">
                  <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                    Previous
                  </div>
                  <div className="font-semibold text-sm">{prevNav.label}</div>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextNav ? (
              <Link
                href={nextNav.href}
                className="flex items-center gap-3 text-indigo-700 hover:text-indigo-900 transition-all text-right sm:justify-end"
              >
                <div className="text-right">
                  <div className="text-[10px] uppercase font-bold tracking-widest text-indigo-400">
                    Next Lesson
                  </div>
                  <div className="font-semibold text-sm">{nextNav.label}</div>
                </div>
                <span className="material-symbols-outlined">arrow_forward</span>
              </Link>
            ) : null}
          </div>
        </div>
      </main>

      <aside
        className={
          academy
            ? "hidden xl:block w-64 fixed right-0 top-16 z-30 h-[calc(100vh-64px)] bg-[#f7f9fb] px-6 pt-4"
            : "hidden xl:block w-64 fixed right-0 top-16 h-[calc(100vh-64px)] pt-8 px-6"
        }
      >
        <h5 className="text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-400 mb-6">
          On this page
        </h5>
        <nav className="space-y-3 border-l border-slate-100">
          {toc.length === 0 ? (
            <div className="pl-4 text-xs text-slate-400">No headings yet</div>
          ) : (
            toc.map((item) => (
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
                {item.text}
              </a>
            ))
          )}
        </nav>
      </aside>
    </div>
  );
}
