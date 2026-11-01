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
  chapterLabel?: string;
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
  chapterLabel,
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
      <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#00D2B4]/60 dark:hover:border-[#00D2B4]/60 hover:shadow-xl dark:hover:shadow-[0_0_25px_rgba(0,210,180,0.08)]">
        {lessonHref ? (
          <a
            href={`${lessonHref}?tab=lecture`}
            className="absolute inset-0 z-10"
            aria-label={`Open lecture for ${title}`}
          />
        ) : null}

        {/* Thumbnail or Placeholder */}
        <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-[#141414]">
          {hasVideo && resolvedThumb ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolvedThumb}
                alt=""
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors" />
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 dark:from-[#181818] dark:via-[#111111] dark:to-[#0B0B0B] p-4 text-center">
              <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 transition-colors group-hover:text-[#00D2B4]">
                smart_display
              </span>
            </div>
          )}

          {/* Center Play Indicator */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {hasVideo ? (
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#00D2B4] text-slate-950 shadow-lg shadow-[#00D2B4]/30 transition-transform duration-300 group-hover:scale-115">
                <span className="material-symbols-outlined text-[28px] fill-current">
                  play_arrow
                </span>
              </span>
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 dark:bg-[#1A1A1A]/90 text-slate-400 dark:text-slate-500 border border-slate-200/60 dark:border-[#2A2A2A] shadow-xs transition-transform duration-300 group-hover:scale-105">
                <span className="material-symbols-outlined text-[24px]">
                  play_arrow
                </span>
              </span>
            )}
          </div>

          {/* Status Badge */}
          <div className="absolute left-3 top-3 z-1">
            {hasVideo ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#00D2B4] border border-[#00D2B4]/40 backdrop-blur-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-pulse" />
                <span>Recorded</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/70 dark:bg-black/80 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 dark:text-slate-400 border border-slate-700/60 dark:border-[#222222] backdrop-blur-xs">
                <span>In Production</span>
              </span>
            )}
          </div>

          {/* Chapter Pill */}
          {chapterLabel ? (
            <div className="absolute right-3 top-3 z-1">
              <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-mono font-semibold text-slate-200 border border-white/10 backdrop-blur-xs">
                {chapterLabel}
              </span>
            </div>
          ) : null}
        </div>

        {/* Card Details */}
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <h3 className="line-clamp-2 text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white group-hover:text-[#00D2B4] dark:group-hover:text-[#00D2B4] transition-colors leading-snug">
              {title}
            </h3>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
              {hasVideo
                ? "Full conceptual walkthrough and worked problems."
                : "Interactive textbook notes and exercises available."}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1A1A1A] flex items-center justify-between text-xs font-mono font-semibold">
            <span className={hasVideo ? "text-[#00D2B4]" : "text-slate-400 dark:text-slate-500"}>
              {hasVideo ? "Watch Masterclass" : "Study Lesson Notes"}
            </span>
            <span className="material-symbols-outlined text-sm text-[#00D2B4] transition-transform duration-300 group-hover:translate-x-1">
              arrow_forward
            </span>
          </div>
        </div>
      </div>
    );
  }

  // variant === "lesson" (Reader Workstation View)
  return (
    <section
      className="animate-[academy-video-in_0.4s_ease-out_both] w-full max-w-4xl mx-auto overflow-hidden rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] shadow-lg"
      aria-label="Lesson video lecture"
    >
      {/* Player Frame */}
      <div className="relative aspect-video bg-black overflow-hidden">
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
            className="group relative h-full w-full cursor-pointer focus:outline-none"
            aria-label={`Play ${title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedThumb}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-102 opacity-90"
            />
            <div className="absolute inset-0 bg-black/40 transition-colors group-hover:bg-black/25" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 sm:h-20 w-16 sm:w-20 items-center justify-center rounded-full bg-[#00D2B4] text-slate-950 shadow-2xl shadow-[#00D2B4]/40 transition-transform duration-300 group-hover:scale-110">
                <span className="material-symbols-outlined text-[36px] sm:text-[44px] fill-current">
                  play_arrow
                </span>
              </span>
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs font-mono font-semibold drop-shadow-md">
              <span className="flex items-center gap-1.5 bg-black/60 px-3 py-1 rounded-full backdrop-blur-xs border border-white/10">
                <span className="material-symbols-outlined text-sm text-[#00D2B4]">
                  hd
                </span>
                <span>Click to Play Lecture</span>
              </span>
              {resolvedWatch ? (
                <span className="hidden sm:inline-flex items-center gap-1 bg-black/60 px-3 py-1 rounded-full backdrop-blur-xs border border-white/10 text-slate-300">
                  <span>YouTube Stream</span>
                </span>
              ) : null}
            </div>
          </button>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center bg-gradient-to-br from-slate-900 via-[#0E0E0E] to-black text-white p-8">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-800 bg-[#161616] text-[#00D2B4] shadow-inner">
              <span className="material-symbols-outlined text-[36px]">
                smart_display
              </span>
            </span>
            <div className="max-w-md">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#00D2B4]/10 border border-[#00D2B4]/30 text-[#00D2B4] font-mono text-[11px] font-bold uppercase tracking-wider mb-2">
                Production In Progress
              </span>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Lecture Video Scheduled
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
                A dedicated video explanation for <span className="text-white font-medium">"{title}"</span> is currently being produced. Explore the complete theoretical breakdown, interactive mindmaps, and exercises in the tabs above.
              </p>
            </div>
            {channelUrl ? (
              <a
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#00D2B4] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-950 transition hover:bg-[#00baa0] shadow-md shadow-[#00D2B4]/20"
              >
                <span className="material-symbols-outlined text-[16px]">
                  subscriptions
                </span>
                <span>Browse YouTube Channel</span>
              </a>
            ) : null}
          </div>
        )}
      </div>

      {/* Video Details Bar */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#0D0D0D] border-t border-slate-200/80 dark:border-[#1F1F1F] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00D2B4]">
            {hasVideo ? "Masterclass Lecture" : "Topic Overview"}
          </p>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate mt-0.5">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {resolvedWatch ? (
            <a
              href={resolvedWatch}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-[#262626] bg-slate-50 dark:bg-[#161616] px-3.5 py-2 text-xs font-mono font-bold text-slate-700 dark:text-slate-200 hover:border-[#00D2B4]/60 dark:hover:border-[#00D2B4]/60 transition-colors"
            >
              <span className="material-symbols-outlined text-[15px] text-red-500">
                smart_display
              </span>
              <span>Watch on YouTube</span>
            </a>
          ) : null}
          {channelUrl ? (
            <a
              href={channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-[#262626] bg-slate-50 dark:bg-[#161616] px-3.5 py-2 text-xs font-mono font-bold text-slate-700 dark:text-slate-200 hover:border-[#00D2B4]/60 dark:hover:border-[#00D2B4]/60 transition-colors"
            >
              <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">
                open_in_new
              </span>
              <span>Channel</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
