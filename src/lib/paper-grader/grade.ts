import "server-only";

import { GoogleGenAI } from "@google/genai";
import {
  getGeminiApiKey,
  getGeminiFallbackModels,
} from "@/lib/ai/gemini";
import type { ChatImagePayload } from "@/lib/ai/photoDoubt";
import { buildFallbackGrade } from "./fallback";
import { parsePaperGradeResult } from "./parse";
import { buildPaperGraderPrompt } from "./prompt";
import { SAMPLE_GRADE_RESULT } from "./samples";
import type {
  PaperGradeResult,
  PaperGradeSource,
  PaperGraderBoard,
  PaperGraderGrade,
  PaperGraderQuestionType,
  PaperGraderSubject,
} from "./types";

export type GradePaperSheetParams = {
  board: PaperGraderBoard;
  questionType: PaperGraderQuestionType;
  marks: number;
  subject: PaperGraderSubject;
  grade: PaperGraderGrade;
  questionPrompt: string;
  image: ChatImagePayload | null;
  demo: boolean;
  deepRubric: boolean;
};

export async function gradePaperSheet(
  params: GradePaperSheetParams,
): Promise<{ result: PaperGradeResult; source: PaperGradeSource; model: string | null }> {
  if (params.demo && !params.image) {
    return {
      result: {
        ...SAMPLE_GRADE_RESULT,
        maxScore: 5,
        deepRubric: false,
      },
      source: "demo",
      model: null,
    };
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return {
      result: buildFallbackGrade({
        ...params,
        reason: "GEMINI_API_KEY is not configured on the server. Showing the board presentation rubric instead of a live vision grade.",
      }),
      source: params.demo ? "demo" : "fallback",
      model: null,
    };
  }

  if (!params.image) {
    return {
      result: buildFallbackGrade({
        ...params,
        reason: "A photo of the handwritten answer sheet is required for live grading.",
      }),
      source: "fallback",
      model: null,
    };
  }

  const prompt = buildPaperGraderPrompt(params);
  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown = null;

  for (const model of getGeminiFallbackModels()) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: params.image.mimeType,
                  data: params.image.data,
                },
              },
            ],
          },
        ],
        config: {
          temperature: 0.25,
        },
      });

      if (response?.text) {
        const result = parsePaperGradeResult(response.text, params.marks, params.deepRubric);
        return { result, source: "gemini", model };
      }
    } catch (error) {
      lastError = error;
      console.warn(`Model ${model} failed in paper-grader, trying next:`, error);
    }
  }

  return {
    result: buildFallbackGrade({
      ...params,
      reason:
        lastError instanceof Error
          ? `Live vision grading failed: ${lastError.message}`
          : "All Gemini candidate models failed. Showing the board presentation rubric.",
    }),
    source: "fallback",
    model: null,
  };
}
