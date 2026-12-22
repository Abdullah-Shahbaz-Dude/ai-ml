export const DERIVATION_PROGRESS_KEY = "toi_derivations_progress_v1";
export const DERIVATION_RECALL_QUOTA_KEY = "toi_derivations_recall_quota_v1";
export const FREE_RECALL_DAILY_LIMIT = 6;

export type DerivationProgressEntry = {
  slug: string;
  guidedBest: number;
  recallBest: number;
  lastMode: "guided" | "recall";
  updatedAt: string;
  completed: boolean;
};

export type DerivationProgressState = {
  version: 1;
  userId: string | null;
  updatedAt: string;
  entries: Record<string, DerivationProgressEntry>;
};

function emptyState(userId: string | null): DerivationProgressState {
  return { version: 1, userId, updatedAt: new Date().toISOString(), entries: {} };
}

function storageKey(userId: string | null): string {
  return userId ? `${DERIVATION_PROGRESS_KEY}:${userId}` : DERIVATION_PROGRESS_KEY;
}

export function readProgress(userId: string | null): DerivationProgressState {
  if (typeof window === "undefined") return emptyState(userId);
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) {
      if (userId) {
        const guest = localStorage.getItem(DERIVATION_PROGRESS_KEY);
        if (guest) {
          const parsed = JSON.parse(guest) as DerivationProgressState;
          const merged = { ...parsed, userId, updatedAt: new Date().toISOString() };
          localStorage.setItem(storageKey(userId), JSON.stringify(merged));
          return merged;
        }
      }
      return emptyState(userId);
    }
    const parsed = JSON.parse(raw) as DerivationProgressState;
    if (parsed?.version !== 1 || typeof parsed.entries !== "object") return emptyState(userId);
    return parsed;
  } catch {
    return emptyState(userId);
  }
}

export function writeProgress(state: DerivationProgressState): void {
  if (typeof window === "undefined") return;
  try {
    const next = { ...state, updatedAt: new Date().toISOString() };
    localStorage.setItem(storageKey(state.userId), JSON.stringify(next));
    if (!state.userId) {
      localStorage.setItem(DERIVATION_PROGRESS_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore quota / private-mode failures.
  }
}

export function upsertProgress(
  userId: string | null,
  slug: string,
  patch: Partial<DerivationProgressEntry> & { lastMode: "guided" | "recall" },
): DerivationProgressState {
  const current = readProgress(userId);
  const previous = current.entries[slug];
  const guidedBest = Math.max(previous?.guidedBest ?? 0, patch.guidedBest ?? 0);
  const recallBest = Math.max(previous?.recallBest ?? 0, patch.recallBest ?? 0);
  const entry: DerivationProgressEntry = {
    slug,
    guidedBest,
    recallBest,
    lastMode: patch.lastMode,
    updatedAt: new Date().toISOString(),
    completed: Boolean(patch.completed || previous?.completed || guidedBest > 0 || recallBest > 0),
  };
  const next: DerivationProgressState = {
    ...current,
    userId,
    entries: { ...current.entries, [slug]: entry },
  };
  writeProgress(next);
  return next;
}

type RecallQuota = { date: string; count: number };

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function readRecallQuota(): RecallQuota {
  if (typeof window === "undefined") return { date: todayStamp(), count: 0 };
  try {
    const raw = localStorage.getItem(DERIVATION_RECALL_QUOTA_KEY);
    if (!raw) return { date: todayStamp(), count: 0 };
    const parsed = JSON.parse(raw) as RecallQuota;
    if (parsed.date !== todayStamp()) return { date: todayStamp(), count: 0 };
    return parsed;
  } catch {
    return { date: todayStamp(), count: 0 };
  }
}

export function consumeLocalRecallQuota(): { allowed: boolean; remaining: number } {
  const current = readRecallQuota();
  if (current.count >= FREE_RECALL_DAILY_LIMIT) {
    return { allowed: false, remaining: 0 };
  }
  const next = { date: todayStamp(), count: current.count + 1 };
  try {
    localStorage.setItem(DERIVATION_RECALL_QUOTA_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return { allowed: true, remaining: Math.max(0, FREE_RECALL_DAILY_LIMIT - next.count) };
}
