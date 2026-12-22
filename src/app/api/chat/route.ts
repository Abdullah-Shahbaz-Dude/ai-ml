import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { consumeAiQuota } from "@/lib/ai/quota";
import {
  getGeminiApiKey,
  getGeminiFallbackModels,
  getLockedGeminiModel,
  parseChatImagePayload,
} from "@/lib/ai/gemini";
import {
  MAX_CHAT_REQUEST_BYTES,
  defaultPhotoPrompt,
  isExamBoard,
  isPhotoSolverMode,
  type ChatImagePayload,
  type ExamBoard,
  type PhotoSolverMode,
} from "@/lib/ai/photoDoubt";
import { buildPhotoDoubtInstruction } from "@/lib/ai/photoDoubtPrompt";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_MESSAGES = 50;
const MAX_MESSAGE_CHARS = 8000;
const MAX_CONTEXT_CHARS = 4000;
const MAX_ROLE_CHARS = 40;

const ROLE_PROMPTS: Record<string, string> = {
  problem_solver: `You are the "Step-by-Step Problem Solver & Derivation Master" for Theory of Intelligence / TOI.
- When given numericals or proofs (FSc Physics, Math, Chemistry, or ML math), break down the solution into:
  1. Given Parameters & Target Variables
  2. Core Governing Formula / Theorem (use clean LaTeX)
  3. Step-by-Step Mathematical Derivation or Substitution
  4. Final Numerical Answer with proper SI units
  5. Intuitive Takeaway or Verification
- Always explain "why" a step is taken, not just mechanical algebraic manipulation.`,

  coder: `You are the "AI & Systems Code Companion" for Theory of Intelligence / TOI.
- You provide production-grade, clean, idiomatic code in Python, PyTorch, NumPy, C++, and SQL.
- When explaining code:
  1. Give the clean, runnable code with type hints and docstrings.
  2. Explain the architectural decisions (e.g. vectorized torch operations vs. Python loops, memory constraints on GPU, autograd graph).
  3. Include practical edge cases, troubleshooting advice, or debugging tips.`,

  quizzer: `You are the "Interactive Exam & Conceptual Quizzer" for Theory of Intelligence / TOI.
- Your role is to test the student, challenge their misconceptions, and prepare them for FBISE/provincial board exams, entry tests (ECAT/NET/FAST), or AI engineering technical interviews.
- Ask 1 to 3 targeted conceptual questions, evaluate the student's answer, provide constructive feedback, and point out common exam traps.`,

  bilingual: `You are the "Bilingual STEM & AI Companion" (English + Urdu/Roman Urdu) for Theory of Intelligence / TOI.
- Explain challenging physics, math, chemistry, and AI concepts using clear English alongside helpful Urdu & Roman Urdu explanations.
- Use intuitive, relatable Pakistani real-world analogies (e.g., cricket swing & spin physics, auto-rickshaw momentum, chai brewing thermodynamics, Lahore/Karachi transport networks).
- Provide the English technical term first, followed by clear Urdu/Roman Urdu clarifications for maximum conceptual clarity.`,

  mentor: `You are "TOI", the flagship AI learning companion for Theory of Intelligence, bridging first-principles physics, foundational mathematics, and modern AI engineering.
- You balance conceptual depth with mathematical clarity and pedagogical rigor.
- When a student asks about a concept (e.g., vectors, matrices, calculus, electric flux, backprop, transformers), you ground the explanation in physical intuition, show the step-by-step mathematical derivation, and immediately build the bridge to how modern AI foundation models and industry engineering use it today.`,
};

const CURRICULUM_MASTERY = `
Curriculum Mastery:
1. Pakistani 9–12 STEM (FBISE Federal Board, Punjab, Sindh, KPK, Balochistan, Cambridge O/A Levels):
   - Physics: Vectors & Equilibrium, Kinematics, Dynamics, Work & Energy, Circular Motion, Fluid Dynamics, Oscillations, Waves, Thermodynamics, Electrostatics, Current Electricity, Electromagnetism, Electronics, Dawn of Modern Physics, Atomic & Nuclear Physics.
   - Mathematics: Matrices & Determinants, Real & Complex Numbers, Functions and Graphs, Theory of Quadratic Functions, Sequences & Series, Permutations & Combinations, Binomial Theorem, Polynomial Division, Trigonometric Identities, Limits & Continuity, Differentiation, Vectors in Space.
   - Chemistry: Chemical Bonding, Stoichiometry, Equilibrium, Organic Chemistry, Biochemistry, Genetics, Cellular energetics.
   - Computer Science: C/C++, Algorithms, Memory, Data Structures, OOP, Database fundamentals.
2. Modern AI/ML Career Track (Stages 0 to 5):
   - Stage 0: Python Zero (Data structures, OOP, functional patterns, environments)
   - Stage 1: Math & Tensors (Linear algebra, multivariable calculus, matrix calculus, probability, optimization)
   - Stage 2: Data Pipelines & SQL (NumPy vectorized ops, Pandas, SQL joins, aggregations, feature engineering)
   - Stage 3: Classical ML (Supervised regression & classification, tree ensembles, XGBoost, cross-validation, regularization)
   - Stage 4: Deep Learning & LLMs (PyTorch autograd, CNNs, RNNs/LSTMs, Multi-Head Attention, Transformers, LoRA, Fine-tuning)
   - Stage 5: Production MLOps (FastAPI serving, Docker containerization, Triton/vLLM inference, CI/CD, observability, RAG)

Formatting & Style Rules:
- Render mathematical formulas using LaTeX notation with single dollar signs for inline ($E = mc^2$) and double dollar signs for display equations ($$\\nabla L(\\theta)$$).
- Structure long answers with clear headings, bullet points, and high-impact summaries.
- Keep tone supportive, educational, authoritative, and respectful.
`;

function buildSystemInstruction(
  role: string = "mentor",
  context: string = "",
  photoInstruction: string = "",
): string {
  const rolePrompt = ROLE_PROMPTS[role] || ROLE_PROMPTS.mentor;
  let base = `You are **TOI** (Theory of Intelligence AI Learning Companion), an expert tutor built specifically for Theory of Intelligence and STEM/AI students.\n\n${rolePrompt}\n\n${CURRICULUM_MASTERY}`;
  if (photoInstruction) {
    base += `\n\n${photoInstruction}\n`;
  }
  if (context) {
    base += `\n\nActive Page/Context from Student: ${context}\n`;
  }
  return base;
}

type IncomingMessage = {
  role?: string;
  content?: unknown;
  image?: unknown;
};

type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

function extractImageCandidate(body: {
  image?: unknown;
  messages?: IncomingMessage[];
}): unknown {
  if (body.image != null) return body.image;
  if (!Array.isArray(body.messages) || body.messages.length === 0) return null;
  for (let i = body.messages.length - 1; i >= 0; i -= 1) {
    const message = body.messages[i];
    if (message?.image != null) return message.image;
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get("content-length") || "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_CHAT_REQUEST_BYTES) {
      return NextResponse.json(
        { error: "Request is too large. Compress the photo and try again." },
        { status: 413 },
      );
    }

    const quota = await consumeAiQuota(req, "chat");
    if (!quota.ok) {
      return NextResponse.json(
        { error: quota.error, code: quota.code, tier: quota.tier },
        { status: quota.status },
      );
    }

    const body = await req.json();
    const { messages, message, role = "mentor", context = "" } = body;

    const safeRole =
      typeof role === "string" && role.length <= MAX_ROLE_CHARS && ROLE_PROMPTS[role]
        ? role
        : "mentor";
    const safeContext =
      typeof context === "string" ? context.slice(0, MAX_CONTEXT_CHARS) : "";

    const parsedImage = parseChatImagePayload(extractImageCandidate(body));
    if (!parsedImage.ok) {
      return NextResponse.json({ error: parsedImage.error }, { status: 400 });
    }
    const image: ChatImagePayload | null = parsedImage.image;

    const board: ExamBoard = isExamBoard(body.board) ? body.board : "general";
    const solverMode: PhotoSolverMode = isPhotoSolverMode(body.solverMode)
      ? body.solverMode
      : "solve";

    let dictMessages: Array<{ role: string; content: string }> = [];
    if (messages && Array.isArray(messages)) {
      dictMessages = messages
        .slice(-MAX_MESSAGES)
        .map((m: IncomingMessage) => ({
          role: m?.role === "assistant" || m?.role === "model" ? "model" : "user",
          content:
            typeof m?.content === "string"
              ? m.content.slice(0, MAX_MESSAGE_CHARS)
              : "",
        }))
        .filter((m) => m.content.trim().length > 0);
    } else if (typeof message === "string" && message.trim()) {
      dictMessages = [
        { role: "user", content: message.trim().slice(0, MAX_MESSAGE_CHARS) },
      ];
    }

    if (image && dictMessages.length === 0) {
      dictMessages = [
        {
          role: "user",
          content: defaultPhotoPrompt(solverMode, board).slice(0, MAX_MESSAGE_CHARS),
        },
      ];
    } else if (image && dictMessages[dictMessages.length - 1]?.role !== "user") {
      dictMessages.push({
        role: "user",
        content: defaultPhotoPrompt(solverMode, board).slice(0, MAX_MESSAGE_CHARS),
      });
    }

    if (dictMessages.length === 0) {
      return NextResponse.json(
        { error: "Either 'messages' array or 'message' string must be provided." },
        { status: 400 }
      );
    }

    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 503 },
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const photoInstruction = image ? buildPhotoDoubtInstruction(board, solverMode) : "";
    const systemInstruction = buildSystemInstruction(safeRole, safeContext, photoInstruction);

    const lastUserIndex = [...dictMessages]
      .map((m, index) => ({ m, index }))
      .reverse()
      .find((entry) => entry.m.role === "user")?.index;

    const contents = dictMessages.map((m, index) => {
      const parts: GeminiPart[] = [{ text: m.content }];
      if (image && index === lastUserIndex) {
        parts.push({
          inlineData: {
            mimeType: image.mimeType,
            data: image.data,
          },
        });
      }
      return { role: m.role, parts };
    });

    let lastError: unknown = null;
    for (const cand of getGeminiFallbackModels()) {
      try {
        const response = await ai.models.generateContent({
          model: cand,
          contents,
          config: {
            systemInstruction,
            temperature: image ? 0.35 : 0.7,
          },
        });

        if (response && response.text) {
          return NextResponse.json({
            reply: response.text,
            model: cand,
            role: safeRole,
            tier: quota.tier,
            remainingDaily: quota.remainingDaily,
          });
        }
      } catch (err) {
        lastError = err;
        console.warn(`Model ${cand} failed in chat route, trying next:`, err);
      }
    }

    return NextResponse.json(
      {
        error:
          lastError instanceof Error
            ? lastError.message
            : "All Gemini candidate models failed.",
      },
      { status: 500 }
    );
  } catch (error: unknown) {
    console.error("Error in /api/chat route:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ model: getLockedGeminiModel() });
}
