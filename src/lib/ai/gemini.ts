import "server-only";

const ALLOWED_MODELS = new Set([
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.1-flash-lite",
]);

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export function getGeminiApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  return key || null;
}

export function getLockedGeminiModel(): string {
  const requested = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  return ALLOWED_MODELS.has(requested) ? requested : DEFAULT_GEMINI_MODEL;
}

export function getGeminiFallbackModels(): string[] {
  const primary = getLockedGeminiModel();
  return Array.from(new Set([primary, "gemini-3.5-flash-lite", "gemini-3.8-flash"]));
}
