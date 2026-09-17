"use client";

import { useState } from "react";

export type AcademyVideoCardProps = {
  title: string;
  youtubeId?: string | null;
  channelUrl?: string | null;
  thumbnailUrl?: string | null;
  embedUrl?: string | null;
  watchUrl?: string | null;
  /** Compact card for gallery grids */
  variant?: "lesson" | "gallery";
  lessonHref?: string;
};

export default function AcademyVideoCard({
  title,
  youtubeId,
  channelUrl,
  thumbnailUrl,
  embedUrl,
  watchUrl,
  variant = "lesson",
  lessonHref,
}: AcademyVideoCardProps) {
  const [playing, setPlaying] = useState(false);
  const id = String(youtubeId ?? "").trim();
  const hasVideo = Boolean(id);
  const resolvedEmbed =
    embedUrl || (id ? `https://www.youtube.com/embed/${id}` : null);
  const resolvedThumb =
    thumbnailUrl || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null);
  const resolvedWatch =
    watchUrl || (id ? `https://www.youtube.com/watch?v=${id}` : null);

  if (variant === "gallery") {
    return (
      <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md animate-[academy-video-in_0.45s_ease-out_both]">
        {lessonHref ? (
          <a
            href={lessonHref}
            className="absolute inset-0 z-10"
            aria-label={title}
          />
        ) : null}
        <div className="relative aspect-video overflow-hidden bg-slate-100">
          {hasVideo && resolvedThumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolvedThumb}
              alt=""
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-indigo-50">
              <span className="material-symbols-outlined text-5xl text-slate-300">
                videocam
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-indigo-700 shadow-md transition duration-300 group-hover:scale-110">
              <span className="material-symbols-outlined text-[28px]">
                play_arrow
              </span>
            </span>
          </div>
          {!hasVideo ? (
            <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Soon
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-1 px-4 py-3">
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-800">
            {title}
          </h3>
          <p className="text-xs text-slate-500">
            {hasVideo ? "Watch with this lesson" : "Video coming soon"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <section
      className="mt-20 animate-[academy-video-in_0.5s_ease-out_both] h-full w-full max-w-4xl overflow-hidden border border-slate-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md mx-auto"
      aria-label="Lesson video"
    >
      {/* Player */}
      <div className="relative aspect-video bg-slate-100">
        {hasVideo && playing && resolvedEmbed ? (
          <iframe
            src={`${resolvedEmbed}?autoplay=1`}
            title={title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : hasVideo && resolvedThumb ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group relative h-full w-full"
            aria-label={`Play ${title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedThumb}
              alt=""
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />
            <span className="absolute inset-0 bg-slate-900/20 transition group-hover:bg-slate-900/30" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-indigo-700 shadow-lg transition duration-300 group-hover:scale-110">
                <span className="material-symbols-outlined text-[36px]">
                  play_arrow
                </span>
              </span>
            </span>
          </button>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400">
              <span className="material-symbols-outlined text-[32px]">
                movie
              </span>
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-700">
                Video coming soon
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                A lecture for this section will appear here once the YouTube ID
                is attached.
              </p>
            </div>
            {channelUrl ? (
              <a
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:border-indigo-200 hover:bg-indigo-50"
              >
                <span className="material-symbols-outlined text-[16px]">
                  smart_display
                </span>
                Browse channel
              </a>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
