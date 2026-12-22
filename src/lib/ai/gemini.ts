import "server-only";

import {
  MAX_CHAT_IMAGE_BASE64_CHARS,
  MAX_CHAT_IMAGE_BYTES,
  normalizeChatImageMimeType,
  type ChatImageMimeType,
  type ChatImagePayload,
} from "@/lib/ai/photoDoubt";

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

function stripBase64Payload(raw: string): string {
  const trimmed = raw.trim();
  const dataUrl = trimmed.match(/^data:([^;]+);base64,([\s\S]+)$/i);
  return (dataUrl ? dataUrl[2] : trimmed).replace(/\s/g, "");
}

function decodeBase64(data: string): Buffer | null {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data) || data.length % 4 !== 0) {
    return null;
  }
  try {
    return Buffer.from(data, "base64");
  } catch {
    return null;
  }
}

function sniffImageMimeType(bytes: Buffer): ChatImageMimeType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export function parseChatImagePayload(
  raw: unknown,
): { ok: true; image: ChatImagePayload | null } | { ok: false; error: string } {
  if (raw == null) {
    return { ok: true, image: null };
  }

  if (typeof raw !== "object") {
    return { ok: false, error: "Image payload must be an object with mimeType and data." };
  }

  const candidate = raw as { mimeType?: unknown; data?: unknown };
  if (typeof candidate.data !== "string" || !candidate.data.trim()) {
    return { ok: false, error: "Image data must be a base64 string." };
  }

  const declaredMime = normalizeChatImageMimeType(candidate.mimeType);
  if (!declaredMime) {
    return { ok: false, error: "Unsupported image type. Use JPEG, PNG, or WebP." };
  }

  const unpadded = stripBase64Payload(candidate.data);
  const data = unpadded + "=".repeat((4 - (unpadded.length % 4)) % 4);
  if (data.length > MAX_CHAT_IMAGE_BASE64_CHARS) {
    return { ok: false, error: "Image is too large. Compress or crop the photo and try again." };
  }

  const bytes = decodeBase64(data);
  if (!bytes || bytes.length === 0) {
    return { ok: false, error: "Image data is not valid base64." };
  }
  if (bytes.length > MAX_CHAT_IMAGE_BYTES) {
    return { ok: false, error: "Image is too large. Compress or crop the photo and try again." };
  }

  const sniffed = sniffImageMimeType(bytes);
  if (!sniffed) {
    return { ok: false, error: "Image bytes do not match JPEG, PNG, or WebP." };
  }
  if (sniffed !== declaredMime) {
    return { ok: false, error: "Image mimeType does not match the uploaded file contents." };
  }

  return { ok: true, image: { mimeType: sniffed, data } };
}
