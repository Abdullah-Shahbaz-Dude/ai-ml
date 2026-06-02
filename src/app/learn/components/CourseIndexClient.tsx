"use client";

import Link from "next/link";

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

type SidebarNavItem = {
  label: string;
  icon: string;
  href: string;
  active?: boolean;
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
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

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

export default function CourseIndexClient({
  sidebarKicker,
  sidebarTitle,
  progressPct,
  sidebarNav,
  courseMetaKickerLeft,
  courseMetaKickerRight,
  courseTitle,
  courseDescription,
  modules,
}: Props) {
  const pct = clamp(progressPct, 0, 100);

  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 sm:-mt-12 bg-[#f7f9fb] font-[var(--font-ui)] text-slate-900">
      <div className="flex min-h-screen">
        <aside className="fixed left-0 top-16 hidden h-[calc(100vh-64px)] w-64 flex-col gap-2 border-r border-slate-200 bg-slate-50 py-6 md:flex">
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

            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-indigo-900"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-1 text-[10px] font-bold text-slate-500">
              {Math.round(pct)}% COMPLETED
            </div>
          </div>

          <nav className="flex-grow space-y-1">
            {sidebarNav.map((item, index) => (
              <Link
                key={`${item.href}-${item.label}-${index}`}
                href={item.href}
                className={
                  item.active
                    ? "flex items-center gap-3 border-l-4 border-indigo-800 bg-indigo-50 px-6 py-3 font-semibold text-indigo-800 transition-colors duration-150"
                    : "flex items-center gap-3 px-6 py-3 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition-colors duration-150"
                }
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                {item.label}
              </Link>
            ))}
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

        <main className="flex-grow p-4 md:ml-64 md:p-12">
          <div className="mx-auto max-w-[800px]">
            <header className="mb-20">
              <div className="mb-4 flex items-center gap-2">
                <span className="rounded bg-indigo-100 px-2 py-1 text-[12px] font-semibold uppercase text-indigo-800">
                  {courseMetaKickerLeft}
                </span>
                <span className="text-sm text-slate-500">
                  {courseMetaKickerRight}
                </span>
              </div>
              <h1 className="mb-4 text-[40px] font-semibold tracking-[-0.02em] text-indigo-950">
                {courseTitle}
              </h1>
              <p className="max-w-2xl font-[var(--font-article)] text-[20px] leading-[1.7] text-slate-600">
                {courseDescription}
              </p>
            </header>

            <section className="space-y-4">
              {modules.map((m, moduleIndex) => {
                const num = m.numberLabel || format2(moduleIndex + 1);
                return (
                  <details
                    key={`${num}-${m.title}`}
                    className="group overflow-hidden rounded-xl border border-slate-200 bg-white"
                    open={m.open}
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between p-6 transition-colors hover:bg-slate-50">
                      <div className="flex items-center gap-4">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-900">
                          {num}
                        </span>
                        <h3 className="text-[24px] font-medium leading-[1.4] text-indigo-900">
                          {m.title}
                        </h3>
                      </div>
                      <span className="material-symbols-outlined text-slate-400 transition-transform group-open:rotate-180">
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
            </section>

            <div className="h-20" />
          </div>
        </main>
      </div>
    </div>
  );
}
