"use client";

import Link from "next/link";
import type {
  CourseExtraItem,
  CourseExtraKind,
} from "@/lib/content/courseExtrasTypes";

type Props = {
  kind: CourseExtraKind;
  title: string;
  description: string;
  items: CourseExtraItem[];
  courseLabel?: string;
};

const KIND_META: Record<
  CourseExtraKind,
  {
    kicker: string;
    icon: string;
    emptyTitle: string;
    emptyBody: string;
    countLabel: (n: number) => string;
  }
> = {
  labs: {
    kicker: "Hands-on practice",
    icon: "terminal",
    emptyTitle: "Labs are on the way",
    emptyBody:
      "Practical labs for this course will appear here as they’re published. Check back soon.",
    countLabel: (n) => (n === 1 ? "1 lab" : `${n} labs`),
  },
  quizzes: {
    kicker: "Check your understanding",
    icon: "quiz",
    emptyTitle: "Quizzes are on the way",
    emptyBody:
      "Short quizzes for this course will appear here as they’re published. Check back soon.",
    countLabel: (n) => (n === 1 ? "1 quiz" : `${n} quizzes`),
  },
  resources: {
    kicker: "Extra materials",
    icon: "folder_open",
    emptyTitle: "Resources are on the way",
    emptyBody:
      "Notes, files, and useful links for this course will appear here as they’re published.",
    countLabel: (n) => (n === 1 ? "1 resource" : `${n} resources`),
  },
};

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function ExtraRow({
  item,
  kindIcon,
}: {
  item: CourseExtraItem;
  kindIcon: string;
}) {
  const available = item.status === "available" && Boolean(item.href);
  const rowClass =
    "group flex w-full items-start gap-4 rounded-xl border border-slate-200 bg-white px-4 py-4 text-left transition sm:px-5 " +
    (available
      ? "hover:border-indigo-300 hover:bg-indigo-50/40"
      : "opacity-90");

  const body = (
    <>
      <span
        className={
          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg " +
          (available
            ? "bg-indigo-100 text-indigo-800"
            : "bg-slate-100 text-slate-500")
        }
        aria-hidden
      >
        <span className="material-symbols-outlined text-[22px]">{kindIcon}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold text-slate-900 group-hover:text-indigo-950">
            {item.title}
          </span>
          {item.badge ? (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              {item.badge}
            </span>
          ) : null}
          {!available ? (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800">
              Coming soon
            </span>
          ) : null}
        </span>
        {item.description ? (
          <span className="mt-1 block text-sm leading-relaxed text-slate-600">
            {item.description}
          </span>
        ) : null}
        {item.meta ? (
          <span className="mt-2 block text-xs font-medium text-slate-500">
            {item.meta}
          </span>
        ) : null}
      </span>
      {available ? (
        <span
          className="material-symbols-outlined mt-1 shrink-0 text-slate-400 transition group-hover:text-indigo-700"
          aria-hidden
        >
          arrow_forward
        </span>
      ) : null}
    </>
  );

  if (available && item.href) {
    if (isExternalHref(item.href)) {
      return (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={rowClass}
        >
          {body}
        </a>
      );
    }
    return (
      <Link href={item.href} className={rowClass}>
        {body}
      </Link>
    );
  }

  return <div className={rowClass}>{body}</div>;
}

export default function CourseExtrasView({
  kind,
  title,
  description,
  items,
  courseLabel,
}: Props) {
  const meta = KIND_META[kind];
  const count = items.length;

  return (
    <div className="w-full max-w-4xl animate-[academy-video-in_0.4s_ease-out_both]">
      <header className="mb-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-600">
          {meta.kicker}
          {courseLabel ? ` · ${courseLabel}` : ""}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          {description}
        </p>
        <p className="mt-3 text-sm text-slate-500">
          {count === 0 ? `0 ${kind} yet` : meta.countLabel(count)}
        </p>
      </header>

      {count === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-gradient-to-b from-white to-slate-50 px-6 py-14 text-center">
          <span
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-800"
            aria-hidden
          >
            <span className="material-symbols-outlined text-[32px]">
              {meta.icon}
            </span>
          </span>
          <h2 className="text-lg font-bold text-slate-900">{meta.emptyTitle}</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            {meta.emptyBody}
          </p>
          <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-400">
            Content will appear here as it’s published
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <ExtraRow key={item.id} item={item} kindIcon={meta.icon} />
          ))}
        </div>
      )}
    </div>
  );
}
