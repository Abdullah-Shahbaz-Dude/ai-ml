import type { CardReviewState, RevisionDeck } from "./types";
import { createInitialReview } from "./sm2";

const DECKS_KEY = "toi-revision-decks-v1";
const REVIEWS_KEY = "toi-revision-reviews-v1";
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) listener();
}

export function subscribeRevisionStorage(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
  emitChange();
}

let decksCache: { raw: string | null; value: RevisionDeck[] } = { raw: null, value: [] };
let reviewsCache: { raw: string | null; value: Record<string, CardReviewState> } = {
  raw: null,
  value: {},
};

export function loadDecks(): RevisionDeck[] {
  if (!canUseStorage()) return decksCache.value;
  const raw = window.localStorage.getItem(DECKS_KEY);
  if (raw === decksCache.raw) return decksCache.value;
  const decks = readJson<RevisionDeck[]>(DECKS_KEY, []);
  decksCache = { raw, value: Array.isArray(decks) ? decks : [] };
  return decksCache.value;
}

export function saveDecks(decks: RevisionDeck[]): void {
  writeJson(DECKS_KEY, decks);
}

export function upsertDeck(deck: RevisionDeck): RevisionDeck[] {
  const decks = [...loadDecks()];
  const index = decks.findIndex((item) => item.id === deck.id);
  if (index >= 0) decks[index] = deck;
  else decks.unshift(deck);
  saveDecks(decks);
  return decks;
}

export function loadReviews(): Record<string, CardReviewState> {
  if (!canUseStorage()) return reviewsCache.value;
  const raw = window.localStorage.getItem(REVIEWS_KEY);
  if (raw === reviewsCache.raw) return reviewsCache.value;
  const reviews = readJson<Record<string, CardReviewState>>(REVIEWS_KEY, {});
  reviewsCache = {
    raw,
    value: reviews && typeof reviews === "object" ? reviews : {},
  };
  return reviewsCache.value;
}

const EMPTY_DECKS: RevisionDeck[] = [];
const EMPTY_REVIEWS: Record<string, CardReviewState> = {};

export function getServerDecks(): RevisionDeck[] {
  return EMPTY_DECKS;
}

export function getServerReviews(): Record<string, CardReviewState> {
  return EMPTY_REVIEWS;
}

export function saveReviews(reviews: Record<string, CardReviewState>): void {
  writeJson(REVIEWS_KEY, reviews);
}

export function ensureDeckReviews(deck: RevisionDeck): Record<string, CardReviewState> {
  const reviews = { ...loadReviews() };
  let changed = false;
  for (const card of deck.cards) {
    if (!reviews[card.id]) {
      reviews[card.id] = createInitialReview(deck.id, card.id);
      changed = true;
    }
  }
  if (changed) saveReviews(reviews);
  return reviews;
}

export function saveCardReview(review: CardReviewState): Record<string, CardReviewState> {
  const reviews = { ...loadReviews(), [review.cardId]: review };
  saveReviews(reviews);
  return reviews;
}

export function mergeRemoteState(
  remoteDecks: RevisionDeck[],
  remoteReviews: Record<string, CardReviewState>,
): { decks: RevisionDeck[]; reviews: Record<string, CardReviewState> } {
  const localDecks = loadDecks();
  const byId = new Map<string, RevisionDeck>();
  for (const deck of [...remoteDecks, ...localDecks]) {
    const existing = byId.get(deck.id);
    if (!existing || existing.updatedAt < deck.updatedAt) byId.set(deck.id, deck);
  }
  const decks = Array.from(byId.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const localReviews = loadReviews();
  const reviews: Record<string, CardReviewState> = { ...remoteReviews };
  for (const [cardId, review] of Object.entries(localReviews)) {
    const remote = reviews[cardId];
    if (!remote || remote.updatedAt < review.updatedAt) reviews[cardId] = review;
  }

  saveDecks(decks);
  saveReviews(reviews);
  return { decks, reviews };
}
