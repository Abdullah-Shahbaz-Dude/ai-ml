"use client";

import { useEffect, useRef, useState } from "react";

const FIGURE_ROOT = "/academy/11th/physics/03-circular-and-rotational-motion/figures/";
const MOTION_FIGURES: Record<string, { width: number; height: number }> = {
  [`${FIGURE_ROOT}angular-measurement-intro.svg`]: { width: 760, height: 365 },
  [`${FIGURE_ROOT}angular-displacement-sign.svg`]: { width: 760, height: 344 },
  [`${FIGURE_ROOT}conservation-gyroscope-realistic.svg`]: { width: 760, height: 370 },
  [`${FIGURE_ROOT}conservation-turntable-weights.svg`]: { width: 760, height: 414 },
  [`${FIGURE_ROOT}conservation-skater-realistic.svg`]: { width: 760, height: 414 },
};

export function isAnimatedLessonFigure(src: string): boolean {
  return Object.prototype.hasOwnProperty.call(MOTION_FIGURES, src);
}

// The animation bytes are fetched once per page session; every replay receives a
// fresh object URL so the browser cannot reuse a completed SVG timeline.
const motionCache = new Map<string, Promise<Blob>>();
function loadMotion(src: string) {
  const path = src.replace(/\.svg$/, ".motion.svg");
  let cached = motionCache.get(path);
  if (!cached) {
    cached = fetch(path, { credentials: "omit" }).then(async response => {
      if (!response.ok) throw new Error("Animation unavailable");
      const blob = await response.blob();
      if (blob.type !== "image/svg+xml") throw new Error("Invalid animation image");
      return blob;
    }).catch(error => { motionCache.delete(path); throw error; });
    motionCache.set(path, cached);
  }
  return cached;
}

export default function AnimatedLessonFigure({ src, alt }: { src: string; alt: string }) {
  const [motionUrl, setMotionUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [motionLoaded, setMotionLoaded] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeUrl = useRef<string | null>(null);
  const run = useRef(0);
  const dimensions = MOTION_FIGURES[src];
  const clearPlayback = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (activeUrl.current) URL.revokeObjectURL(activeUrl.current);
    activeUrl.current = null;
  };
  const stop = () => {
    run.current += 1;
    clearPlayback();
    setMotionUrl(null);
    setMotionLoaded(false);
    setLoading(false);
  };
  useEffect(() => () => { run.current += 1; clearPlayback(); }, []);
  const play = async () => {
    const id = ++run.current;
    clearPlayback();
    setMotionUrl(null);
    setMotionLoaded(false);
    setLoading(true);
    try {
      const blob = await loadMotion(src);
      if (id !== run.current) return;
      const url = URL.createObjectURL(blob);
      activeUrl.current = url;
      setMotionUrl(url);
      setHasPlayed(true);
    } catch {
      if (id === run.current) setMotionUrl(null);
    } finally {
      if (id === run.current) setLoading(false);
    }
  };
  const handleLoad = () => {
    if (!motionUrl || motionUrl !== activeUrl.current) return;
    setMotionLoaded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(stop, 3000);
  };
  const playing = !!motionUrl;
  const label = loading ? "Loading diagram animation" : playing || hasPlayed ? "Replay diagram animation" : "Play diagram animation";
  return (
    <span className="not-prose my-6 block mx-auto max-w-[780px]" data-animated-lesson-figure>
      <span className="relative block mx-auto max-w-full" style={{ width: dimensions.width }}>
        {/* The static art always reserves the same geometry; it remains visible while a replay decodes. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={dimensions.width} height={dimensions.height} decoding="async" loading="lazy"
          className="mx-auto block max-h-[520px] h-auto w-auto max-w-full object-contain"
          style={{ visibility: motionLoaded ? "hidden" : "visible" }} />
        {motionUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={motionUrl} src={motionUrl} alt="" aria-hidden="true" width={dimensions.width} height={dimensions.height}
            decoding="sync" loading="eager" onLoad={handleLoad} onError={stop}
            className="absolute inset-0 m-auto block h-full w-full object-contain"
            style={{ visibility: motionLoaded ? "visible" : "hidden" }} />
        ) : null}
        <span className="absolute top-1 right-1 z-10 inline-flex gap-1 print:hidden">
          <button type="button" onClick={play} disabled={loading} aria-label={label} title={label}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:border-teal-700 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            {hasPlayed ? <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6a5 5 0 1 1 .5 5M3 6V2.5M3 6h3.5" /></svg> : <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 2.5L13 8L5 13.5Z" /></svg>}
          </button>
          {playing ? <button type="button" onClick={stop} aria-label="Stop diagram animation" title="Stop animation" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:border-teal-700 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="1" /></svg></button> : null}
        </span>
      </span>
      {alt ? <span className="mt-2 block text-center text-xs text-slate-500 dark:text-slate-400">{alt}</span> : null}
    </span>
  );
}
