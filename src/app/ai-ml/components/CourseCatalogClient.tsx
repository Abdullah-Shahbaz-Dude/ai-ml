"use client";

import Link from "next/link";
import { useMemo } from "react";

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
  brandLabel?: string;
  sidebarTitle: string;
  sidebarSubtitle: string;
  sidebarItems: NavItem[];
  pageTitle: string;
  pageDescription: string;
  chapters: Chapter[];
  baseHref: string;
};

export default function CourseCatalogClient({
  brandLabel: _brandLabel = "First Principles AI",
  sidebarTitle,
  sidebarSubtitle,
  sidebarItems,
  pageTitle,
  pageDescription,
  chapters,
  baseHref,
}: Props) {
  const backHref =
    sidebarItems.find((item) => item.label === "All Courses")?.href.replace(/^\/learn/, "/ai-ml") ??
    "/ai-ml";

  const cleanSidebarItems = useMemo(() => {
    return sidebarItems.map((item) => ({
      ...item,
      href: item.href.replace(/^\/learn/, "/ai-ml"),
    }));
  }, [sidebarItems]);

  const cleanBaseHref = baseHref.replace(/^\/learn/, "/ai-ml");

  const masonryItems = useMemo(() => {
    return chapters.slice(0, 8).map((ch, index) => {
      const variant =
        index === 0
          ? "tall"
          : index === 1
            ? "wide"
            : index === 3
              ? "featured"
              : "regular";
      return { ch, index, variant } as const;
    });
  }, [chapters]);

  return (
    <div className="flex h-full min-h-screen overflow-hidden bg-[#f7f9fb] text-slate-900 font-sans">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col space-y-2 border-r border-slate-200 bg-white py-6 lg:flex z-20">
        <div className="mb-6 px-6">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-[#00D2B4]" />
            <span className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
              Curriculum Catalog
            </span>
          </div>
          <h2 className="text-xl font-black text-[#0F172A] tracking-tight">{sidebarTitle}</h2>
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono mt-0.5">
            {sidebarSubtitle}
          </p>
          <Link
            className="mt-4 flex items-center gap-2 py-2 text-xs font-bold text-slate-600 hover:text-[#0F172A] transition-colors"
            href={backHref}
          >
            <span className="material-symbols-outlined text-base">
              arrow_back
            </span>
            <span>Back to Tracks</span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2">
          {cleanSidebarItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.active
                  ? "flex items-center gap-3 bg-[#0F172A] px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide text-[#00D2B4] transition-all shadow-xs"
                  : "flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] transition-all"
              }
            >
              <span className={`material-symbols-outlined text-lg ${item.active ? "text-[#00D2B4]" : "text-slate-400"}`}>
                {item.icon ?? "school"}
              </span>
              <span className="line-clamp-1">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-1 border-t border-slate-100 pt-3 px-2">
          <Link
            href="/ai-lab"
            className="flex items-center gap-3 px-4 py-2 text-xs font-mono font-semibold text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 rounded-lg transition-all"
          >
            <span className="material-symbols-outlined text-base text-[#00D2B4]">science</span>
            <span>Visual AI Labs</span>
          </Link>
          <Link
            href="/practice"
            className="flex items-center gap-3 px-4 py-2 text-xs font-mono font-semibold text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 rounded-lg transition-all"
          >
            <span className="material-symbols-outlined text-base text-[#00D2B4]">terminal</span>
            <span>Practice Ground</span>
          </Link>
        </div>
      </aside>

      <main className="min-h-0 flex-1 overflow-y-auto px-6 sm:px-10 pb-20 pt-10 lg:ml-64">
        <div className="mx-auto max-w-6xl">
          <header className="mb-10">
            <span className="px-3 py-1 rounded-full bg-slate-200/70 text-slate-700 font-mono text-xs font-bold uppercase tracking-wider inline-block mb-3">
              Explore Domain Modules
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#0F172A] mb-3">
              {pageTitle}
            </h1>
            <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed font-sans font-normal">
              {pageDescription}
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {masonryItems.map(({ ch, index: _index, variant }) => {
              if (variant === "wide") {
                return (
                  <Link
                    key={ch.slug}
                    href={`${cleanBaseHref}?topic=${encodeURIComponent(ch.title)}`}
                    className="md:col-span-2 relative flex cursor-pointer items-center justify-between overflow-hidden rounded-3xl bg-[#0F172A] p-8 sm:p-10 text-white shadow-xl group border border-slate-800 hover:border-[#00D2B4]/40 transition-all"
                  >
                    <div className="z-10 max-w-md">
                      <span className="mb-2 block text-xs font-mono font-bold uppercase tracking-wider text-[#00D2B4]">
                        Core Domain Architecture
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-extrabold leading-snug mb-3 text-white">
                        {ch.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 mb-6 line-clamp-2 leading-relaxed">
                        {ch.description}
                      </p>
                      <span className="inline-flex items-center gap-2 rounded-xl bg-[#00D2B4] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A] shadow-md group-hover:bg-[#00baa0] transition-colors">
                        <span>Open Module Units</span>
                        <span>→</span>
                      </span>
                    </div>
                    <div className="absolute -bottom-8 -right-8 opacity-10 transition-transform group-hover:scale-110">
                      <span className="material-symbols-outlined text-[200px] text-[#00D2B4]">
                        hub
                      </span>
                    </div>
                  </Link>
                );
              }

              if (variant === "featured") {
                return (
                  <Link
                    key={ch.slug}
                    href={`${cleanBaseHref}?topic=${encodeURIComponent(ch.title)}`}
                    className="relative cursor-pointer overflow-hidden rounded-3xl bg-slate-900 p-8 text-white shadow-lg group border border-slate-800 hover:border-[#00D2B4]/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-2xl bg-[#00D2B4]/10 border border-[#00D2B4]/30 flex items-center justify-center mb-6 text-[#00D2B4]">
                        <span className="material-symbols-outlined text-2xl">
                          insights
                        </span>
                      </div>
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Featured Mastery
                      </span>
                      <h3 className="text-xl font-bold leading-snug text-white mb-2">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                        {ch.description}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs font-mono font-bold text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                      <span>Explore Lessons</span>
                      <span>→</span>
                    </div>
                  </Link>
                );
              }

              return (
                <Link
                  key={ch.slug}
                  href={`${cleanBaseHref}?topic=${encodeURIComponent(ch.title)}`}
                  className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 transition-all hover:border-[#00D2B4] hover:shadow-md shadow-2xs"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 mb-5 group-hover:bg-[#00D2B4]/10 group-hover:text-[#0F766E] transition-colors">
                      <span className="material-symbols-outlined text-xl">
                        code_blocks
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0F172A] mb-2 leading-snug group-hover:text-[#0F766E] transition-colors">
                      {ch.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {ch.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono font-semibold text-slate-500 group-hover:text-[#0F172A]">
                    <span>View Units</span>
                    <span className="material-symbols-outlined text-sm text-[#00D2B4] transition-transform group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
