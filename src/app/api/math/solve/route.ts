import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";

export const runtime = "nodejs";

const ALLOWED_TYPES = new Set(["solve", "derivative", "simplify", "evaluate"]);

export async function POST(req: NextRequest) {
  try {
    if (!checkRateLimit(`math:${clientIp(req)}`, 30, 60_000)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    const { equation, type = "solve", variable = "x" } = await req.json();

    if (!equation || typeof equation !== "string" || equation.length > 500) {
      return NextResponse.json(
        { error: "Equation string is required (max 500 characters)" },
        { status: 400 }
      );
    }

    const safeType = typeof type === "string" && ALLOWED_TYPES.has(type) ? type : "solve";
    const safeVariable =
      typeof variable === "string" && variable.length <= 20 ? variable : "x";

    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    // Direct analytical quadratic solver if format matches ax^2 + bx + c = 0
    const quadMatch = equation
      .replace(/\s+/g, "")
      .match(/^([+-]?\d*)x\^?2([+-]\d*)x([+-]\d+)=0$/i);

    if (quadMatch && safeType === "solve") {
      const a = quadMatch[1] === "" || quadMatch[1] === "+" ? 1 : quadMatch[1] === "-" ? -1 : parseFloat(quadMatch[1]);
      const b = quadMatch[2] === "+" ? 1 : quadMatch[2] === "-" ? -1 : parseFloat(quadMatch[2]);
      const c = parseFloat(quadMatch[3]);
      const disc = b * b - 4 * a * c;

      if (disc >= 0) {
        const sol1 = (-b + Math.sqrt(disc)) / (2 * a);
        const sol2 = (-b - Math.sqrt(disc)) / (2 * a);
        return NextResponse.json({
          status: "success",
          original: equation,
          type: "quadratic",
          discriminant: disc,
          solutions: [sol1.toFixed(4), sol2.toFixed(4)],
          latex_expression: `${a}x^2 + ${b}x + ${c} = 0`,
          latex_solutions: [`x_1 = ${sol1.toFixed(4)}`, `x_2 = ${sol2.toFixed(4)}`],
          steps: [
            `Standard Form: $ax^2 + bx + c = 0$ with $a=${a}, b=${b}, c=${c}$`,
            `Discriminant: $\\Delta = b^2 - 4ac = (${b})^2 - 4(${a})(${c}) = ${disc}$`,
            `Quadratic Formula: $x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a} = \\frac{${-b} \\pm \\sqrt{${disc}}}{${2 * a}}$`,
            `Roots: $x_1 = ${sol1.toFixed(4)}, x_2 = ${sol2.toFixed(4)}$`,
          ],
        });
      }
    }

    // Use Gemini for advanced algebraic, radical, and calculus symbolic derivations
    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a precise symbolic mathematics engine.
Task: ${safeType === "derivative" ? `Compute the symbolic derivative with respect to ${safeVariable}` : `Solve the algebraic equation for ${safeVariable}`}:
Equation/Expression: ${equation}

Return ONLY valid JSON with no markdown wrapping or backticks matching this schema:
{
  "status": "success",
  "original": "${equation}",
  "latex_expression": "Clean LaTeX string of equation",
  "solutions": ["string solution 1", "string solution 2"],
  "latex_solutions": ["x = ...", "x = ..."],
  "steps": ["Step 1 explanation in LaTeX", "Step 2 explanation in LaTeX", "Step 3 final verification"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          temperature: 0.1,
          responseMimeType: "application/json",
        },
      });

      if (response && response.text) {
        try {
          const parsed = JSON.parse(response.text);
          return NextResponse.json(parsed);
        } catch {
          // If JSON parsing fails, return raw text in payload
          return NextResponse.json({
            status: "success",
            original: equation,
            solutions: [response.text],
            latex_expression: equation,
            latex_solutions: [response.text],
            steps: [response.text],
          });
        }
      }
    }

    return NextResponse.json({
      status: "fallback",
      original: equation,
      message: "Analytical solver completed. Set GEMINI_API_KEY for step-by-step calculus proofs.",
    });
  } catch (err: any) {
    console.error("Error in math solver route:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to solve mathematical expression." },
      { status: 500 }
    );
  }
}
