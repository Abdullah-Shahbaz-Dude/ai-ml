"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import SidebarBackLink from "@/app/components/SidebarBackLink";

export type CourseIndexLesson = {
  label: string;
  title: string;
  href: string;
  status?: "complete" | "play" | "locked";
  required?: boolean;
};

export type CourseIndexModule = {
  numberLabel: string;
  title: string;
  open?: boolean;
  lessons: CourseIndexLesson[];
};

type LessonNode = CourseIndexLesson & {
  code?: string;
  children?: LessonNode[];
};

export type SidebarNavItem = {
  label: string;
  icon: string;
  href?: string;
  active?: boolean;
  children?: SidebarNavItem[];
};

type Props = {
  sidebarKicker: string;
  sidebarTitle: string;
  progressPct: number;
  sidebarNav: SidebarNavItem[];
  courseMetaKickerLeft: string;
  courseMetaKickerRight: string;
  courseTitle: string;
  courseDescription: string;
  modules: CourseIndexModule[];
  sidebarFullHeight?: boolean;
  fullBleed?: boolean;
  sectionTitle?: boolean;
  moduleColumns?: 1 | 2;
  emptyMessage?: string;
  sidebarBackHref?: string;
  /** Replaces the modules / empty-message section (e.g. Lectures gallery). */
  mainOverride?: ReactNode;
  /** Wider main column when showing custom content like a video grid. */
  mainMaxWidthClassName?: string;
};

function format2(n: number) {
  return String(n).padStart(2, "0");
}

function parseLessonCode(label: string): string | undefined {
  const m = label.match(/\bLESSON\s+([0-9]+(?:\.[0-9]+)*)\b/i);
  return m?.[1];
}

function buildLessonTree(lessons: CourseIndexLesson[]): LessonNode[] {
  const nodes: LessonNode[] = lessons.map((l) => ({
    ...l,
    code: parseLessonCode(l.label),
  }));
  const byCode = new Map<string, LessonNode>();
  for (const n of nodes) {
    if (n.code) byCode.set(n.code, n);
  }

  const roots: LessonNode[] = [];

  for (const n of nodes) {
    if (!n.code) {
      roots.push(n);
      continue;
    }

    const parts = n.code.split(".");
    if (parts.length <= 2) {
      roots.push(n);
      continue;
    }

    const parentCode = parts.slice(0, -1).join(".");
    const parent = byCode.get(parentCode);
    if (!parent) {
      roots.push(n);
      continue;
    }

    parent.children = parent.children ?? [];
    parent.children.push(n);
  }

  const isChild = new Set<string>();
  for (const n of nodes) {
    if (n.code) {
      const parts = n.code.split(".");
      if (parts.length > 2) {
        isChild.add(n.code);
      }
    }
  }

  return roots.filter((r) => !r.code || !isChild.has(r.code));
}

function sidebarItemKey(item: SidebarNavItem, index: number) {
  return `${item.href ?? ""}-${item.label}-${index}`;
}

function SidebarLeafLink({
  item,
  nested = false,
}: {
  item: SidebarNavItem;
  nested?: boolean;
}) {
  const href = item.href ?? "#";
  const base = item.active
    ? "flex items-center gap-3 border-l-4 border-indigo-800 bg-indigo-50 py-3 font-semibold text-indigo-800 transition-colors duration-150"
    : "flex items-center gap-3 py-3 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition-colors duration-150";
  const pad = nested ? "px-6 pl-12" : "px-6";

  return (
    <Link href={href} className={`${base} ${pad}`}>
      {item.icon ? (
        <span className="material-symbols-outlined">{item.icon}</span>
      ) : null}
      {item.label}
    </Link>
  );
}

function SidebarNavGroup({ item }: { item: SidebarNavItem }) {
  const childActive = item.children?.some((c) => c.active) ?? false;

  return (
    <details className="group/nav" {...(childActive ? { open: true } : {})}>
      <summary
        className={
          childActive
            ? "flex cursor-pointer list-none items-center gap-3 border-l-4 border-indigo-800 bg-indigo-50 px-6 py-3 font-semibold text-indigo-800 transition-colors duration-150 [&::-webkit-details-marker]:hidden"
            : "flex cursor-pointer list-none items-center gap-3 px-6 py-3 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition-colors duration-150 [&::-webkit-details-marker]:hidden"
        }
      >
        <span className="material-symbols-outlined">{item.icon}</span>
        <span className="flex-1">{item.label}</span>
        <span className="material-symbols-outlined shrink-0 text-base text-slate-400 transition-transform group-open/nav:rotate-180">
          expand_more
        </span>
      </summary>
      <div className="py-1">
        {item.children?.map((child, index) => (
          <SidebarLeafLink
            key={sidebarItemKey(child, index)}
            item={child}
            nested
          />
        ))}
      </div>
    </details>
  );
}

function LessonItem({ lesson }: { lesson: LessonNode }) {
  const statusIcon =
    lesson.status === "complete"
      ? "check_circle"
      : lesson.status === "play"
        ? "play_circle"
        : lesson.status === "locked"
          ? "lock"
          : "arrow_forward";

  const statusClass =
    lesson.status === "complete"
      ? "text-green-600"
      : lesson.status === "play"
        ? "text-indigo-300"
        : lesson.status === "locked"
          ? "text-slate-300"
          : "text-slate-300";

  const hasChildren = (lesson.children?.length ?? 0) > 0;

  if (!hasChildren) {
    return (
      <li className="group/item relative rounded-r-lg py-3 pl-6 transition-colors hover:bg-indigo-50/50">
        <div className="absolute -left-[5px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-slate-300 transition-colors group-hover/item:bg-indigo-700" />
        <div className="flex items-center justify-between gap-4">
          <div
            className={lesson.required ? "flex items-center gap-3" : undefined}
          >
            <div>
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-400">
                {lesson.label}
              </span>
              <span className="text-[16px] font-medium text-slate-900">
                {lesson.title}
              </span>
            </div>
            {lesson.required ? (
              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                REQUIRED
              </span>
            ) : null}
          </div>

          <span
            className={`material-symbols-outlined text-lg ${statusClass}`}
            style={
              lesson.status === "complete"
                ? { fontVariationSettings: '"FILL" 1' }
                : undefined
            }
          >
            {statusIcon}
          </span>
        </div>

        <Link
          href={lesson.href}
          className="absolute inset-0"
          aria-label={lesson.title}
        />
      </li>
    );
  }

  return (
    <li className="relative">
      <details className="group/lesson rounded-r-lg transition-colors hover:bg-indigo-50/50">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-r-lg py-3 pl-6 pr-2">
          <div
            className={lesson.required ? "flex items-center gap-3" : undefined}
          >
            <div>
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-400">
                {lesson.label}
              </span>
              <span className="text-[16px] font-medium text-slate-900">
                {lesson.title}
              </span>
            </div>
            {lesson.required ? (
              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                REQUIRED
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={lesson.href}
              onClick={(e) => e.stopPropagation()}
              className={`material-symbols-outlined text-lg ${statusClass}`}
              style={
                lesson.status === "complete"
                  ? { fontVariationSettings: '"FILL" 1' }
                  : undefined
              }
              aria-label={lesson.title}
            >
              {statusIcon}
            </Link>
            <span className="material-symbols-outlined text-slate-400 transition-transform group-open/lesson:rotate-180">
              expand_more
            </span>
          </div>
        </summary>

        <ul className="ml-10 space-y-0 border-l-2 border-slate-100">
          {lesson.children?.map((child) => (
            <LessonItem key={child.href} lesson={child} />
          ))}
        </ul>
      </details>
    </li>
  );
}

function ModuleList({
  modules,
  startIndex,
  compact,
  openModuleId,
  onToggleModule,
}: {
  modules: CourseIndexModule[];
  startIndex: number;
  compact?: boolean;
  openModuleId?: string | null;
  onToggleModule?: (id: string) => void;
}) {
  return (
    <div className={compact ? "flex flex-col gap-2" : "space-y-4"}>
      {modules.map((m, i) => {
        const moduleIndex = startIndex + i;
        const num = m.numberLabel || format2(moduleIndex + 1);
        const id = `${num}-${m.title}`;
        const isOpen = compact ? openModuleId === id : !!m.open;
        return (
          <details
            key={id}
            id={`module-${id}`}
            className="group scroll-mt-14 overflow-hidden rounded-xl border border-slate-200 bg-white"
            open={isOpen}
          >
            <summary
              className={
                compact
                  ? "flex min-h-[calc((100dvh-8.5rem)/7)] cursor-pointer list-none items-center justify-between gap-8 px-8 py-5 transition-colors hover:bg-slate-50"
                  : "flex cursor-pointer list-none items-center justify-between p-6 transition-colors hover:bg-slate-50"
              }
              onClick={
                compact && onToggleModule
                  ? (e) => {
                      e.preventDefault();
                      onToggleModule(id);
                    }
                  : undefined
              }
            >
              <div
                className={
                  compact
                    ? "flex min-w-0 items-center gap-4"
                    : "flex items-center gap-4"
                }
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-900">
                  {num}
                </span>
                <h3
                  className={
                    compact
                      ? "min-w-0 truncate whitespace-nowrap text-[24px] font-medium leading-[1.4] text-indigo-900"
                      : "text-[24px] font-medium leading-[1.4] text-indigo-900"
                  }
                >
                  {m.title}
                </h3>
              </div>
              <span className="material-symbols-outlined shrink-0 text-slate-400 transition-transform group-open:rotate-180">
                expand_more
              </span>
            </summary>

            <div className="px-6 pb-6 pt-2">
              <ul className="ml-10 space-y-0 border-l-2 border-slate-100">
                {buildLessonTree(m.lessons).map((lesson) => (
                  <LessonItem key={lesson.href} lesson={lesson} />
                ))}
              </ul>
            </div>
          </details>
        );
      })}
    </div>
  );
}

export default function CourseIndexClient({
  sidebarKicker,
  sidebarTitle,
  progressPct: _progressPct,
  sidebarNav,
  courseMetaKickerLeft,
  courseMetaKickerRight,
  courseTitle,
  courseDescription,
  modules,
  sidebarFullHeight = false,
  fullBleed = false,
  sectionTitle = false,
  moduleColumns = 1,
  emptyMessage,
  sidebarBackHref,
  mainOverride,
  mainMaxWidthClassName,
}: Props) {
  const academyLayout = sidebarFullHeight;
  const twoCols = moduleColumns === 2 && !academyLayout;
  const splitAt = Math.ceil(modules.length / 2);
  const [openModuleId, setOpenModuleId] = useState<string | null>(null);
  const fillHeight = twoCols && !openModuleId;

  useEffect(() => {
    if (!openModuleId) return;
    const el = document.getElementById(`module-${openModuleId}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [openModuleId]);

  return (
    <div
      className={
        academyLayout && fullBleed
          ? "flex h-full min-h-0 flex-col overflow-hidden bg-[#f7f9fb] font-[var(--font-ui)] text-slate-900"
          : academyLayout
          ? "min-h-full bg-[#f7f9fb] font-[var(--font-ui)] text-slate-900"
          : twoCols
            ? fillHeight
              ? "flex h-full min-h-0 flex-col overflow-hidden bg-[#f7f9fb] font-[var(--font-ui)] text-slate-900"
              : "min-h-full bg-[#f7f9fb] font-[var(--font-ui)] text-slate-900"
            : "relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 bg-[#f7f9fb] font-[var(--font-ui)] text-slate-900 sm:-mt-12"
      }
    >
      <div
        className={
          twoCols && fillHeight
            ? "flex min-h-0 flex-1"
            : fullBleed
              ? "flex min-h-0 flex-1"
              : "flex min-h-screen"
        }
      >
        <aside
          className={
            sidebarFullHeight
              ? "fixed left-0 top-[var(--academy-header-h,0px)] hidden h-[calc(100vh-var(--academy-header-h,0px))] w-64 flex-col gap-2 border-r border-slate-200 bg-slate-50 py-6 md:flex"
              : "fixed left-0 top-16 hidden h-[calc(100vh-64px)] w-64 flex-col gap-2 border-r border-slate-200 bg-slate-50 py-6 md:flex"
          }
        >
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
                  {sidebarKicker}
                </div>
                <div className="font-bold text-indigo-900">{sidebarTitle}</div>
              </div>
            </div>

            {sidebarBackHref ? (
              <SidebarBackLink
                className="mt-4 flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
                href={sidebarBackHref}
              >
                <span className="material-symbols-outlined text-lg">
                  arrow_back
                </span>
                <span>Back</span>
              </SidebarBackLink>
            ) : null}
          </div>

          <nav className="flex-grow space-y-1">
            {sidebarNav.map((item, index) =>
              item.children && item.children.length > 0 ? (
                <SidebarNavGroup key={sidebarItemKey(item, index)} item={item} />
              ) : (
                <SidebarLeafLink
                  key={sidebarItemKey(item, index)}
                  item={item}
                />
              ),
            )}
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

        <main
          className={
            academyLayout
              ? "min-h-0 flex-1 overflow-y-auto p-4 md:ml-64 md:px-16 md:py-6"
              : twoCols
                ? fillHeight
                  ? "flex min-h-0 flex-1 flex-col overflow-hidden p-4 md:ml-64 md:px-16 md:py-6"
                  : "flex-grow overflow-y-auto p-4 md:ml-64 md:px-16 md:py-6"
                : "flex-grow p-4 md:ml-64 md:p-12"
          }
        >
          <div
            className={
              academyLayout
                ? `w-full ${mainMaxWidthClassName ?? "max-w-3xl"}`
                : twoCols
                  ? fillHeight
                    ? "flex min-h-0 w-full flex-1 flex-col"
                    : "w-full"
                  : "mx-auto max-w-[800px]"
            }
          >
            {!mainOverride &&
            (courseMetaKickerLeft ||
              courseMetaKickerRight ||
              courseTitle ||
              courseDescription) ? (
              <header
                className={
                  academyLayout ||
                  sectionTitle ||
                  !(courseTitle || courseDescription)
                    ? "mb-8"
                    : "mb-20"
                }
              >
                {courseMetaKickerLeft || courseMetaKickerRight ? (
                  <div className="mb-4 flex items-center gap-2">
                    {courseMetaKickerLeft ? (
                      <span className="rounded bg-indigo-100 px-2 py-1 text-[12px] font-semibold uppercase text-indigo-800">
                        {courseMetaKickerLeft}
                      </span>
                    ) : null}
                    {courseMetaKickerRight ? (
                      <span className="text-sm text-slate-500">
                        {courseMetaKickerRight}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                {courseTitle ? (
                  <h1
                    className={
                      academyLayout
                        ? "mb-4 text-[40px] font-semibold tracking-[-0.02em] text-indigo-950"
                        : sectionTitle
                          ? "text-sm font-semibold uppercase tracking-[0.08em] text-slate-500"
                          : "mb-4 text-[40px] font-semibold tracking-[-0.02em] text-indigo-950"
                    }
                  >
                    {courseTitle}
                  </h1>
                ) : null}
                {courseDescription ? (
                  <p className="max-w-2xl font-[var(--font-article)] text-[20px] leading-[1.7] text-slate-600">
                    {courseDescription}
                  </p>
                ) : null}
              </header>
            ) : null}

            <section className={twoCols && fillHeight ? "min-h-0 flex-1" : undefined}>
              {mainOverride ? (
                mainOverride
              ) : modules.length === 0 ? (
                emptyMessage ? (
                  <p className="rounded-xl border border-slate-200 bg-white px-5 py-8 text-[16px] text-slate-600">
                    {emptyMessage}
                  </p>
                ) : null
              ) : academyLayout || !twoCols ? (
                academyLayout ? (
                  <div className="grid grid-cols-1 gap-3">
                    <ModuleList
                      modules={modules}
                      startIndex={0}
                      compact
                      openModuleId={openModuleId}
                      onToggleModule={(id) =>
                        setOpenModuleId((current) =>
                          current === id ? null : id,
                        )
                      }
                    />
                  </div>
                ) : (
                  <ModuleList modules={modules} startIndex={0} />
                )
              ) : (
                <div
                  className={
                    fillHeight
                      ? "grid h-full min-h-0 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4"
                      : "grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4"
                  }
                >
                  <ModuleList
                    modules={modules.slice(0, splitAt)}
                    startIndex={0}
                    compact
                    openModuleId={openModuleId}
                    onToggleModule={(id) =>
                      setOpenModuleId((current) => (current === id ? null : id))
                    }
                  />
                  <ModuleList
                    modules={modules.slice(splitAt)}
                    startIndex={splitAt}
                    compact
                    openModuleId={openModuleId}
                    onToggleModule={(id) =>
                      setOpenModuleId((current) => (current === id ? null : id))
                    }
                  />
                </div>
              )}
            </section>

            {academyLayout || twoCols ? null : <div className="h-30" />}
          </div>
        </main>
      </div>
    </div>
  );
}
