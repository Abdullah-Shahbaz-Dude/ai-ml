"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LabEmbed } from "@/lib/ai-lab/catalog";

type Props = {
  embed: LabEmbed;
};

function IconEnterFullscreen() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
    </svg>
  );
}

function IconExitFullscreen() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
    </svg>
  );
}

function getFullscreenElement(): Element | null {
  const d = document as Document & {
    webkitFullscreenElement?: Element | null;
  };
  return document.fullscreenElement ?? d.webkitFullscreenElement ?? null;
}

export default function LabDemoFrame({ embed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const syncFullscreen = useCallback(() => {
    const el = rootRef.current;
    setIsFullscreen(!!el && getFullscreenElement() === el);
  }, []);

  useEffect(() => {
    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("webkitfullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("webkitfullscreenchange", syncFullscreen);
    };
  }, [syncFullscreen]);

  const toggleFullscreen = useCallback(async () => {
    const el = rootRef.current;
    if (!el) return;

    try {
      if (getFullscreenElement() === el) {
        const d = document as Document & {
          webkitExitFullscreen?: () => Promise<void>;
        };
        if (document.exitFullscreen) await document.exitFullscreen();
        else await d.webkitExitFullscreen?.();
      } else {
        const node = el as HTMLDivElement & {
          webkitRequestFullscreen?: () => Promise<void>;
        };
        if (node.requestFullscreen) await node.requestFullscreen();
        else await node.webkitRequestFullscreen?.();
      }
    } catch {
      /* blocked or no gesture */
    }
    syncFullscreen();
  }, [syncFullscreen]);

  const innerClass =
    embed.frameClass ??
    `${embed.aspectClass ?? "aspect-[16/11]"} w-full overflow-hidden`;

  const innerExtra = isFullscreen
    ? "min-h-0 flex-1 aspect-auto h-full"
    : "";

  return (
    <div
      ref={rootRef}
      className="relative rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-lg shadow-slate-200/60 [&:fullscreen]:flex [&:fullscreen]:min-h-screen [&:fullscreen]:flex-col [&:fullscreen]:rounded-none [&:fullscreen]:border-0 [&:fullscreen]:p-4 [&:fullscreen]:shadow-none"
    >
      <button
        type="button"
        onClick={toggleFullscreen}
        className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white/95 text-slate-700 shadow-sm backdrop-blur-sm transition hover:border-emerald-200 hover:bg-white hover:text-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
        aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
      >
        {isFullscreen ? <IconExitFullscreen /> : <IconEnterFullscreen />}
      </button>

      <div
        className={`rounded-xl border border-slate-200 bg-slate-900 ${innerClass} ${innerExtra}`}
      >
        <iframe
          src={embed.src}
          title={embed.title}
          className="h-full min-h-0 w-full border-0"
        />
      </div>
    </div>
  );
}
