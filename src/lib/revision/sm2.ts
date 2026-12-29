import type { CardReviewState, RecallRating, RevisionFlashcard } from "./types";

const MIN_EASE = 1.3;
const DEFAULT_EASE = 2.5;
const MASTERED_INTERVAL_DAYS = 21;

const QUALITY: Record<RecallRating, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5,
};

export function createInitialReview(
  deckId: string,
  cardId: string,
  now = new Date(),
): CardReviewState {
  const iso = now.toISOString();
  return {
    cardId,
    deckId,
    easeFactor: DEFAULT_EASE,
    intervalDays: 0,
    repetitions: 0,
    dueAt: iso,
    lastRating: null,
    lastReviewedAt: null,
    updatedAt: iso,
  };
}

function addDays(from: Date, days: number): Date {
  const next = new Date(from.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/**
 * SM-2 style scheduler mapped onto Again / Hard / Good / Easy.
 * Forgotten cards resurface in the same session; mastered cards space out over days.
 */
export function scheduleReview(
  current: CardReviewState,
  rating: RecallRating,
  now = new Date(),
): CardReviewState {
  const quality = QUALITY[rating];
  let easeFactor =
    current.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < MIN_EASE) easeFactor = MIN_EASE;

  let repetitions = current.repetitions;
  let intervalDays = current.intervalDays;
  let dueAt: Date;

  if (rating === "again") {
    repetitions = 0;
    intervalDays = 0;
    dueAt = now;
  } else if (rating === "hard") {
    repetitions = Math.max(1, repetitions);
    intervalDays = Math.max(1, Math.round((intervalDays || 1) * 1.2));
    dueAt = addDays(now, intervalDays);
  } else {
    if (repetitions === 0) intervalDays = rating === "easy" ? 3 : 1;
    else if (repetitions === 1) intervalDays = rating === "easy" ? 7 : 6;
    else intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    if (rating === "easy") {
      intervalDays = Math.max(intervalDays, Math.round(intervalDays * 1.3));
    }
    repetitions += 1;
    dueAt = addDays(now, intervalDays);
  }

  const iso = now.toISOString();
  return {
    ...current,
    easeFactor: Number(easeFactor.toFixed(3)),
    intervalDays,
    repetitions,
    dueAt: dueAt.toISOString(),
    lastRating: rating,
    lastReviewedAt: iso,
    updatedAt: iso,
  };
}

export function isDue(review: CardReviewState | undefined, now = new Date()): boolean {
  if (!review) return true;
  return new Date(review.dueAt).getTime() <= now.getTime();
}

export function isMastered(review: CardReviewState | undefined): boolean {
  if (!review) return false;
  return (
    review.intervalDays >= MASTERED_INTERVAL_DAYS &&
    (review.lastRating === "good" || review.lastRating === "easy")
  );
}

export function isWeakFormulaOrDefinition(
  card: RevisionFlashcard,
  review: CardReviewState | undefined,
): boolean {
  const tagged =
    card.kind === "formula" ||
    card.kind === "definition" ||
    card.kind === "si-unit" ||
    Boolean(card.formula) ||
    Boolean(card.siUnit);
  if (!tagged) return false;
  if (!review || !review.lastRating) return true;
  return (
    review.lastRating === "again" ||
    review.lastRating === "hard" ||
    review.easeFactor < 2.1 ||
    isDue(review)
  );
}

export function deckStats(
  cards: RevisionFlashcard[],
  reviews: Record<string, CardReviewState>,
  now = new Date(),
): { dueToday: number; weak: number; mastered: number } {
  let dueToday = 0;
  let weak = 0;
  let mastered = 0;
  for (const card of cards) {
    const review = reviews[card.id];
    if (isDue(review, now)) dueToday += 1;
    if (isWeakFormulaOrDefinition(card, review)) weak += 1;
    if (isMastered(review)) mastered += 1;
  }
  return { dueToday, weak, mastered };
}

export function studyQueue(
  cards: RevisionFlashcard[],
  reviews: Record<string, CardReviewState>,
  now = new Date(),
): RevisionFlashcard[] {
  const due = cards.filter((card) => isDue(reviews[card.id], now));
  if (due.length > 0) {
    return [
      ...due.filter((card) => reviews[card.id]?.lastRating !== "again"),
      ...due.filter((card) => reviews[card.id]?.lastRating === "again"),
    ];
  }
  return cards;
}
