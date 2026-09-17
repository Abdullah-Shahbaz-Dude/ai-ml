"use client";

import { useState } from "react";
import type { CourseIndexModule } from "../../learn/components/CourseIndexClient";
import type { AcademyVideosFile } from "@/lib/content/academyVideos";
import AcademyVideoCard from "./AcademyVideoCard";

type Props = {
  modules: CourseIndexModule[];
  videos: AcademyVideosFile;
  courseTitle: string;
  courseDescription: string;
};

function videoKeyFromHref(href: string): string {
  const learn = href.match(/^\/learn\/[^/]+\/(.+)$/);
  if (learn?.[1]) return learn[1];
  // /academy/11th/math/complex-numbers/1-1-complex-numbers → complex-numbers/1-1-...
  const academy = href.match(/^\/academy\/[^/]+\/[^/]+\/(.+)$/);
  if (academy?.[1]) return academy[1];
  return href.replace(/^\//, "");
}

function moduleId(mod: CourseIndexModule): string {
  return `${mod.numberLabel}-${mod.title}`;
}

export default function AcademyLecturesView({
  modules,
  videos,
  courseTitle,
  courseDescription,
}: Props) {
  const channelUrl = videos.channelUrl?.trim() || null;
  const attachedCount = Object.values(videos.videos).filter((v) =>
    Boolean(String(v.youtubeId ?? "").trim()),
  ).length;
  const totalLessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  const [openUnitId, setOpenUnitId] = useState<string | null>(null);

  return (
    <div className="w-full max-w-4xl">
      <header className="mb-10 animate-[academy-video-in_0.4s_ease-out_both]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-600">
              Video library
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {courseTitle}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {courseDescription}
            </p>
            <p className="mt-3 text-sm text-slate-500">
              {attachedCount} of {totalLessons} lessons have a video attached
            </p>
          </div>
          {channelUrl ? (
            <a
              href={channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
            >
              <span className="material-symbols-outlined text-[18px]">
                smart_display
              </span>
              Watch on YouTube
            </a>
          ) : null}
        </div>
      </header>

      <div className="flex flex-col gap-2">
        {modules.map((mod) => {
          const id = moduleId(mod);
          const num = mod.numberLabel;
          const isOpen = openUnitId === id;

          return (
            <details
              key={id}
              id={`lectures-unit-${id}`}
              className="group scroll-mt-14 overflow-hidden rounded-xl border border-slate-200 bg-white animate-[academy-video-in_0.5s_ease-out_both]"
              open={isOpen}
            >
              <summary
                className="flex min-h-[calc((100dvh-8.5rem)/7)] cursor-pointer list-none items-center justify-between gap-8 px-8 py-5 transition-colors hover:bg-slate-50"
                onClick={(e) => {
                  e.preventDefault();
                  setOpenUnitId((current) => (current === id ? null : id));
                }}
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-900">
                    {num}
                  </span>
                  <h3 className="min-w-0 truncate whitespace-nowrap text-[24px] font-medium leading-[1.4] text-indigo-900">
                    {mod.title}
                  </h3>
                </div>
                <span className="material-symbols-outlined shrink-0 text-slate-400 transition-transform group-open:rotate-180">
                  expand_more
                </span>
              </summary>

              {isOpen ? (
                <div className="px-6 pb-6 pt-2">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {mod.lessons.map((lesson) => {
                      const key = videoKeyFromHref(lesson.href);
                      const entry = videos.videos[key];
                      const youtubeId = String(entry?.youtubeId ?? "").trim();
                      const title =
                        String(entry?.title ?? "").trim() || lesson.title;
                      return (
                        <AcademyVideoCard
                          key={lesson.href}
                          variant="gallery"
                          title={title}
                          youtubeId={youtubeId || null}
                          channelUrl={channelUrl}
                          lessonHref={lesson.href}
                        />
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </details>
          );
        })}
      </div>
    </div>
  );
}
