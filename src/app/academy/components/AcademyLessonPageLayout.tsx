"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import katex from "katex";
import { slugifyHeading } from "@/lib/slugifyHeading";
import type { AcademyTopicMeta } from "@/lib/content/academy";

type TocItem = {
  depth: number;
  id: string;
  text: string;
};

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
  children: React.ReactNode;
};

export default function AcademyLessonPageLayout({
  grade,
  subject,
  categorySlug,
  topicsInCategory,
  currentTopicSlug,
  meta,
  headerTitle,
  headerDescription,
  markdown,
  tocItems,
  sideNavTitle,
  sideNavItems,
  footerNav,
  children,
}: Props) {
  const toc = tocItems && tocItems.length > 0 ? tocItems : extractToc(markdown);

  const displayTitle = normalizeExerciseTitle(
    meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug),
  );

  const effectiveTitle = headerTitle ?? displayTitle;
  const effectiveDescription =
    headerDescription ?? meta?.frontmatter.description ?? "";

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

        const below = withTop
          .filter((e) => e.top >= 0)
          .sort((a, b) => a.top - b.top);
        const best =
          below[0] ?? withTop.sort((a, b) => b.top - a.top)[0] ?? null;
        if (best?.id) setActiveTocId(best.id);
      },
      {
        root: null,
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
        const last = toc[toc.length - 1];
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

  const currentIdx = sortedTopics.findIndex((t) => t.slug === currentTopicSlug);
  const prev = currentIdx > 0 ? sortedTopics[currentIdx - 1] : undefined;
  const next =
    currentIdx >= 0 && currentIdx < sortedTopics.length - 1
      ? sortedTopics[currentIdx + 1]
      : undefined;

  const effectiveSideNavTitle = sideNavTitle ?? titleFromSlug(categorySlug);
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
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 flex bg-[#f7f9fb] sm:-mt-12">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-slate-200 bg-slate-50 pt-4 pb-8 font-[var(--font-ui)] text-sm md:flex">
        <div className="px-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative w-12 h-12 rounded overflow-hidden bg-indigo-100 flex items-center justify-center">
              <span className="material-symbols-outlined text-indigo-800">
                school
              </span>
              <div className="absolute top-0 left-0 w-full h-1 bg-indigo-700" />
            </div>
            <div>
              <h4 className="text-indigo-900 font-bold uppercase tracking-widest text-[10px]">
                {grade.toUpperCase()} · {subject.toUpperCase()}
              </h4>
              <p className="text-slate-500 text-[11px]">
                {effectiveSideNavTitle}
              </p>
            </div>
          </div>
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

        <div className="mt-auto border-t border-slate-200 pt-4">
          <Link
            className="flex items-center gap-3 px-6 py-2 text-slate-500 hover:text-indigo-600 transition-all"
            href={`/academy/${grade}/${subject}`}
          >
            <span className="material-symbols-outlined text-lg">
              arrow_back
            </span>
            <span>Back</span>
          </Link>
        </div>
      </aside>

      <main className="relative min-w-0 flex-grow bg-white min-h-screen md:ml-64 xl:mr-64">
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
                <h4 className="text-indigo-900 font-bold uppercase tracking-widest text-[10px]">
                  {grade.toUpperCase()} · {subject.toUpperCase()}
                </h4>
                <p className="text-slate-500 text-[11px]">
                  {effectiveSideNavTitle}
                </p>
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

          <div className="mt-auto border-t border-slate-200 pt-4">
            <Link
              className="flex items-center gap-3 px-6 py-2 text-slate-500 hover:text-indigo-600 transition-all"
              href={`/academy/${grade}/${subject}`}
              onClick={() => setMobileNavOpen(false)}
            >
              <span className="material-symbols-outlined text-lg">
                arrow_back
              </span>
              <span>Back</span>
            </Link>
          </div>
        </aside>

        <div className="max-w-[980px] mx-auto px-5 py-8 sm:px-6 sm:py-10 md:px-10 md:py-12">
          <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-400 mb-8">
            <Link
              href="/academy"
              className="hover:text-indigo-600 transition-colors"
            >
              Accedmy
            </Link>
            <span className="material-symbols-outlined text-[14px]">
              chevron_right
            </span>
            <Link
              href={`/academy/${grade}`}
              className="hover:text-indigo-600 transition-colors"
            >
              {grade}
            </Link>
            <span className="material-symbols-outlined text-[14px]">
              chevron_right
            </span>
            <Link
              href={`/academy/${grade}/${subject}`}
              className="hover:text-indigo-600 transition-colors"
            >
              {subject}
            </Link>
            <span className="material-symbols-outlined text-[14px]">
              chevron_right
            </span>
            <span className="text-indigo-700">
              {titleFromSlug(categorySlug)}
            </span>
            <span className="material-symbols-outlined text-[14px]">
              chevron_right
            </span>
            <Link
              href={`/academy/${grade}/${subject}/${categorySlug}/${currentTopicSlug}`}
              className="text-indigo-700 hover:text-indigo-900 transition-colors"
            >
              {displayTitle}
            </Link>
          </div>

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

          <header className="mb-12">
            <h1 className="text-3xl leading-[1.2] tracking-[-0.02em] font-semibold text-slate-900 mb-4 sm:text-[40px]">
              {effectiveTitle}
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
            {effectiveDescription ? (
              <p className="mt-6 text-base leading-[1.7] text-slate-600 sm:text-[20px]">
                {renderNavLabel(effectiveDescription)}
              </p>
            ) : null}
          </header>

          <article className="prose prose-slate max-w-none break-words prose-base md:prose-lg prose-h2:text-2xl prose-h2:leading-tight md:prose-h2:text-3xl prose-h3:text-xl md:prose-h3:text-2xl">
            {children}
          </article>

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

      <aside className="hidden xl:block w-64 fixed right-0 top-0 h-screen pt-12 px-6">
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
                {renderNavLabel(item.text)}
              </a>
            ))
          )}
        </nav>
      </aside>
    </div>
  );
}
