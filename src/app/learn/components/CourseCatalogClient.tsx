"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type NavItem = {
  label: string;
  href: string;
  active?: boolean;
  icon?: string;
};

type Chapter = {
  title: string;
  description: string;
  slug: string;
};

type Props = {
  brandLabel: string;
  sidebarTitle: string;
  sidebarSubtitle: string;
  sidebarItems: NavItem[];
  pageTitle: string;
  pageDescription: string;
  chapters: Chapter[];
  baseHref: string;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export default function CourseCatalogClient({
  brandLabel,
  sidebarTitle,
  sidebarSubtitle,
  sidebarItems,
  pageTitle,
  pageDescription,
  chapters,
  baseHref,
}: Props) {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const scrollHeight = doc.scrollHeight - doc.clientHeight;
      const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      setScrollProgress(clamp(pct, 0, 100));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const masonryItems = useMemo(() => {
    return chapters.slice(0, 8).map((ch, index) => {
      const variant =
        index === 0
          ? "tall"
          : index === 1
            ? "wide"
            : index === 3
              ? "image"
              : "regular";
      return { ch, index, variant } as const;
    });
  }, [chapters]);

  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 sm:-mt-12 min-h-screen bg-[#f7f9fb] font-[var(--font-ui)] text-slate-900">
      <aside className="fixed left-0 top-0 hidden h-full w-64 flex-col space-y-2 border-r border-slate-200 bg-slate-50 pt-20 pb-8 lg:flex">
        <div className="mb-6 px-6">
          <h2 className="font-[var(--font-ui)] text-lg font-black text-slate-900">
            {sidebarTitle}
          </h2>
          <p className="font-[var(--font-ui)] text-[10px] uppercase tracking-widest text-slate-500">
            {sidebarSubtitle}
          </p>
        </div>

        <nav className="flex-1 space-y-1">
          {sidebarItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.active
                  ? "flex items-center gap-3 bg-indigo-50/50 px-6 py-3 font-[var(--font-ui)] text-xs font-bold uppercase tracking-widest text-indigo-900 border-l-4 border-indigo-700 transition-all"
                  : "flex items-center gap-3 px-6 py-3 font-[var(--font-ui)] text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
              }
            >
              <span className="material-symbols-outlined">
                {item.icon ?? "school"}
              </span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-1">
          <Link
            href="#"
            className="flex items-center gap-3 px-6 py-3 font-[var(--font-ui)] text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
          >
            <span className="material-symbols-outlined">settings</span>
            Settings
          </Link>
          <Link
            href="#"
            className="flex items-center gap-3 px-6 py-3 font-[var(--font-ui)] text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
          >
            <span className="material-symbols-outlined">help</span>
            Support
          </Link>
        </div>
      </aside>

      <main className="min-h-screen px-8 pb-16 pt-24 lg:ml-64">
        <div className="mx-auto max-w-[1280px]">
          <header className="mb-12">
            <h1 className="font-[var(--font-ui)] text-[40px] font-semibold tracking-[-0.02em] text-indigo-900 mb-4">
              {pageTitle}
            </h1>
            <p className="max-w-2xl font-[var(--font-article)] text-[20px] leading-[1.7] text-slate-600">
              {pageDescription}
            </p>
          </header>

          <div className="course-masonry-grid">
            {masonryItems.map(({ ch, index, variant }) => {
              if (variant === "wide") {
                return (
                  <Link
                    key={ch.slug}
                    href={`${baseHref}?topic=${encodeURIComponent(ch.title)}`}
                    className="course-masonry-item-wide relative flex cursor-pointer items-center justify-between overflow-hidden bg-indigo-700 p-8 group"
                  >
                    <div className="z-10 max-w-md text-white">
                      <span className="mb-2 block font-[var(--font-ui)] text-[12px] font-semibold uppercase tracking-[0.05em] text-indigo-200">
                        Deep Architecture
                      </span>
                      <h3 className="font-[var(--font-ui)] text-[24px] font-medium leading-[1.4] mb-4">
                        {ch.title}
                      </h3>
                      <span className="inline-flex rounded-lg bg-white px-6 py-2 font-[var(--font-ui)] text-sm font-bold text-indigo-900">
                        Begin Journey
                      </span>
                    </div>
                    <div className="absolute -bottom-12 -right-12 opacity-20 transition-transform group-hover:scale-110">
                      <span className="material-symbols-outlined text-[200px]">
                        hub
                      </span>
                    </div>
                  </Link>
                );
              }

              if (variant === "image") {
                return (
                  <Link
                    key={ch.slug}
                    href={`${baseHref}?topic=${encodeURIComponent(ch.title)}`}
                    className="course-masonry-item-tall relative cursor-pointer overflow-hidden group"
                  >
                    <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-900/80 to-transparent" />
                    <img
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      alt="Course cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBkyzhsk5zJHkOnhkrKWlBjDap0MbBb2AtFXEJgChbujsDzInqlycmjjv8dZrofZwmcKIYC2mkE_za0_f9_DZik-_zSKgsT4Mx1c9YiqnLvpBG2KkCtP8j0YgSScygazRppCageJgTHoIz137JjEAumbUbdORzhjgIDr5xe8KSr9Q2h1EWMjU4cQPdUueoXdIMdURJ5IkOEHDaLxpUlCbgtgYlI0sg6Gjm310qIuDeEd-tFP_IQDi5-wpXUfdW4f8dxVY2MIT_BU8bF"
                    />
                    <div className="absolute bottom-0 left-0 z-20 p-8 text-white">
                      <span className="material-symbols-outlined mb-4 text-4xl">
                        visibility
                      </span>
                      <h3 className="font-[var(--font-ui)] text-[24px] font-medium leading-[1.4]">
                        {ch.title}
                      </h3>
                    </div>
                  </Link>
                );
              }

              const tall = variant === "tall";
              return (
                <Link
                  key={ch.slug}
                  href={`${baseHref}?topic=${encodeURIComponent(ch.title)}`}
                  className={
                    tall
                      ? "course-masonry-item-tall group flex cursor-pointer flex-col justify-between border border-slate-200 bg-white p-8 transition-all hover:border-indigo-300"
                      : "group cursor-pointer border border-slate-200 bg-white p-8 transition-all hover:border-indigo-300"
                  }
                >
                  {tall ? (
                    <div className="space-y-6">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 transition-transform group-hover:scale-110">
                        <span className="material-symbols-outlined text-4xl text-indigo-800">
                          psychology
                        </span>
                      </div>
                      <h3 className="font-[var(--font-ui)] text-[24px] font-medium leading-[1.4] text-slate-900">
                        {ch.title}
                      </h3>
                      <p className="font-[var(--font-ui)] text-sm text-slate-600">
                        {ch.description}
                      </p>
                    </div>
                  ) : (
                    <>
                      <span className="material-symbols-outlined mb-6 block text-3xl text-indigo-800">
                        translate
                      </span>
                      <h3 className="mb-2 font-[var(--font-ui)] text-[24px] font-medium leading-[1.4] text-slate-900">
                        {ch.title}
                      </h3>
                      <p className="font-[var(--font-ui)] text-sm text-slate-600">
                        {ch.description}
                      </p>
                    </>
                  )}

                  {tall ? (
                    <div className="mt-4 flex items-center font-[var(--font-ui)] text-sm font-semibold text-indigo-900">
                      Explore Module
                      <span className="material-symbols-outlined ml-2 text-sm">
                        arrow_forward
                      </span>
                    </div>
                  ) : null}
                </Link>
              );
            })}
          </div>

          <div className="h-20" />
        </div>
      </main>

      <button
        type="button"
        className="fixed bottom-8 right-8 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-900 text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
        aria-label="Add"
      >
        <span className="material-symbols-outlined">add</span>
      </button>

      <div className="fixed left-0 top-16 z-50 h-[2px] w-full bg-slate-100">
        <div
          className="h-full bg-indigo-900"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
    </div>
  );
}
