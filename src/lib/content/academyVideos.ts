import {
  academyExists,
  academyReadUtf8Sync,
} from "@/lib/content/academyPaths";

export type AcademyVideoEntry = {
  youtubeId?: string;
  title?: string;
};

export type AcademyVideosFile = {
  channelUrl?: string;
  videos: Record<string, AcademyVideoEntry>;
};

export type AcademyLessonVideo = {
  key: string;
  youtubeId: string | null;
  title: string;
  channelUrl: string | null;
  thumbnailUrl: string | null;
  embedUrl: string | null;
  watchUrl: string | null;
};

function lessonVideoKey(moduleSlug: string, lessonSlug: string): string {
  return `${moduleSlug}/${lessonSlug}`;
}

export function youtubeThumbnailUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube.com/embed/${youtubeId}`;
}

export function youtubeWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

const videosFileCache = new Map<string, AcademyVideosFile>();

export function getAcademyVideos(
  grade: string,
  subject: string,
): AcademyVideosFile {
  const isProd = process.env.NODE_ENV === "production";
  const cacheKey = `${grade}/${subject}`;
  if (isProd) {
    const cached = videosFileCache.get(cacheKey);
    if (cached) return cached;
  }

  if (!academyExists("videos", grade, `${subject}.json`)) {
    const empty: AcademyVideosFile = { channelUrl: undefined, videos: {} };
    if (isProd) videosFileCache.set(cacheKey, empty);
    return empty;
  }
  try {
    const raw = academyReadUtf8Sync("videos", grade, `${subject}.json`);
    const parsed = JSON.parse(raw) as AcademyVideosFile;
    const result: AcademyVideosFile = {
      channelUrl: parsed.channelUrl,
      videos: parsed.videos ?? {},
    };
    if (isProd) videosFileCache.set(cacheKey, result);
    return result;
  } catch {
    const empty: AcademyVideosFile = { channelUrl: undefined, videos: {} };
    if (isProd) videosFileCache.set(cacheKey, empty);
    return empty;
  }
}

export function getAcademyLessonVideo(
  grade: string,
  subject: string,
  moduleSlug: string,
  lessonSlug: string,
  fallbackTitle?: string,
): AcademyLessonVideo {
  const key = lessonVideoKey(moduleSlug, lessonSlug);
  const file = getAcademyVideos(grade, subject);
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

/** Strip leading numeric unit prefix from on-disk folder names: `01-complex-numbers` → `complex-numbers`. */
export function academyModuleUrlSlug(onDiskOrUrlModule: string): string {
  const s = String(onDiskOrUrlModule ?? "").trim();
  const m = s.match(/^\d+-(.+)$/);
  return m ? m[1] : s;
}
