import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { consumeAiQuota } from "@/lib/ai/quota";
import { getGeminiApiKey, getGeminiFallbackModels } from "@/lib/ai/gemini";
import {
  BOARD_LABELS,
  GRADE_LABELS,
  SUBJECT_LABELS,
  getPracticalBySlug,
  type PracticalBoard,
} from "@/lib/content/practicals";
import { canAccessPractical } from "@/lib/practicals/access";

export const runtime = "nodejs";

const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 2500;
const TARGET_QUESTIONS = 6;

type VivaMessage = { role: "user" | "model"; content: string };

type VivaReport = {
  score: number;
  breakdown: {
    apparatusProcedure: { score: number; max: number; comment: string };
    observationCalculations: { score: number; max: number; comment: string };
    vivaCrossQuestions: { score: number; max: number; comment: string };
  };
  weakAnswers: Array<{
    question: string;
    studentAnswer: string;
    misconception: string;
  }>;
  modelAnswers: Array<{ question: string; answer: string }>;
  summary: string;
};

function clampScore(value: unknown, max: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(max, Math.round(n)));
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("Model did not return JSON.");
  }
}

function buildPracticalContext(slug: string, board: PracticalBoard): string {
  const practical = getPracticalBySlug(slug);
  if (!practical) return "";

  const traps = practical.vivaTraps
    .map(
      (item, index) =>
        `${index + 1}. Q: ${item.question}\n   Trap: ${item.trap}\n   Model: ${item.modelAnswer}`,
    )
    .join("\n");

  return `
Practical: ${practical.title}
Board: ${BOARD_LABELS[board]}
Grades: ${practical.grades.map((g) => GRADE_LABELS[g]).join(", ")}
Subject: ${SUBJECT_LABELS[practical.subject]}
Apparatus: ${practical.apparatus.join("; ")}
Setup checks: ${practical.setupChecklist.join("; ")}
Formulas: ${practical.formulaGuide.join(" | ")}
Least count / units: ${practical.leastCountTips.join(" | ")}
Common viva traps:
${traps}
Examiner favourites: ${practical.examinerFavorites.join(" | ")}
`.trim();
}

function examinerSystemPrompt(mode: "turn" | "score"): string {
  if (mode === "score") {
    return `You are a strict Pakistani board external practical examiner (BISE / FBISE).
Score the completed mock viva out of 30 using this realistic split:
- Apparatus & Procedure: 10
- Observation / Calculations: 10
- Viva Cross-Questions: 10
Be fair but strict. Penalise missing units, wrong zero-error sign, vague definitions, and memorised lines that do not answer the question.
Return ONLY JSON with this shape:
{
  "score": number,
  "breakdown": {
    "apparatusProcedure": { "score": number, "max": 10, "comment": string },
    "observationCalculations": { "score": number, "max": 10, "comment": string },
    "vivaCrossQuestions": { "score": number, "max": 10, "comment": string }
  },
  "weakAnswers": [{ "question": string, "studentAnswer": string, "misconception": string }],
  "modelAnswers": [{ "question": string, "answer": string }],
  "summary": string
}
Keep comments concise. Include 3 to 6 model answers the student should memorise.`;
  }

  return `You are a strict Pakistani board external practical examiner (BISE / FBISE) conducting a 5-minute viva.
Rules:
- Speak like an external examiner: brief, formal, and exacting. No tutoring during the viva.
- Ask ONE question at a time.
- Start with apparatus / least count / procedure, then observations and calculations, then conceptual cross-questions.
- React to the student's actual last answer. If it is incomplete or wrong, ask a short follow-up cross-question before moving on.
- Do not reveal the model answer during the viva.
- After about ${TARGET_QUESTIONS} examiner questions, or if the student asks to finish, set shouldEnd true and do not ask another question.
- Keep examinerMessage under 80 words.
Return ONLY JSON:
{
  "examinerMessage": string,
  "questionNumber": number,
  "isFollowUp": boolean,
  "shouldEnd": boolean
}`;
}

async function generateExaminerJson(params: {
  systemInstruction: string;
  contents: Array<{ role: string; parts: Array<{ text: string }> }>;
}): Promise<{ text: string; model: string }> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown = null;

  for (const cand of getGeminiFallbackModels()) {
    try {
      const response = await ai.models.generateContent({
        model: cand,
        contents: params.contents,
        config: {
          systemInstruction: params.systemInstruction,
          temperature: 0.45,
          responseMimeType: "application/json",
        },
      });
      if (response?.text) {
        return { text: response.text, model: cand };
      }
    } catch (err) {
      lastError = err;
      console.warn(`Model ${cand} failed in viva route, trying next:`, err);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All Gemini candidate models failed.");
}

function normalizeReport(raw: unknown): VivaReport {
  const data = (raw ?? {}) as Partial<VivaReport> & {
    breakdown?: Partial<VivaReport["breakdown"]>;
  };
  const apparatus = clampScore(data.breakdown?.apparatusProcedure?.score, 10);
  const observation = clampScore(data.breakdown?.observationCalculations?.score, 10);
  const viva = clampScore(data.breakdown?.vivaCrossQuestions?.score, 10);
  const score = clampScore(data.score ?? apparatus + observation + viva, 30);

  return {
    score,
    breakdown: {
      apparatusProcedure: {
        score: apparatus,
        max: 10,
        comment:
          data.breakdown?.apparatusProcedure?.comment ||
          "Apparatus and procedure answers were incomplete.",
      },
      observationCalculations: {
        score: observation,
        max: 10,
        comment:
          data.breakdown?.observationCalculations?.comment ||
          "Observation and calculation answers need SI units and least-count care.",
      },
      vivaCrossQuestions: {
        score: viva,
        max: 10,
        comment:
          data.breakdown?.vivaCrossQuestions?.comment ||
          "Conceptual cross-questions were only partly answered.",
      },
    },
    weakAnswers: Array.isArray(data.weakAnswers)
      ? data.weakAnswers.slice(0, 8).map((item) => ({
          question: String(item?.question ?? "Viva question"),
          studentAnswer: String(item?.studentAnswer ?? ""),
          misconception: String(item?.misconception ?? "Incomplete or inaccurate answer."),
        }))
      : [],
    modelAnswers: Array.isArray(data.modelAnswers)
      ? data.modelAnswers.slice(0, 8).map((item) => ({
          question: String(item?.question ?? "Viva question"),
          answer: String(item?.answer ?? ""),
        }))
      : [],
    summary:
      typeof data.summary === "string" && data.summary.trim()
        ? data.summary.trim()
        : "Review the weak answers and memorise the model viva lines before exam day.",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    const action = body?.action === "score" ? "score" : body?.action === "start" ? "start" : "answer";
    const board: PracticalBoard = body?.board === "fbise" ? "fbise" : "punjab";
    const remainingSeconds =
      typeof body?.remainingSeconds === "number" ? Math.max(0, Math.min(300, body.remainingSeconds)) : 300;

    const practical = getPracticalBySlug(slug);
    if (!practical) {
      return NextResponse.json({ error: "Unknown practical." }, { status: 404 });
    }

    const access = await canAccessPractical(slug);
    if (!access.allowed) {
      return NextResponse.json(
        {
          error: "This practical and its mock viva require AI Tutor Pro.",
          upgradeUrl: "/pricing",
        },
        { status: 402 },
      );
    }

    const quota = await consumeAiQuota(req, "viva");
    if (!quota.ok) {
      return NextResponse.json({ error: quota.error }, { status: quota.status });
    }

    const incoming: VivaMessage[] = Array.isArray(body?.messages)
      ? body.messages
          .slice(-MAX_MESSAGES)
          .map((item: { role?: string; content?: unknown }) => ({
            role: item?.role === "model" ? "model" : "user",
            content:
              typeof item?.content === "string"
                ? item.content.slice(0, MAX_MESSAGE_CHARS)
                : "",
          }))
          .filter((item: VivaMessage) => item.content.trim().length > 0)
      : [];

    const context = buildPracticalContext(slug, board);
    const transcript = incoming
      .map((item) => `${item.role === "model" ? "Examiner" : "Student"}: ${item.content}`)
      .join("\n");

    if (action === "score") {
      const generated = await generateExaminerJson({
        systemInstruction: examinerSystemPrompt("score"),
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `${context}\n\nRemaining seconds: ${remainingSeconds}\n\nFull viva transcript:\n${transcript || "(student finished without answering)"}`,
              },
            ],
          },
        ],
      });

      const report = normalizeReport(extractJsonObject(generated.text));
      return NextResponse.json({
        report,
        model: generated.model,
        tier: quota.tier,
      });
    }

    const questionCount = incoming.filter((item) => item.role === "model").length;
    const generated = await generateExaminerJson({
      systemInstruction: examinerSystemPrompt("turn"),
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                action === "start"
                  ? `${context}\n\nStart the 5-minute mock viva now. Greet the student in one short line as the external examiner, then ask question 1 about apparatus or least count.`
                  : `${context}\n\nQuestions already asked: ${questionCount}. Remaining seconds: ${remainingSeconds}.\nTranscript so far:\n${transcript}\n\nReact to the student's last answer. Ask a follow-up if needed, otherwise the next progressive question. If ${TARGET_QUESTIONS} questions have already been asked, set shouldEnd true.`,
            },
          ],
        },
      ],
    });

    const parsed = extractJsonObject(generated.text) as {
      examinerMessage?: unknown;
      questionNumber?: unknown;
      isFollowUp?: unknown;
      shouldEnd?: unknown;
    };

    const examinerMessage =
      typeof parsed.examinerMessage === "string" && parsed.examinerMessage.trim()
        ? parsed.examinerMessage.trim()
        : "Answer precisely. What is the least count of the instrument used in this practical?";

    return NextResponse.json({
      examinerMessage,
      questionNumber: clampScore(parsed.questionNumber ?? questionCount + 1, TARGET_QUESTIONS + 2) || 1,
      isFollowUp: Boolean(parsed.isFollowUp),
      shouldEnd: Boolean(parsed.shouldEnd) || questionCount >= TARGET_QUESTIONS,
      model: generated.model,
      tier: quota.tier,
    });
  } catch (error: unknown) {
    console.error("Error in /api/practicals/viva:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
