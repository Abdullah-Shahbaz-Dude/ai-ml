"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type SectionCard = {
  title: string;
  description: string;
  href: string;
  icon: string;
  variant?: "tall" | "wide" | "image" | "regular";
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export default function LearnLandingClient() {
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

  const cards: SectionCard[] = [
    {
      title: "Math for AI",
      description:
        "Vectors, dot products, chain rule, eigenvectors, and more — with intuition.",
      href: "/learn/math-for-ai",
      icon: "calculate",
      variant: "tall",
    },
    {
      title: "Deep Learning",
      description:
        "Neural networks, CNNs, transformers, and modern architectures.",
      href: "/learn/deep-learning",
      icon: "hub",
      variant: "wide",
    },
    {
      title: "Python",
      description:
        "Programming essentials and advanced concepts for AI and data science.",
      href: "/learn/python",
      icon: "code",
      variant: "regular",
    },
    {
      title: "Machine Learning",
      description:
        "Classic algorithms, evaluation, regularization, and optimization.",
      href: "/learn/machine-learning",
      icon: "psychology",
      variant: "regular",
    },
    {
      title: "Data Handling",
      description:
        "Preprocessing, cleaning, validation, and transformation techniques.",
      href: "/learn/data-handling",
      icon: "database",
      variant: "image",
    },
    {
      title: "AI Engineering",
      description:
        "MLOps, deployment, software engineering, and production systems.",
      href: "/learn/ai-engineering",
      icon: "school",
      variant: "wide",
    },
    {
      title: "AI Specializations",
      description: "Computer Vision, NLP, and applied AI tracks.",
      href: "/learn/ai-specializations",
      icon: "visibility",
      variant: "regular",
    },
    {
      title: "Software Engineering for AI",
      description:
        "Design, testing, reliability, and best practices for AI codebases.",
      href: "/learn/software-engineering-for-ai",
      icon: "gavel",
      variant: "regular",
    },
  ];

  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 sm:-mt-12 min-h-screen bg-[#f7f9fb] font-[var(--font-ui)] text-slate-900">
      <aside className="fixed left-0 top-0 hidden h-full w-64 flex-col space-y-2 border-r border-slate-200 bg-slate-50 pt-20 pb-8 lg:flex">
        <div className="mb-6 px-6">
          <h2 className="text-lg font-black text-slate-900">Course Catalog</h2>
          <p className="text-[10px] uppercase tracking-widest text-slate-500">
            Learning Paths
          </p>
        </div>

        <nav className="flex-1 space-y-1">
          <Link
            href="/learn"
            className="flex items-center gap-3 bg-indigo-50/50 px-6 py-3 text-xs font-bold uppercase tracking-widest text-indigo-900 border-l-4 border-indigo-700 transition-all"
          >
            <span className="material-symbols-outlined">school</span>
            All Courses
          </Link>
          {cards.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="flex items-center gap-3 px-6 py-3 text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
            >
              <span className="material-symbols-outlined">{c.icon}</span>
              {c.title}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-1">
          <Link
            href="#"
            className="flex items-center gap-3 px-6 py-3 text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
          >
            <span className="material-symbols-outlined">settings</span>
            Settings
          </Link>
          <Link
            href="#"
            className="flex items-center gap-3 px-6 py-3 text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
          >
            <span className="material-symbols-outlined">help</span>
            Support
          </Link>
        </div>
      </aside>

      <main className="min-h-screen px-8 pb-16 pt-24 lg:ml-64">
        <div className="mx-auto max-w-[1280px]">
          <header className="mb-12">
            <h1 className="text-[40px] font-semibold tracking-[-0.02em] text-indigo-900 mb-4">
              Visual Exploration
            </h1>
            <p className="max-w-2xl font-[var(--font-article)] text-[20px] leading-[1.7] text-slate-600">
              Discover our curated library of AI modules. Each path is designed
              for clarity, depth, and scholarly excellence.
            </p>
          </header>

          <div className="course-masonry-grid">
            {cards.map((c) => {
              if (c.variant === "wide") {
                return (
                  <Link
                    key={c.href}
                    href={c.href}
                    className="course-masonry-item-wide relative flex cursor-pointer items-center justify-between overflow-hidden bg-indigo-700 p-8 group"
                  >
                    <div className="z-10 max-w-md text-white">
                      <span className="mb-2 block text-[12px] font-semibold uppercase tracking-[0.05em] text-indigo-200">
                        Learning Path
                      </span>
                      <h3 className="text-[24px] font-medium leading-[1.4] mb-4">
                        {c.title}
                      </h3>
                      <span className="inline-flex rounded-lg bg-white px-6 py-2 text-sm font-bold text-indigo-900">
                        Begin Journey
                      </span>
                    </div>
                    <div className="absolute -bottom-12 -right-12 opacity-20 transition-transform group-hover:scale-110">
                      <span className="material-symbols-outlined text-[200px]">
                        {c.icon}
                      </span>
                    </div>
                  </Link>
                );
              }

              if (c.variant === "image") {
                return (
                  <Link
                    key={c.href}
                    href={c.href}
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
                        {c.icon}
                      </span>
                      <h3 className="text-[24px] font-medium leading-[1.4]">
                        {c.title}
                      </h3>
                    </div>
                  </Link>
                );
              }

              const tall = c.variant === "tall";
              return (
                <Link
                  key={c.href}
                  href={c.href}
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
                          {c.icon}
                        </span>
                      </div>
                      <h3 className="text-[24px] font-medium leading-[1.4] text-slate-900">
                        {c.title}
                      </h3>
                      <p className="text-sm text-slate-600">{c.description}</p>
                    </div>
                  ) : (
                    <>
                      <span className="material-symbols-outlined mb-6 block text-3xl text-indigo-800">
                        {c.icon}
                      </span>
                      <h3 className="mb-2 text-[24px] font-medium leading-[1.4] text-slate-900">
                        {c.title}
                      </h3>
                      <p className="text-sm text-slate-600">{c.description}</p>
                    </>
                  )}

                  {tall ? (
                    <div className="mt-4 flex items-center text-sm font-semibold text-indigo-900">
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
