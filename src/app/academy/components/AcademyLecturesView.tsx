"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import styles from "./PublicAcademyLectures.module.css";
import type { CourseIndexModule } from "../../ai-ml/components/CourseIndexClient";
import type { AcademyVideosFile } from "@/lib/content/academyVideos";
import AcademyVideoCard from "./AcademyVideoCard";

type Props = {
  modules: CourseIndexModule[];
  videos: AcademyVideosFile;
  courseTitle: string;
  courseDescription: string;
  compactPublic?: boolean;
};

function videoKeyFromHref(href: string): string {
  const learn = href.match(/^\/ai-ml\/[^/]+\/(.+)$/);
  if (learn?.[1]) return learn[1];
  // /academy/11th/math/complex-numbers/1-1-complex-numbers → complex-numbers/1-1-...
  const academy = href.match(/^\/academy\/[^/]+\/[^/]+\/(.+)$/);
  if (academy?.[1]) return academy[1];
  return href.replace(/^\//, "");
}

/** Preserve textbook numbering, not the array index or padded filename. */
function publicModuleLabel(module: CourseIndexModule, short = false): string {
  const number = Number(module.numberLabel);
  if (!Number.isInteger(number) || number < 1) return module.title;
  const heading = [module.title, ...module.lessons.flatMap(lesson => [lesson.title, ...(lesson.subtopics ?? [])])].find(text => {
    const match = text.trim().match(/^(Unit|Chapter)\s+(\d+)\b/i);
    return match && Number(match[2]) === number;
  });
  const kind = heading?.trim().toLowerCase().startsWith("unit") ? "Unit" : "Chapter";
  const title = module.title.replace(/^(?:Unit|Chapter)\s+\d+\s*[:.\-]?\s*/i, "");
  return short || !title ? `${kind} ${number}` : `${kind} ${number}: ${title}`;
}

export default function AcademyLecturesView({
  modules,
  videos,
  courseTitle,
  courseDescription,
  compactPublic = false,
}: Props) {
  const channelUrl = videos.channelUrl?.trim() || null;
  const attachedCount = Object.values(videos.videos).filter((v) =>
    Boolean(String(v.youtubeId ?? "").trim()),
  ).length;
  const totalLessons = modules.reduce((n, m) => n + m.lessons.length, 0);

  const [selectedChapterIdx, setSelectedChapterIdx] = useState<number | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [selectedVideoKey, setSelectedVideoKey] = useState<string | null>(null);
  const [videoCategory, setVideoCategory] = useState<"all" | "topic" | "example" | "exercise">("all");

  // Flatten all lesson items with metadata
  const allLessonItems = useMemo(() => {
    return modules.flatMap((mod, modIdx) =>
      mod.lessons.map((lesson) => {
        const key = videoKeyFromHref(lesson.href);
        const entry = videos.videos[key];
        const youtubeId = String(entry?.youtubeId ?? "").trim() || null;
        const title = String(entry?.title ?? "").trim() || lesson.title;
        const slug = key.split("/").at(-1) ?? "";
        const category = /^(?:exercise-|review-exercise|questions-)/.test(slug) ? "exercise" as const : /^examples?/.test(slug) ? "example" as const : "topic" as const;
        return {
          category,
          lesson,
          modIdx,
          moduleNumber: mod.numberLabel,
          moduleTitle: mod.title,
          moduleLabel: publicModuleLabel(mod),
          moduleShortLabel: publicModuleLabel(mod, true),
          key,
          youtubeId,
          title,
        };
      }),
    );
  }, [modules, videos]);

  // Filter items based on active chapter, search query, and availability
  const filteredItems = useMemo(() => {
    return allLessonItems.filter((item) => {
      if (selectedChapterIdx !== null && item.modIdx !== selectedChapterIdx) {
        return false;
      }
      if (compactPublic && videoCategory !== "all" && item.category !== videoCategory) return false;
      if (onlyAvailable && !item.youtubeId) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchMod = item.moduleTitle.toLowerCase().includes(q);
        const matchNum = item.moduleNumber.toLowerCase().includes(q);
        if (!matchTitle && !matchMod && !matchNum) return false;
      }
      return true;
    });
  }, [allLessonItems, selectedChapterIdx, onlyAvailable, searchQuery, compactPublic, videoCategory]);

  if (compactPublic) {
    const recordedCount = allLessonItems.filter(item => item.youtubeId).length;
    const selected = filteredItems.find(item => item.key === selectedVideoKey) ?? filteredItems[0];
    const selectedIndex = selected ? filteredItems.indexOf(selected) : -1;
    const categories = [{ id: "all", label: "All material" }, { id: "topic", label: "Topics" }, { id: "example", label: "Examples" }, { id: "exercise", label: "Exercises" }] as const;
    const categoryCounts = categories.map(category => ({ ...category, count: allLessonItems.filter(item => (selectedChapterIdx === null || item.modIdx === selectedChapterIdx) && (category.id === "all" || item.category === category.id)).length }));
    return (
      <section aria-label="Public video lectures" data-public-lectures className={styles.explorer}>
        <header className={styles.header}>
          <div className="min-w-0">
            <h2>{courseTitle}</h2>
            <p>{courseDescription}</p>
            <p className={styles.counts}>{modules.length} chapters · {totalLessons} study items · {recordedCount} recordings available</p>
          </div>
          {channelUrl && <a className={styles.youtube} href={channelUrl} target="_blank" rel="noopener noreferrer">YouTube channel <span aria-hidden="true">↗</span></a>}
        </header>
        <div className={styles.filters}>
          <label className={styles.searchLabel}>
            <span>Search topics</span>
            <input type="search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="Search lectures by topic or chapter" />
          </label>
          <details className={styles.chapterChooser}>
            <summary><span>{selectedChapterIdx === null ? "Select Chapter" : modules[selectedChapterIdx] ? publicModuleLabel(modules[selectedChapterIdx]) : "Select Chapter"}</span><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg></summary>
            <div aria-label="Choose a chapter" className={styles.chapterChoices}>
              <button type="button" aria-pressed={selectedChapterIdx === null} onClick={event => { setSelectedChapterIdx(null); setVideoCategory("all"); setSelectedVideoKey(null); event.currentTarget.closest("details")?.removeAttribute("open"); }}>Whole subject ({totalLessons})</button>
              {modules.map((module, index) => <button key={index} type="button" aria-pressed={selectedChapterIdx === index} onClick={event => { setSelectedChapterIdx(index); setVideoCategory("all"); setSelectedVideoKey(null); event.currentTarget.closest("details")?.removeAttribute("open"); }}>{publicModuleLabel(module)} ({module.lessons.length})</button>)}
            </div>
          </details>
          {recordedCount > 0 && <button type="button" className={styles.recordedFilter} aria-pressed={onlyAvailable} onClick={() => setOnlyAvailable(!onlyAvailable)}>Only recorded ({recordedCount})</button>}
        </div>
        <nav className={styles.categories} aria-label="Lecture material categories">
          {categoryCounts.filter(category => category.count > 0 || category.id === videoCategory).map(category => <button key={category.id} type="button" aria-pressed={videoCategory === category.id} disabled={category.count === 0} onClick={() => setVideoCategory(category.id)} className={styles[`category_${category.id}`]}>{category.label} <span>{category.count}</span></button>)}
        </nav>
        {selected && <div className={styles.watchLayout}>
          <div className={styles.watchMain}>
            <article className={styles.selectedVideo} aria-label="Selected lecture">
              <div className={styles.selectedHeader}>
                <div className="min-w-0"><h3>{selected.title}</h3><p>{selected.moduleLabel}</p></div>
                <span className={styles.videoStatus}>{selected.youtubeId ? "Recorded" : "Not recorded"}</span>
              </div>
              {selected.youtubeId ? <AcademyVideoCard key={selected.key} variant="lesson" title={selected.title} youtubeId={selected.youtubeId} channelUrl={channelUrl} lessonHref={selected.lesson.href} /> : (
                <div className={styles.pendingArea}><strong>No video recording available</strong><p>This topic has written lesson notes and practice instead.</p></div>
              )}
              <Link href={selected.lesson.href} prefetch={false} className={styles.readNotes}>Read written lesson <span aria-hidden="true">→</span></Link>
            </article>
            <nav className={styles.videoNav} aria-label="Lecture navigation">
              <button type="button" disabled={selectedIndex <= 0} onClick={() => setSelectedVideoKey(filteredItems[selectedIndex-1]?.key ?? null)}>← Previous</button>
              <span>{selectedIndex + 1} of {filteredItems.length}</span>
              <button type="button" disabled={selectedIndex >= filteredItems.length-1} onClick={() => setSelectedVideoKey(filteredItems[selectedIndex+1]?.key ?? null)}>Next →</button>
            </nav>
          </div>
          <aside className={styles.playlist} aria-label="Lecture playlist">
            <header><strong>{selectedChapterIdx === null ? "Lecture playlist" : modules[selectedChapterIdx] ? publicModuleLabel(modules[selectedChapterIdx]) : "Lecture playlist"}</strong><span>{filteredItems.length} items</span></header>
            <div className={styles.playlistRows}>
              {filteredItems.map((item, index) => <button key={item.key} type="button" aria-pressed={item.key === selected.key} className={styles.playlistRow} onClick={() => setSelectedVideoKey(item.key)}>
                <span className={styles.playlistIndex}>{index + 1}</span>
                {item.youtubeId && <img loading="lazy" src={`https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`} alt="" className={styles.thumb} />}
                <span className={styles.playlistTitle}><strong>{item.title}</strong><small>{item.youtubeId ? "Recorded" : "Not recorded"} · {item.moduleShortLabel}</small></span>
              </button>)}
            </div>
          </aside>
        </div>}
        {filteredItems.length === 0 && <div className={styles.empty} role="status">
          <h3>No matching topics</h3>
          <p>Try another search or chapter.</p>
          <button type="button" onClick={() => {setSearchQuery(""); setSelectedChapterIdx(null); setOnlyAvailable(false); setVideoCategory("all");}}>Reset filters</button>
        </div>}
      </section>
    );
  }

  return (
    <div className="w-full space-y-8 animate-[academy-video-in_0.4s_ease-out_both]">
      {/* =========================================================================
          1. HEADER & HERO BANNER
         ========================================================================= */}
      <header className="rounded-3xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-6 sm:p-10 shadow-sm relative overflow-hidden">
        {/* Subtle decorative glow in dark mode */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#00D2B4]/10 blur-3xl" />

        <div className="relative z-1 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 dark:bg-[#00D2B4]/15 border border-teal-500/20 dark:border-[#00D2B4]/30 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider text-teal-700 dark:text-[#00D2B4]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-pulse" />
              <span>Video Masterclass & Lectures</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {courseTitle}
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400">
              {courseDescription}
            </p>

            {/* Metrics Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#161616] px-3 py-1.5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#222222]">
                <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">
                  library_books
                </span>
                <span>{modules.length} Chapters</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#161616] px-3 py-1.5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#222222]">
                <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">
                  smart_display
                </span>
                <span>{totalLessons} Topic Lessons</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#161616] px-3 py-1.5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#222222]">
                <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">
                  hd
                </span>
                <span>
                  {attachedCount > 0
                    ? `${attachedCount} Recorded Masterclasses`
                    : "Video Masterclasses in Prep"}
                </span>
              </span>
            </div>
          </div>

          {/* YouTube Channel Button */}
          {channelUrl ? (
            <div className="shrink-0 flex flex-col gap-2">
              <a
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 dark:bg-white px-5 py-3.5 text-sm font-semibold text-white dark:text-slate-950 shadow-md transition-all hover:bg-slate-800 dark:hover:bg-slate-200 hover:-translate-y-0.5"
              >
                <span className="material-symbols-outlined text-red-500 dark:text-red-600 text-[20px]">
                  smart_display
                </span>
                <span>Watch on YouTube</span>
                <span className="material-symbols-outlined text-xs opacity-70">
                  open_in_new
                </span>
              </a>
              <p className="text-center text-[11px] font-mono text-slate-500">
                Official Video Walkthroughs
              </p>
            </div>
          ) : null}
        </div>
      </header>

      {/* =========================================================================
          2. SEARCH & CHAPTER FILTER CONTROLS
         ========================================================================= */}
      <div className="space-y-4">
        {/* Search Bar & Status Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-lg">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lectures by topic, theorem, or chapter..."
              className="w-full rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] pl-10 pr-10 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] dark:focus:border-[#00D2B4] focus:ring-2 focus:ring-[#00D2B4]/20 transition-all shadow-2xs"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white p-1"
                aria-label="Clear search"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            ) : null}
          </div>

          {/* Quick Toggle: Recorded Only */}
          {attachedCount > 0 ? (
            <button
              type="button"
              onClick={() => setOnlyAvailable(!onlyAvailable)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-mono font-bold transition-all border shrink-0 cursor-pointer ${
                onlyAvailable
                  ? "bg-[#00D2B4] text-slate-950 border-[#00D2B4] shadow-sm"
                  : "bg-white dark:bg-[#0D0D0D] border-slate-200 dark:border-[#1F1F1F] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-[#333333]"
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {onlyAvailable ? "check_circle" : "tune"}
              </span>
              <span>Only Recorded ({attachedCount})</span>
            </button>
          ) : null}
        </div>

        {/* Chapter Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedChapterIdx(null)}
            className={`shrink-0 rounded-xl px-4 py-2 text-xs font-mono font-semibold transition-all cursor-pointer ${
              selectedChapterIdx === null
                ? "bg-slate-900 text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] font-bold shadow-xs"
                : "bg-white dark:bg-[#0D0D0D] border border-slate-200/90 dark:border-[#1F1F1F] text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-[#333333]"
            }`}
          >
            All Chapters ({totalLessons})
          </button>

          {modules.map((mod, idx) => {
            const isSelected = selectedChapterIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedChapterIdx(isSelected ? null : idx)}
                className={`shrink-0 rounded-xl px-4 py-2 text-xs font-mono font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#00D2B4] text-slate-950 font-bold shadow-sm shadow-[#00D2B4]/20"
                    : "bg-white dark:bg-[#0D0D0D] border border-slate-200/90 dark:border-[#1F1F1F] text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-[#333333]"
                }`}
              >
                {mod.numberLabel} {mod.title} ({mod.lessons.length})
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          3. LECTURES GRID
         ========================================================================= */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <AcademyVideoCard
              key={item.lesson.href}
              variant="gallery"
              title={item.title}
              youtubeId={item.youtubeId}
              channelUrl={channelUrl}
              lessonHref={item.lesson.href}
              chapterLabel={`CH ${item.moduleNumber}`}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-[#161616] text-slate-400 dark:text-slate-500">
            <span className="material-symbols-outlined text-3xl">
              videocam_off
            </span>
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              No matching video lectures found
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {searchQuery
                ? `No topics match "${searchQuery}". Try clearing your search query or selecting a different chapter.`
                : "No video lectures available for the selected filter."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedChapterIdx(null);
              setOnlyAvailable(false);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-[#161616] border border-slate-200 dark:border-[#262626] px-4 py-2 text-xs font-mono font-bold text-slate-700 dark:text-slate-300 hover:border-[#00D2B4]/50 transition-colors"
          >
            <span>Reset All Filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
