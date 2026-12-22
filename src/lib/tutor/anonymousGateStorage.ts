import type { ChatSession } from "@/lib/useGeminiChat";
import { ANONYMOUS_CHAT_FREE_QUESTIONS } from "@/lib/ai/anonymousLimits";

export const ANONYMOUS_QUESTION_COUNT_KEY = "firstprinciples:anonymous_tutor_questions_v1";
export const ANONYMOUS_CONVERSATION_SNAPSHOT_KEY =
  "firstprinciples:anonymous_tutor_conversation_v1";
export const TUTOR_SESSIONS_STORAGE_KEY = "firstprinciples:gemini_sessions_v2";
export const TUTOR_CURRENT_SESSION_KEY = "firstprinciples:gemini_current_session_v1";
export const ANONYMOUS_QUESTION_COUNT_EVENT = "toi_anonymous_tutor_questions_changed";

export type AnonymousConversationSnapshot = {
  sessions: ChatSession[];
  currentSessionId: string;
  savedAt: number;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

export function readAnonymousQuestionCount(): number {
  if (!canUseStorage()) return 0;
  try {
    const raw = localStorage.getItem(ANONYMOUS_QUESTION_COUNT_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return Math.min(parsed, ANONYMOUS_CHAT_FREE_QUESTIONS);
  } catch {
    return 0;
  }
}

export function writeAnonymousQuestionCount(count: number): void {
  if (!canUseStorage()) return;
  try {
    const safe = Math.max(0, Math.min(ANONYMOUS_CHAT_FREE_QUESTIONS, Math.floor(count)));
    localStorage.setItem(ANONYMOUS_QUESTION_COUNT_KEY, String(safe));
    window.dispatchEvent(new Event(ANONYMOUS_QUESTION_COUNT_EVENT));
  } catch {
    // Ignore quota / private-mode failures; the server still enforces the limit.
  }
}

export function remainingAnonymousQuestions(used: number): number {
  return Math.max(0, ANONYMOUS_CHAT_FREE_QUESTIONS - used);
}

export function persistTutorSessions(sessions: ChatSession[], currentSessionId: string): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(TUTOR_SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    localStorage.setItem(TUTOR_CURRENT_SESSION_KEY, currentSessionId);
  } catch (error) {
    console.error("Error saving chat sessions", error);
  }
}

export function saveAnonymousConversationSnapshot(
  sessions: ChatSession[],
  currentSessionId: string,
): void {
  if (!canUseStorage()) return;
  persistTutorSessions(sessions, currentSessionId);
  const snapshot: AnonymousConversationSnapshot = {
    sessions,
    currentSessionId,
    savedAt: Date.now(),
  };
  try {
    localStorage.setItem(ANONYMOUS_CONVERSATION_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch (error) {
    console.error("Error saving anonymous tutor conversation", error);
  }
}

export function readAnonymousConversationSnapshot(): AnonymousConversationSnapshot | null {
  if (!canUseStorage()) return null;
  try {
    const raw = localStorage.getItem(ANONYMOUS_CONVERSATION_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AnonymousConversationSnapshot;
    if (!parsed || !Array.isArray(parsed.sessions) || parsed.sessions.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearAnonymousConversationSnapshot(): void {
  if (!canUseStorage()) return;
  try {
    localStorage.removeItem(ANONYMOUS_CONVERSATION_SNAPSHOT_KEY);
  } catch {
    // Ignore
  }
}

export function subscribeAnonymousQuestionCount(onStoreChange: () => void): () => void {
  if (!canUseStorage()) return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(ANONYMOUS_QUESTION_COUNT_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(ANONYMOUS_QUESTION_COUNT_EVENT, handler);
  };
}
