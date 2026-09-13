"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Props = {
  vi?: number;
  a?: number;
  t?: number;
  vf?: number;
  s?: number;
};

function tickStep(scaleBase: number) {
  if (scaleBase > 800) return 100;
  if (scaleBase > 300) return 50;
  if (scaleBase > 100) return 10;
  if (scaleBase > 20) return 5;
  return 1;
}

export default function UniformAccelerationSim({
  vi = 10,
  a = 2,
  t,
  vf,
  s,
}: Props) {
  const derivedT =
    t ?? (vf != null && a !== 0 ? (vf - vi) / a : 5);
  const duration = Math.max(derivedT, 0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [roadWidth, setRoadWidth] = useState(320);

  const roadRef = useRef<HTMLDivElement>(null);
  const playRef = useRef(false);
  const timeRef = useRef(0);
  const lastFrameRef = useRef(0);
  const frameRef = useRef<number | null>(null);

  const computedDistance = vi * duration + 0.5 * a * duration * duration;
  const totalDistance = s ?? computedDistance;
  const scaleBase = Math.max(Math.abs(totalDistance), 10);
  const pxPerMeter = Math.max((roadWidth - 60) / scaleBase, 0.01);

  const liveDistance = vi * currentTime + 0.5 * a * currentTime * currentTime;
  const liveVelocity = vi + a * currentTime;
  const carX = Math.max(0, liveDistance) * pxPerMeter;

  const ticks = useMemo(() => {
    const step = tickStep(scaleBase);
    const out: number[] = [];
    for (let m = 0; m <= scaleBase + 1e-9; m += step) out.push(m);
    return out;
  }, [scaleBase]);

  const stopLoop = useCallback(() => {
    if (frameRef.current != null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    playRef.current = false;
    setIsPlaying(false);
    stopLoop();
    timeRef.current = 0;
    lastFrameRef.current = 0;
    setCurrentTime(0);
  }, [stopLoop]);

  useEffect(() => {
    const el = roadRef.current;
    if (!el) return;
    const update = () => setRoadWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    reset();
  }, [vi, a, duration, reset]);

  useEffect(() => {
    if (!isPlaying) {
      stopLoop();
      return;
    }

    playRef.current = true;
    lastFrameRef.current = 0;

    const loop = (timestamp: number) => {
      if (!playRef.current) return;
      if (!lastFrameRef.current) lastFrameRef.current = timestamp;
      const dt = (timestamp - lastFrameRef.current) / 1000;
      lastFrameRef.current = timestamp;

      timeRef.current += dt;
      if (timeRef.current >= duration) {
        timeRef.current = duration;
        playRef.current = false;
        setIsPlaying(false);
        setCurrentTime(duration);
        return;
      }

      setCurrentTime(timeRef.current);
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return stopLoop;
  }, [isPlaying, duration, stopLoop]);

  const togglePlay = () => {
    if (duration <= 0) return;
    if (timeRef.current >= duration) {
      timeRef.current = 0;
      setCurrentTime(0);
    }
    setIsPlaying((p) => !p);
  };

  return (
    <div className="not-prose my-6">
      <div
        ref={roadRef}
        className="relative h-36 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
      >
        <div className="absolute left-2 top-2 z-10 rounded-md bg-white/90 px-2 py-1 font-mono text-[11px] leading-relaxed text-slate-700 shadow-sm">
          Time: {currentTime.toFixed(2)} s
          <br />
          Velocity: {liveVelocity.toFixed(2)} m/s
          <br />
          Distance: {liveDistance.toFixed(2)} m
        </div>
        <div
          className="absolute bottom-12  text-[42px] leading-none"
          style={{ transform: `translateX(${carX}px)` }}
          aria-hidden
        >
          <span className="inline-block -scale-x-100">🚗</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-12 border-t-4 border-amber-300 bg-slate-800">
          {ticks.map((m) => (
            <div
              key={m}
              className="absolute top-0 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] text-amber-200"
              style={{ left: `${10 + m * pxPerMeter}px` }}
            >
              <span className="mx-auto mb-0.5 block h-2 w-px bg-amber-300" />
              {m}m
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={togglePlay}
          className="rounded-lg bg-indigo-800 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          {isPlaying ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-200"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
