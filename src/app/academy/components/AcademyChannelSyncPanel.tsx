"use client";

import { useState } from "react";
import type {
  YouTubeChannelCatalog,
  YouTubeChannelSyncResult,
  YouTubePlaylistSummary,
  YouTubeVideoSummary,
} from "@/lib/youtube/channelSync";

type Props = {
  sync: YouTubeChannelSyncResult | null;
};

function formatCount(raw: string | null): string | null {
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return raw;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

function PlaylistCard({ playlist }: { playlist: YouTubePlaylistSummary }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md animate-[academy-video-in_0.45s_ease-out_both]">
      <div className="relative aspect-video bg-slate-100">
        {playing ? (
          <iframe
            src={`${playlist.embedUrl}${playlist.embedUrl.includes("?") ? "&" : "?"}autoplay=1`}
            title={playlist.title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="relative h-full w-full"
            aria-label={`Play playlist ${playlist.title}`}
          >
            {playlist.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={playlist.thumbnailUrl}
                alt=""
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-indigo-50">
                <span className="material-symbols-outlined text-5xl text-slate-300">
                  playlist_play
                </span>
              </div>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-slate-900/15 transition group-hover:bg-slate-900/25">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-indigo-700 shadow-md transition group-hover:scale-110">
                <span className="material-symbols-outlined text-[28px]">
                  play_arrow
                </span>
              </span>
            </span>
            <span className="absolute bottom-2 right-2 rounded bg-black/75 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              {playlist.itemCount} videos
            </span>
          </button>
        )}
      </div>
      <div className="flex items-start justify-between gap-2 px-4 py-3">
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-800">
            {playlist.title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">Playlist</p>
        </div>
        <a
          href={playlist.url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-slate-400 hover:text-indigo-700"
          aria-label="Open playlist on YouTube"
        >
          <span className="material-symbols-outlined text-[20px]">open_in_new</span>
        </a>
      </div>
    </div>
  );
}

function UploadCard({ video }: { video: YouTubeVideoSummary }) {
  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md animate-[academy-video-in_0.45s_ease-out_both]"
    >
      <div className="relative aspect-video overflow-hidden bg-slate-100">
        {video.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={video.thumbnailUrl}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : null}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-indigo-700 shadow-md transition group-hover:scale-110">
            <span className="material-symbols-outlined text-[26px]">
              play_arrow
            </span>
          </span>
        </span>
      </div>
      <div className="px-4 py-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-800">
          {video.title}
        </h3>
      </div>
    </a>
  );
}

function ChannelHeader({ catalog }: { catalog: YouTubeChannelCatalog }) {
  const { channel } = catalog;
  const subs = formatCount(channel.subscriberCount);
  const vids = formatCount(channel.videoCount);

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 animate-[academy-video-in_0.4s_ease-out_both]">
      {channel.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={channel.thumbnailUrl}
          alt=""
          className="h-16 w-16 rounded-full object-cover ring-2 ring-slate-100"
        />
      ) : (
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <span className="material-symbols-outlined text-3xl">smart_display</span>
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-600">
          YouTube channel
        </p>
        <h2 className="truncate text-xl font-bold text-slate-900">
          {channel.title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {[subs ? `${subs} subscribers` : null, vids ? `${vids} videos` : null]
            .filter(Boolean)
            .join(" · ") || "Synced from YouTube"}
        </p>
      </div>
      <a
        href={channel.channelUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
      >
        <span className="material-symbols-outlined text-[18px]">smart_display</span>
        Open channel
      </a>
    </div>
  );
}

export default function AcademyChannelSyncPanel({ sync }: Props) {
  if (!sync) return null;

  if (!sync.ok) {
    if (sync.reason === "missing_key") {
      return (
        <div className="mb-10 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 animate-[academy-video-in_0.4s_ease-out_both]">
          <p className="font-semibold">YouTube sync is almost ready</p>
          <p className="mt-1 text-amber-800/90">
            Add{" "}
            <code className="rounded bg-white/80 px-1.5 py-0.5 text-[12px]">
              YOUTUBE_API_KEY
            </code>{" "}
            to your{" "}
            <code className="rounded bg-white/80 px-1.5 py-0.5 text-[12px]">
              .env.local
            </code>{" "}
            (Google Cloud → YouTube Data API v3), then restart the dev server.
            Lesson cards below still work from your JSON map.
          </p>
        </div>
      );
    }

    return (
      <div className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600 animate-[academy-video-in_0.4s_ease-out_both]">
        <p className="font-semibold text-slate-800">Couldn’t sync the channel</p>
        <p className="mt-1">{sync.message}</p>
      </div>
    );
  }

  const { catalog } = sync;

  return (
    <div className="mb-12 space-y-10">
      <ChannelHeader catalog={catalog} />

      {catalog.playlists.length > 0 ? (
        <section>
          <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-slate-200 pb-3">
            <h2 className="text-lg font-semibold text-slate-800">Playlists</h2>
            <span className="text-xs font-medium text-slate-400">
              {catalog.playlists.length} synced
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.playlists.map((p) => (
              <PlaylistCard key={p.id} playlist={p} />
            ))}
          </div>
        </section>
      ) : null}

      {catalog.recentUploads.length > 0 ? (
        <section>
          <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-slate-200 pb-3">
            <h2 className="text-lg font-semibold text-slate-800">
              Recent uploads
            </h2>
            <span className="text-xs font-medium text-slate-400">
              Latest {catalog.recentUploads.length}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.recentUploads.map((v) => (
              <UploadCard key={v.id} video={v} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
