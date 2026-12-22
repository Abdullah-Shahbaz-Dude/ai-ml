"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { RecapLanguage, RevisionRecap } from "@/lib/revision/types";

const SPEEDS = [0.85, 1, 1.25, 1.5] as const;

type Props = {
  title: string;
  recap: RevisionRecap;
};

const EMPTY_VOICES: SpeechSynthesisVoice[] = [];
let voicesCache: SpeechSynthesisVoice[] = EMPTY_VOICES;

function subscribeVoices(listener: () => void): () => void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", listener);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", listener);
}

function getVoicesSnapshot(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return EMPTY_VOICES;
  const next = window.speechSynthesis.getVoices();
  if (
    next.length === voicesCache.length &&
    next.every((voice, index) => voice.voiceURI === voicesCache[index]?.voiceURI)
  ) {
    return voicesCache;
  }
  voicesCache = next;
  return voicesCache;
}

function getServerVoices(): SpeechSynthesisVoice[] {
  return EMPTY_VOICES;
}

function pickVoice(language: RecapLanguage, voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const lowered = voices.map((voice) => ({ voice, lang: voice.lang.toLowerCase(), name: voice.name.toLowerCase() }));
  if (language === "urdu") {
    return (
      lowered.find((item) => item.lang.startsWith("ur"))?.voice ||
      lowered.find((item) => item.name.includes("urdu"))?.voice ||
      lowered.find((item) => item.lang.startsWith("hi"))?.voice ||
      null
    );
  }
  return (
    lowered.find((item) => item.lang.startsWith("en-gb"))?.voice ||
    lowered.find((item) => item.lang.startsWith("en"))?.voice ||
    voices[0] ||
    null
  );
}

export default function AudioRecapPlayer({ title, recap }: Props) {
  const [language, setLanguage] = useState<RecapLanguage>("mix");
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const timerRef = useRef<number | null>(null);
  const forceTimedRef = useRef(false);
  const voices = useSyncExternalStore(subscribeVoices, getVoicesSnapshot, getServerVoices);

  const paragraphs = recap[language]?.length ? recap[language] : recap.english;
  const speechAvailable = typeof window !== "undefined" && "speechSynthesis" in window;
  const timedMode = !speechAvailable || voices.length === 0;

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function changeLanguage(next: RecapLanguage) {
    stopPlayback();
    setLanguage(next);
    setIndex(0);
  }

  const durationLabel = useMemo(() => {
    const words = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
    const minutes = words / 140 / speed;
    if (minutes < 1.5) return `~${Math.max(1, Math.round(minutes * 60))} sec`;
    return `~${minutes.toFixed(1)} min`;
  }, [paragraphs, speed]);

  function clearTimer() {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function stopPlayback() {
    clearTimer();
    if (speechAvailable) window.speechSynthesis.cancel();
    setPlaying(false);
  }

  function speakFrom(start: number) {
    if (start >= paragraphs.length) {
      setPlaying(false);
      setIndex(0);
      return;
    }
    setIndex(start);
    setPlaying(true);

    if (!speechAvailable || timedMode || forceTimedRef.current) {
      const words = paragraphs[start].split(/\s+/).length;
      const ms = Math.max(1800, (words / (140 * speed)) * 60_000);
      timerRef.current = window.setTimeout(() => speakFrom(start + 1), ms);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(paragraphs[start]);
    utterance.rate = speed;
    utterance.lang = language === "urdu" ? "ur-PK" : "en-US";
    const voice = pickVoice(language, voices);
    if (voice) utterance.voice = voice;
    utterance.onend = () => speakFrom(start + 1);
    utterance.onerror = () => {
      forceTimedRef.current = true;
      speakFrom(start);
    };
    window.speechSynthesis.speak(utterance);
  }

  function togglePlay() {
    if (playing) {
      stopPlayback();
      return;
    }
    speakFrom(index);
  }

  function restart() {
    stopPlayback();
    setIndex(0);
    speakFrom(0);
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#222] dark:bg-[#0d0d0d]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#00A890]">
            3-minute chapter recap
          </p>
          <h3 className="text-lg font-black text-[#0F172A] dark:text-white">{title}</h3>
          <p className="text-xs text-slate-500">
            {durationLabel}
            {timedMode
              ? " · timed reading fallback if this browser has no speech voices"
              : " · browser speech"}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["english", "English"],
              ["mix", "English + Urdu mix"],
              ["urdu", "Urdu script"],
            ] as Array<[RecapLanguage, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => changeLanguage(id)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                language === id
                  ? "bg-[#0F172A] text-white"
                  : "bg-slate-100 text-slate-600 dark:bg-[#1a1a1a] dark:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          className="rounded-xl bg-[#00D2B4] px-4 py-2 text-sm font-black text-[#0F172A]"
        >
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={restart}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 dark:border-[#333] dark:text-slate-200"
        >
          Restart
        </button>
        <div className="ml-auto flex gap-1">
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setSpeed(value)}
              className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                speed === value ? "bg-[#0F172A] text-white" : "bg-slate-100 text-slate-600 dark:bg-[#1a1a1a]"
              }`}
            >
              {value}x
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-2">
        {paragraphs.map((paragraph, paragraphIndex) => (
          <p
            key={`${language}-${paragraphIndex}`}
            dir={language === "urdu" ? "rtl" : "ltr"}
            className={`rounded-xl px-3 py-2 text-sm leading-relaxed ${
              paragraphIndex === index
                ? "bg-teal-50 font-semibold text-[#0F172A] dark:bg-[#00D2B4]/15 dark:text-white"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  );
}
