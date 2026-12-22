import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { consumeAiQuota } from "@/lib/ai/quota";
import { getGeminiApiKey, getGeminiFallbackModels } from "@/lib/ai/gemini";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_AI_TUTOR_PRO } from "@/lib/billing/plans";
import { buildLocalFixPlan, type MistakeRecord } from "@/lib/mistakeBank";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_MISTAKES = 20;
const MAX_FIELD = 500;

type DiagnoseMistake = Pick<
  MistakeRecord,
  "question" | "topic" | "subject" | "classLevel" | "board" | "wrongAnswer" | "correctAnswer" | "errorType" | "status"
>;

function clip(value: unknown, max = MAX_FIELD): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function parseMistakes(value: unknown): DiagnoseMistake[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, MAX_MISTAKES).flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const item = row as Record<string, unknown>;
    const question = clip(item.question, 800);
    if (!question) return [];
    return [
      {
        question,
        topic: clip(item.topic, 120) || "General",
        subject: clip(item.subject, 80) || "Mathematics",
        classLevel: clip(item.classLevel, 20) || "9th",
        board: clip(item.board, 40) || "FBISE",
        wrongAnswer: clip(item.wrongAnswer, 300),
        correctAnswer: clip(item.correctAnswer, 300),
        errorType: (clip(item.errorType, 60) || "Concept Gap") as DiagnoseMistake["errorType"],
        status: (clip(item.status, 40) || "Needs Review") as DiagnoseMistake["status"],
      },
    ];
  });
}

async function userIsPro(): Promise<boolean> {
  const user = await getAuthenticatedUser();
  if (!user) return false;
  const entitlements = await getEntitlementsForUser(user.id);
  return entitlements.isPaid || entitlements.features.includes(FEATURE_AI_TUTOR_PRO);
}

export async function POST(request: NextRequest) {
  const isPro = await userIsPro();
  if (!isPro) {
    return NextResponse.json(
      {
        error: "The AI 7-day error-pattern fix plan is included with AI Tutor Pro.",
        upgrade: true,
      },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => null)) as { mistakes?: unknown } | null;
  const mistakes = parseMistakes(body?.mistakes);
  if (mistakes.length === 0) {
    return NextResponse.json({ error: "Add at least one saved mistake before requesting a diagnosis." }, { status: 400 });
  }

  const fallbackPlan = buildLocalFixPlan(
    mistakes.map((item, index) => ({
      id: `diag-${index}`,
      question: item.question,
      topic: item.topic,
      subject: item.subject,
      classLevel: item.classLevel,
      board: item.board,
      wrongAnswer: item.wrongAnswer,
      correctAnswer: item.correctAnswer,
      explanation: "",
      errorType: item.errorType,
      status: item.status,
      reviewCount: 0,
      correctStreak: 0,
      nextReviewAt: new Date().toISOString(),
      lastReviewedAt: null,
      createdAt: new Date().toISOString(),
      source: "manual",
    })),
  );

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return NextResponse.json({
      plan: fallbackPlan,
      source: "fallback",
      model: null,
    });
  }

  try {
    const quota = await consumeAiQuota(request, "chat");
    if (!quota.ok && quota.status !== 503) {
      return NextResponse.json({ error: quota.error }, { status: quota.status });
    }
  } catch {
    // Quota infrastructure is optional for this Pro diagnosis path.
  }

  const prompt = `You are a Pakistani board-exam coach for FBISE and Punjab BISE Matric/FSc students.
Analyse these saved mistakes and write a concise personalized 7-day fix plan.

Mistakes JSON:
${JSON.stringify(mistakes, null, 2)}

Rules:
- Name the dominant error types (Concept Gap, Formula Slip, Sign / Algebra Error, SI Unit / Conversion Mistake, Misread Question, Paper Presentation).
- Identify the weakest subjects and chapters.
- Give one concrete action per day for 7 days, mixing recall, numericals, and a timed mini-paper.
- Mention SI units, sign discipline, and presentation marks where relevant.
- Keep the tone supportive and exam-practical. No markdown tables.
- Return plain text only, about 250-400 words.`;

  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown = null;
  for (const model of getGeminiFallbackModels()) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: { temperature: 0.4 },
      });
      const plan = response.text?.trim();
      if (plan) {
        return NextResponse.json({ plan, source: "gemini", model });
      }
    } catch (error) {
      lastError = error;
      console.warn(`Mistake diagnosis model ${model} failed, trying next:`, error);
    }
  }

  return NextResponse.json({
    plan: fallbackPlan,
    source: "fallback",
    model: null,
    warning: lastError instanceof Error ? lastError.message : "Gemini was unavailable.",
  });
}
