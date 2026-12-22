"use client";

import { useEffect, useMemo, useState } from "react";
import { deckStats, scheduleReview, studyQueue } from "@/lib/revision/sm2";
import type { CardReviewState, RecallRating, RevisionDeck } from "@/lib/revision/types";

const RATINGS: Array<{ id: RecallRating; label: string; hint: string; className: string }> = [
  { id: "again", label: "Again", hint: "Forgot · 1", className: "bg-rose-600 text-white" },
  { id: "hard", label: "Hard", hint: "2", className: "bg-amber-500 text-white" },
  { id: "good", label: "Good", hint: "3", className: "bg-[#0F172A] text-white" },
  { id: "easy", label: "Easy", hint: "4", className: "bg-[#00A890] text-white" },
];

type Props = {
  deck: RevisionDeck;
  reviews: Record<string, CardReviewState>;
  onRate: (review: CardReviewState) => void;
};

export default function FlashcardStudy({ deck, reviews, onRate }: Props) {
  const queue = useMemo(() => studyQueue(deck.cards, reviews), [deck.cards, reviews]);
  const [flipped, setFlipped] = useState(false);
  const stats = deckStats(deck.cards, reviews);
  const card = queue[0];

  function rate(rating: RecallRating) {
    if (!card) return;
    const current = reviews[card.id];
    if (!current) return;
    onRate(scheduleReview(current, rating));
    setFlipped(false);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        setFlipped((value) => !value);
      }
      if (!flipped) return;
      if (event.key === "1") rate("again");
      if (event.key === "2") rate("hard");
      if (event.key === "3") rate("good");
      if (event.key === "4") rate("easy");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!card) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-[#222] dark:bg-[#0d0d0d]">
        <p className="font-bold text-slate-800 dark:text-white">No cards in this deck yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Due Today" value={stats.dueToday} />
        <Stat label="Weak Formulas & Definitions" value={stats.weak} />
        <Stat label="Mastered" value={stats.mastered} />
      </div>

      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        className="block w-full text-left"
        aria-label="Flip flashcard"
      >
        <div className="relative mx-auto h-[280px] w-full max-w-2xl [perspective:1200px] sm:h-[320px]">
          <div
            className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
              flipped ? "[transform:rotateY(180deg)]" : ""
            }`}
          >
            <Face>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#00A890]">
                Front · {card.kind}
              </p>
              <p className="mt-4 text-xl font-black leading-snug text-[#0F172A] dark:text-white sm:text-2xl">
                {card.front}
              </p>
              <p className="mt-auto pt-6 text-xs text-slate-400">Tap or press Space to flip</p>
            </Face>
            <Face back>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#00A890]">
                Back · board answer
              </p>
              <p className="mt-3 text-base font-semibold leading-relaxed text-[#0F172A] dark:text-white">
                {card.back}
              </p>
              {card.formula && (
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm text-slate-800 dark:bg-[#161616] dark:text-slate-100">
                  {card.formula}
                </p>
              )}
              {card.siUnit && (
                <p className="mt-2 text-xs font-bold text-slate-500">SI unit: {card.siUnit}</p>
              )}
              {card.memoryHook && (
                <p className="mt-2 text-xs italic text-slate-500">Memory hook: {card.memoryHook}</p>
              )}
            </Face>
          </div>
        </div>
      </button>

      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>
          {queue.length} due in this session
        </span>
        <span>Keys: Space flip · 1 Again · 2 Hard · 3 Good · 4 Easy</span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {RATINGS.map((rating) => (
          <button
            key={rating.id}
            type="button"
            disabled={!flipped}
            onClick={() => rate(rating.id)}
            className={`rounded-xl px-3 py-3 text-sm font-black disabled:opacity-40 ${rating.className}`}
          >
            {rating.label}
            <span className="mt-0.5 block text-[10px] font-semibold opacity-80">{rating.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Face({ children, back }: { children: React.ReactNode; back?: boolean }) {
  return (
    <div
      className={`absolute inset-0 flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm [backface-visibility:hidden] dark:border-[#222] dark:bg-[#111] ${
        back ? "[transform:rotateY(180deg)]" : ""
      }`}
    >
      {children}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 dark:border-[#222] dark:bg-[#0d0d0d]">
      <div className="text-2xl font-black text-[#0F172A] dark:text-white">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  );
}
