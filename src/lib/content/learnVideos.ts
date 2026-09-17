import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
  type AcademyLessonVideo,
  type AcademyVideoEntry,
  type AcademyVideosFile,
} from "@/lib/content/academyVideos";

export type LearnVideoEntry = AcademyVideoEntry;
export type LearnVideosFile = AcademyVideosFile;
export type LearnLessonVideo = AcademyLessonVideo;

function learnVideosAbs(course: string): string {
  return join(process.cwd(), "content", "learn", "videos", `${course}.json`);
}

function lessonVideoKey(moduleSlug: string, lessonSlug: string): string {
  return `${moduleSlug}/${lessonSlug}`;
}

export function getLearnVideos(course: string): LearnVideosFile {
  const path = learnVideosAbs(course);
  if (!existsSync(path)) {
    return { channelUrl: undefined, videos: {} };
  }
  try {
    const raw = readFileSync(path, "utf8");
    const parsed = JSON.parse(raw) as LearnVideosFile;
    return {
      channelUrl: parsed.channelUrl,
      videos: parsed.videos ?? {},
    };
  } catch {
    return { channelUrl: undefined, videos: {} };
  }
}

export function getLearnLessonVideo(
  course: string,
  moduleSlug: string,
  lessonSlug: string,
  fallbackTitle?: string,
): LearnLessonVideo {
  const key = lessonVideoKey(moduleSlug, lessonSlug);
  const file = getLearnVideos(course);
  const entry = file.videos[key];
  const youtubeId = String(entry?.youtubeId ?? "").trim() || null;
  const title =
    String(entry?.title ?? "").trim() ||
    String(fallbackTitle ?? "").trim() ||
    lessonSlug;

  return {
    key,
    youtubeId,
    title,
    channelUrl: file.channelUrl?.trim() || null,
    thumbnailUrl: youtubeId ? youtubeThumbnailUrl(youtubeId) : null,
    embedUrl: youtubeId ? youtubeEmbedUrl(youtubeId) : null,
    watchUrl: youtubeId ? youtubeWatchUrl(youtubeId) : null,
  };
}
