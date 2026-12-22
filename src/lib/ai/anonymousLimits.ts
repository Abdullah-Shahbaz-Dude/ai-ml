/** Anonymous AI Tutor chat allowance before the signup wall. */
export const ANONYMOUS_CHAT_FREE_QUESTIONS = 3;

export const ANONYMOUS_CHAT_LIMIT_CODE = "ANONYMOUS_CHAT_LIMIT";

export function formatAnonymousQuestionsLeft(remaining: number): string {
  const safeRemaining = Math.max(0, Math.min(ANONYMOUS_CHAT_FREE_QUESTIONS, remaining));
  return `${safeRemaining} of ${ANONYMOUS_CHAT_FREE_QUESTIONS} free questions left`;
}
