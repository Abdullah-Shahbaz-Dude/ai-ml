"use client";

import Link from "next/link";
import { useMemo } from "react";

type SectionCard = {
  title: string;
  description: string;
  href: string;
  icon: string;
  variant?: "tall" | "wide" | "image" | "regular";
};

export default function LearnLandingClient() {
  const cards: SectionCard[] = useMemo(
    () => [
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
        title: "Backend Engineering",
        description:
          "APIs, scale, reliability, security, and how production systems stay up.",
        href: "/learn/backend-engineering",
        icon: "dns",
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
    ],
    [],
  );

  return (
    <div className="mx-auto max-w-[1280px]">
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
                  ? "course-masonry-item-tall group flex h-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden border border-slate-200 bg-white p-6 transition-all hover:border-indigo-300"
                  : "group flex h-full min-w-0 cursor-pointer flex-col overflow-hidden border border-slate-200 bg-white p-6 transition-all hover:border-indigo-300"
              }
            >
              {tall ? (
                <div className="min-w-0 space-y-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 transition-transform group-hover:scale-110">
                    <span className="material-symbols-outlined text-4xl text-indigo-800">
                      {c.icon}
                    </span>
                  </div>
                  <h3 className="text-balance break-words text-[22px] font-medium leading-snug text-slate-900">
                    {c.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {c.description}
                  </p>
                </div>
              ) : (
                <>
                  <span className="material-symbols-outlined mb-4 block shrink-0 text-3xl text-indigo-800">
                    {c.icon}
                  </span>
                  <h3 className="mb-2 text-balance break-words text-[22px] font-medium leading-snug text-slate-900">
                    {c.title}
                  </h3>
                  <p className="min-w-0 text-sm leading-relaxed text-slate-600">
                    {c.description}
                  </p>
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
  );
}
