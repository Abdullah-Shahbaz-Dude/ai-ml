import "server-only";

import { GoogleGenAI } from "@google/genai";
import { getGeminiApiKey, getGeminiFallbackModels } from "@/lib/ai/gemini";
import type { FlashcardKind, RevisionFlashcard, RevisionRecap } from "./types";
import { getPreviewMeasurementsPack } from "./previewDeck";

const CARD_KINDS = new Set<FlashcardKind>([
  "definition",
  "formula",
  "derivation",
  "si-unit",
  "concept",
]);

export type GeneratedRevisionPack = {
  cards: RevisionFlashcard[];
  recap: RevisionRecap;
  model: string;
  source: "gemini" | "fallback";
};

type GenerateInput = {
  title: string;
  grade?: string;
  subject?: string;
  markdown?: string;
  image?: { mimeType: string; base64: string };
};

function slugId(prefix: string, index: number): string {
  return `${prefix}-${index + 1}-${Math.random().toString(36).slice(2, 8)}`;
}

function asString(value: unknown, max = 1200): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asParagraphs(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => asString(item, 900))
      .filter(Boolean)
      .slice(0, 12);
  }
  if (typeof value === "string") {
    return value
      .split(/\n{2,}/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
}

function parseKind(value: unknown): FlashcardKind {
  return typeof value === "string" && CARD_KINDS.has(value as FlashcardKind)
    ? (value as FlashcardKind)
    : "concept";
}

function parsePack(raw: unknown, idPrefix: string): Omit<GeneratedRevisionPack, "model" | "source"> | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as { cards?: unknown; recap?: unknown };
  if (!Array.isArray(data.cards)) return null;

  const cards: RevisionFlashcard[] = [];
  data.cards.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const card = item as Record<string, unknown>;
    const front = asString(card.front, 400);
    const back = asString(card.back, 900);
    if (!front || !back) return;
    cards.push({
      id: slugId(idPrefix, index),
      front,
      back,
      formula: asString(card.formula, 240) || undefined,
      siUnit: asString(card.siUnit, 80) || undefined,
      memoryHook: asString(card.memoryHook, 240) || undefined,
      kind: parseKind(card.kind),
    });
  });
  cards.splice(15);

  if (cards.length < 8) return null;

  const recapRaw = data.recap && typeof data.recap === "object" ? (data.recap as Record<string, unknown>) : {};
  const recap: RevisionRecap = {
    english: asParagraphs(recapRaw.english),
    mix: asParagraphs(recapRaw.mix),
    urdu: asParagraphs(recapRaw.urdu),
  };

  if (recap.english.length === 0) return null;
  if (recap.mix.length === 0) recap.mix = recap.english;
  if (recap.urdu.length === 0) recap.urdu = recap.english;

  return { cards, recap };
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() || trimmed;
  return JSON.parse(candidate);
}

function buildPrompt(input: GenerateInput): string {
  const sourceHint = input.image
    ? "The student uploaded a photo of handwritten class notes or a textbook page. Read the image carefully, including formulas, units, and Urdu/English labels."
    : "Use the academy chapter notes below as the source of truth.";

  return `You are a Pakistani board-exam revision coach for FBISE, Punjab, Sindh, KPK, Balochistan, and Cambridge O/A Level STEM.

${sourceHint}

Chapter / notes title: ${input.title}
Grade: ${input.grade || "unspecified"}
Subject: ${input.subject || "unspecified"}

Return ONLY valid JSON matching this schema:
{
  "cards": [
    {
      "front": "Clear exam question or prompt",
      "back": "Concise board-accurate answer",
      "formula": "Optional formula in plain text or LaTeX without surrounding $",
      "siUnit": "Optional SI unit",
      "memoryHook": "One short memory hook a student can recall in a van or before bed",
      "kind": "definition" | "formula" | "derivation" | "si-unit" | "concept"
    }
  ],
  "recap": {
    "english": ["paragraph", "..."],
    "mix": ["English sentence. Roman Urdu explanation.", "..."],
    "urdu": ["اردو پیراگراف", "..."]
  }
}

Rules:
- Produce 10 to 15 high-yield flashcards covering key definitions, formulas, derivations, and SI units.
- Fronts must be exam-style prompts. Backs must stay concise and accurate.
- Recap scripts must be speakable in about 3 minutes (roughly 380-460 English words).
- english: clear spoken English.
- mix: Roman Urdu + English, the way Pakistani students actually revise.
- urdu: Urdu script, still naming formulas and SI units clearly.
- Split each recap into 6 to 10 short paragraphs for transcript highlighting.
- Do not invent off-syllabus advanced university content.

${input.markdown ? `Academy chapter notes:\n${input.markdown}` : ""}`;
}

function cleanMarkdownLine(line: string): string {
  return line
    .replace(/^#+\s*/, "")
    .replace(/\*\*/g, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isJunkHeading(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    text.length < 8 ||
    text.length > 80 ||
    /^[-:| ]+$/.test(text) ||
    lower.includes("think over") ||
    lower.startsWith("do you know") ||
    lower.includes("physical quantity |")
  );
}

function extractSectionCards(title: string, markdown: string, idPrefix: string): RevisionFlashcard[] {
  const lines = markdown.split("\n");
  const cards: RevisionFlashcard[] = [];

  for (let i = 0; i < lines.length && cards.length < 12; i += 1) {
    const headingMatch = lines[i].match(/^#{1,3}\s+(.+)$/);
    if (!headingMatch) continue;
    const heading = cleanMarkdownLine(headingMatch[1]);
    if (isJunkHeading(heading)) continue;

    const body: string[] = [];
    for (let j = i + 1; j < lines.length; j += 1) {
      if (/^#{1,3}\s+/.test(lines[j])) break;
      const clean = cleanMarkdownLine(lines[j]);
      if (!clean || clean.startsWith(">") || /^[-:| ]+$/.test(clean)) continue;
      body.push(clean);
      if (body.join(" ").length > 280) break;
    }
    const answer = body.join(" ").slice(0, 320);
    if (answer.length < 40) continue;

    const unitMatch = answer.match(/\b(metre|meter|kilogram|second|newton|joule|pascal|ampere|kelvin|hertz)\b/i);
    cards.push({
      id: slugId(idPrefix, cards.length),
      front: `In ${title}, what should you recall about ${heading}?`,
      back: answer,
      siUnit: unitMatch?.[1],
      memoryHook: "Say the definition, then the SI unit, then one everyday example.",
      kind: unitMatch ? "si-unit" : /formula|equation|=/.test(answer) ? "formula" : "definition",
    });
  }

  return cards;
}

function fallbackFromMarkdown(title: string, markdown: string, idPrefix: string): GeneratedRevisionPack {
  if (/measurement/i.test(title) && /physical quantit/i.test(markdown)) {
    return getPreviewMeasurementsPack();
  }

  const cards = extractSectionCards(title, markdown, idPrefix);
  while (cards.length < 10) {
    const index = cards.length;
    cards.push({
      id: slugId(idPrefix, index),
      front: `Board short question: state one key idea from ${title} (${index + 1}).`,
      back: `Use the academy notes for ${title}. Give the definition, the governing relation if there is one, and the SI unit.`,
      memoryHook: "Definition, formula, unit.",
      kind: "concept",
    });
  }

  const excerpt = markdown
    .split("\n")
    .map(cleanMarkdownLine)
    .filter((line) => line.length > 40 && !isJunkHeading(line))
    .slice(0, 8);

  const english = [
    `This is a three-minute revision recap of ${title}. Start with the definitions the board expects in short questions, then lock the formulas and SI units.`,
    ...excerpt,
    "Walk any derivation in order: given quantities, governing relation, substitution, and the final unit. Close by recalling one common trap and one memory hook before you sleep or sit in the van.",
  ].slice(0, 10);

  return {
    cards: cards.slice(0, 12),
    recap: {
      english,
      mix: english.map((paragraph, index) =>
        index === 0
          ? `Yeh ${title} ka three-minute recap hai. Pehle definitions, phir formulas aur SI units.`
          : paragraph,
      ),
      urdu: [
        `${title} کا تین منٹ کا اعادہ۔ پہلے تعریفیں، پھر فارمولے اور ایس آئی اکائیاں یاد کریں۔`,
        ...excerpt.slice(0, 4),
        "امتحان سے پہلے تعریف، فارمولا، اور اکائی دہرائیں۔",
      ],
    },
    model: "fallback",
    source: "fallback",
  };
}

export async function generateRevisionPack(input: GenerateInput): Promise<GeneratedRevisionPack> {
  const idPrefix = (input.grade && input.subject ? `${input.grade}-${input.subject}` : "notes")
    .replace(/[^a-z0-9-]/gi, "")
    .slice(0, 24);

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    if (input.markdown) return fallbackFromMarkdown(input.title, input.markdown, idPrefix);
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildPrompt(input);
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
    { text: prompt },
  ];
  if (input.image) {
    parts.push({
      inlineData: {
        mimeType: input.image.mimeType,
        data: input.image.base64,
      },
    });
  }

  let lastError: unknown = null;
  for (const model of getGeminiFallbackModels()) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts }],
        config: {
          temperature: 0.35,
          responseMimeType: "application/json",
        },
      });
      if (!response?.text) continue;
      const parsed = parsePack(extractJson(response.text), idPrefix);
      if (parsed) {
        return { ...parsed, model, source: "gemini" };
      }
    } catch (error) {
      lastError = error;
      console.warn(`Revision generation failed on ${model}:`, error);
    }
  }

  if (input.markdown) {
    return fallbackFromMarkdown(input.title, input.markdown, idPrefix);
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Could not generate flashcards from those notes.");
}

export function parseImagePayload(dataUrl: string): { mimeType: string; base64: string } {
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new Error("Photo must be a JPG, PNG, or WebP data URL.");
  }
  const base64 = match[2].replace(/\s+/g, "");
  if (base64.length > 2_800_000) {
    throw new Error("Compressed photo is too large.");
  }
  return { mimeType: match[1], base64 };
}
