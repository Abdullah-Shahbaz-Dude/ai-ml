import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { getGeminiApiKey, getLockedGeminiModel } from "@/lib/ai/gemini";
import { getDerivationBySlug, isFreeDerivation } from "@/lib/content/derivationsBank";
import { getDerivationAccess } from "@/lib/derivations/access";
import { fallbackGradeRecall, type RecallGrade, type RecallStepInput } from "@/lib/derivations/fallbackGrade";
import { extractJsonObject } from "@/lib/test-session/parseJson";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_STEP_CHARS = 1200;

function asSteps(value: unknown): RecallStepInput[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 16)
    .map((row) => {
      const item = row as { stepId?: unknown; text?: unknown };
      return {
        stepId: typeof item.stepId === "string" ? item.stepId.slice(0, 40) : "",
        text: typeof item.text === "string" ? item.text.slice(0, MAX_STEP_CHARS) : "",
      };
    })
    .filter((row) => row.stepId);
}

function clampGrade(raw: unknown, derivationMarks: number, fallback: RecallGrade): RecallGrade {
  if (!raw || typeof raw !== "object") return fallback;
  const row = raw as Record<string, unknown>;
  const awardedRaw = typeof row.awarded === "number" ? row.awarded : fallback.awarded;
  const awarded = Math.max(0, Math.min(derivationMarks, Math.round(awardedRaw * 2) / 2));
  const steps = Array.isArray(row.steps)
    ? row.steps
        .slice(0, 16)
        .map((item, index) => {
          const step = item as Record<string, unknown>;
          const max = typeof step.max === "number" ? step.max : fallback.steps[index]?.max ?? 1;
          const stepAwarded = typeof step.awarded === "number" ? step.awarded : 0;
          return {
            stepId: typeof step.stepId === "string" ? step.stepId : fallback.steps[index]?.stepId ?? `s${index}`,
            awarded: Math.max(0, Math.min(max, Math.round(stepAwarded * 2) / 2)),
            max,
            comment: typeof step.comment === "string" ? step.comment.slice(0, 400) : fallback.steps[index]?.comment ?? "",
          };
        })
    : fallback.steps;
  const deductions = Array.isArray(row.deductions)
    ? row.deductions.filter((item): item is string => typeof item === "string").slice(0, 8)
    : fallback.deductions;
  return {
    awarded,
    max: derivationMarks,
    display: `${awarded.toFixed(1)} / ${derivationMarks} marks`,
    source: "gemini",
    summary:
      typeof row.summary === "string" && row.summary.trim()
        ? row.summary.slice(0, 600)
        : fallback.summary,
    steps,
    deductions,
  };
}

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  if (!checkRateLimit(`derivations-grade:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many grading requests. Wait a minute and try again." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as
    | { slug?: unknown; steps?: unknown }
    | null;
  const slug = typeof body?.slug === "string" ? body.slug : "";
  const derivation = getDerivationBySlug(slug);
  if (!derivation) {
    return NextResponse.json({ error: "Unknown derivation." }, { status: 404 });
  }

  const access = await getDerivationAccess();
  if (!derivation.isFree && !access.isPro) {
    return NextResponse.json(
      {
        error: "This derivation is in the Pro syllabus bank. Upgrade to AI Tutor Pro to unlock it.",
        upgrade: true,
      },
      { status: 403 },
    );
  }

  if (!isFreeDerivation(slug) && !access.isPro) {
    return NextResponse.json({ error: "Pro access required.", upgrade: true }, { status: 403 });
  }

  const answers = asSteps(body?.steps);
  const fallback = fallbackGradeRecall(derivation, answers);
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return NextResponse.json({ report: fallback, fallback: true });
  }

  const modelAnswer = derivation.steps
    .map(
      (step, index) =>
        `${index + 1}. ${step.title}\nEquation: ${step.equation}\nJustification: ${step.justification}\nMarks: ${step.marks}`,
    )
    .join("\n\n");
  const studentAnswer = derivation.steps
    .map((step) => {
      const text = answers.find((row) => row.stepId === step.id)?.text ?? "";
      return `${step.id} (${step.title}): ${text || "[blank]"}`;
    })
    .join("\n");

  const prompt = `You are a Punjab BISE / FBISE board examiner marking a ${derivation.marks}-mark derivation.
Title: ${derivation.title}
Class: ${derivation.classLevel} ${derivation.subject}
Rubric: Statement/Diagram ${derivation.rubric.statement}, Assumptions ${derivation.rubric.assumptions}, Core algebra ${derivation.rubric.algebra}, Final boxed formula + SI units ${derivation.rubric.final}.
Deduct 0.5 for missing vector notation, missing SI unit, or missing assumption when those are required.

Model derivation:
${modelAnswer}

Student recall:
${studentAnswer}

Return ONLY JSON:
{
  "awarded": number,
  "summary": "short examiner comment",
  "deductions": ["..."],
  "steps": [{"stepId":"...", "awarded": number, "max": number, "comment":"..."}]
}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: getLockedGeminiModel(),
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { temperature: 0.1, responseMimeType: "application/json" },
    });
    if (!response?.text) {
      return NextResponse.json({ report: fallback, fallback: true });
    }
    const parsed = extractJsonObject(response.text);
    return NextResponse.json({ report: clampGrade(parsed, derivation.marks, fallback), fallback: false });
  } catch (error) {
    console.error("Derivation recall grading failed", error);
    return NextResponse.json({ report: fallback, fallback: true });
  }
}
