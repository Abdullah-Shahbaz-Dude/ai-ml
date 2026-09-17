import { unstable_cache } from "next/cache";

const YT_API = "https://www.googleapis.com/youtube/v3";
const REVALIDATE_SECONDS = 60 * 60; // 1 hour — keeps quota usage low

export type YouTubeChannelInfo = {
  id: string;
  title: string;
  description: string;
  customUrl: string | null;
  thumbnailUrl: string | null;
  subscriberCount: string | null;
  videoCount: string | null;
  channelUrl: string;
};

export type YouTubePlaylistSummary = {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  itemCount: number;
  url: string;
  embedUrl: string;
};

export type YouTubeVideoSummary = {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  url: string;
  embedUrl: string;
};

export type YouTubeChannelCatalog = {
  channel: YouTubeChannelInfo;
  playlists: YouTubePlaylistSummary[];
  recentUploads: YouTubeVideoSummary[];
};

export type YouTubeChannelSyncResult =
  | { ok: true; catalog: YouTubeChannelCatalog }
  | { ok: false; reason: "missing_key" | "missing_handle" | "api_error"; message: string };

function apiKey(): string | null {
  const key = String(process.env.YOUTUBE_API_KEY ?? "").trim();
  return key || null;
}

/** Extract @handle from a channel URL or raw handle. */
export function parseYouTubeHandle(channelUrlOrHandle: string): string | null {
  const raw = String(channelUrlOrHandle ?? "").trim();
  if (!raw) return null;

  const at = raw.match(/@([\w.-]+)/);
  if (at?.[1]) return at[1];

  const channelPath = raw.match(/youtube\.com\/(?:c|user)\/([\w.-]+)/i);
  if (channelPath?.[1]) return channelPath[1];

  if (/^[\w.-]+$/.test(raw)) return raw.replace(/^@/, "");

  return null;
}

async function ytFetch<T>(
  path: string,
  params: Record<string, string>,
  key: string,
): Promise<T> {
  const url = new URL(`${YT_API}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("key", key);

  const res = await fetch(url.toString(), {
    next: { revalidate: REVALIDATE_SECONDS },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`YouTube API ${path} failed (${res.status}): ${body.slice(0, 240)}`);
  }

  return (await res.json()) as T;
}

type ChannelsList = {
  items?: Array<{
    id: string;
    snippet?: {
      title?: string;
      description?: string;
      customUrl?: string;
      thumbnails?: { medium?: { url?: string }; high?: { url?: string } };
    };
    contentDetails?: {
      relatedPlaylists?: { uploads?: string };
    };
    statistics?: {
      subscriberCount?: string;
      videoCount?: string;
      hiddenSubscriberCount?: boolean;
    };
  }>;
};

type PlaylistsList = {
  items?: Array<{
    id: string;
    snippet?: {
      title?: string;
      description?: string;
      thumbnails?: { medium?: { url?: string }; high?: { url?: string } };
    };
    contentDetails?: { itemCount?: number };
  }>;
  nextPageToken?: string;
};

type PlaylistItemsList = {
  items?: Array<{
    contentDetails?: { videoId?: string };
    snippet?: {
      title?: string;
      description?: string;
      publishedAt?: string;
      resourceId?: { videoId?: string };
      thumbnails?: { medium?: { url?: string }; high?: { url?: string } };
    };
  }>;
};

function pickThumb(
  thumbs?: { medium?: { url?: string }; high?: { url?: string } },
): string | null {
  return thumbs?.high?.url || thumbs?.medium?.url || null;
}

async function fetchAllPlaylists(
  channelId: string,
  key: string,
): Promise<YouTubePlaylistSummary[]> {
  const out: YouTubePlaylistSummary[] = [];
  let pageToken: string | undefined;

  do {
    const params: Record<string, string> = {
      part: "snippet,contentDetails",
      channelId,
      maxResults: "50",
    };
    if (pageToken) params.pageToken = pageToken;

    const data = await ytFetch<PlaylistsList>("playlists", params, key);
    for (const item of data.items ?? []) {
      const id = item.id;
      if (!id) continue;
      out.push({
        id,
        title: String(item.snippet?.title ?? "Playlist").trim(),
        description: String(item.snippet?.description ?? "").trim(),
        thumbnailUrl: pickThumb(item.snippet?.thumbnails),
        itemCount: Number(item.contentDetails?.itemCount ?? 0) || 0,
        url: `https://www.youtube.com/playlist?list=${id}`,
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${id}`,
      });
    }
    pageToken = data.nextPageToken;
  } while (pageToken && out.length < 200);

  return out;
}

async function fetchRecentUploads(
  uploadsPlaylistId: string,
  key: string,
  max = 24,
): Promise<YouTubeVideoSummary[]> {
  const data = await ytFetch<PlaylistItemsList>("playlistItems", {
    part: "snippet,contentDetails",
    playlistId: uploadsPlaylistId,
    maxResults: String(Math.min(Math.max(max, 1), 50)),
  }, key);

  const videos: YouTubeVideoSummary[] = [];
  for (const item of data.items ?? []) {
    const id =
      item.contentDetails?.videoId ||
      item.snippet?.resourceId?.videoId ||
      "";
    if (!id) continue;
    const title = String(item.snippet?.title ?? "").trim();
    if (!title || title === "Private video" || title === "Deleted video") {
      continue;
    }
    videos.push({
      id,
      title,
      description: String(item.snippet?.description ?? "").trim(),
      thumbnailUrl: pickThumb(item.snippet?.thumbnails),
      publishedAt: item.snippet?.publishedAt ?? null,
      url: `https://www.youtube.com/watch?v=${id}`,
      embedUrl: `https://www.youtube.com/embed/${id}`,
    });
  }
  return videos;
}

async function fetchYouTubeChannelCatalogUncached(
  handle: string,
  key: string,
): Promise<YouTubeChannelCatalog> {
  const channels = await ytFetch<ChannelsList>("channels", {
    part: "snippet,contentDetails,statistics",
    forHandle: handle,
  }, key);

  const ch = channels.items?.[0];
  if (!ch?.id) {
    throw new Error(`No YouTube channel found for @${handle}`);
  }

  const customUrl = ch.snippet?.customUrl?.trim() || null;
  const channelUrl = customUrl
    ? customUrl.startsWith("http")
      ? customUrl
      : `https://www.youtube.com/${customUrl.startsWith("@") ? customUrl : `@${customUrl}`}`
    : `https://www.youtube.com/@${handle}`;

  const uploadsId = ch.contentDetails?.relatedPlaylists?.uploads;
  const [playlists, recentUploads] = await Promise.all([
    fetchAllPlaylists(ch.id, key),
    uploadsId ? fetchRecentUploads(uploadsId, key, 24) : Promise.resolve([]),
  ]);

  const hidden = Boolean(ch.statistics?.hiddenSubscriberCount);

  return {
    channel: {
      id: ch.id,
      title: String(ch.snippet?.title ?? handle).trim(),
      description: String(ch.snippet?.description ?? "").trim(),
      customUrl,
      thumbnailUrl: pickThumb(ch.snippet?.thumbnails),
      subscriberCount: hidden
        ? null
        : ch.statistics?.subscriberCount ?? null,
      videoCount: ch.statistics?.videoCount ?? null,
      channelUrl,
    },
    playlists,
    recentUploads,
  };
}

/**
 * Cached channel catalog (playlists + recent uploads) for a handle / channel URL.
 * Requires `YOUTUBE_API_KEY` in the environment.
 */
const loadChannelCatalog = unstable_cache(
  async (handle: string) => {
    const key = apiKey();
    if (!key) {
      throw new Error("YOUTUBE_API_KEY is not set");
    }
    return fetchYouTubeChannelCatalogUncached(handle, key);
  },
  ["youtube-channel-catalog"],
  { revalidate: REVALIDATE_SECONDS },
);

export async function getYouTubeChannelSync(
  channelUrlOrHandle: string | null | undefined,
): Promise<YouTubeChannelSyncResult> {
  const key = apiKey();
  if (!key) {
    return {
      ok: false,
      reason: "missing_key",
      message:
        "Set YOUTUBE_API_KEY in your environment to sync the YouTube channel.",
    };
  }

  const handle = parseYouTubeHandle(String(channelUrlOrHandle ?? ""));
  if (!handle) {
    return {
      ok: false,
      reason: "missing_handle",
      message:
        "Add a valid channelUrl (e.g. https://www.youtube.com/@yourhandle) in the videos JSON.",
    };
  }

  try {
    const catalog = await loadChannelCatalog(handle);
    return { ok: true, catalog };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to sync YouTube channel.";
    return { ok: false, reason: "api_error", message };
  }
}
