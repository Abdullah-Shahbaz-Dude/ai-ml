import "server-only";

import type { ExamBoard, PhotoSolverMode } from "@/lib/ai/photoDoubt";
import { boardLabel } from "@/lib/ai/photoDoubt";

const SHARED_VISION_RULES = `
You are reading a student photo. The image may be a textbook page, past-paper crop, screenshot, or handwritten notebook work.
- Transcribe the question faithfully before solving or grading. If handwriting is unclear, state the most likely reading and note the uncertainty.
- Use clean LaTeX with $...$ for inline math and $$...$$ for display math.
- Convert every given quantity into SI units before substitution, and show the conversion.
- Keep the tone of a careful Pakistani board examiner and tutor: precise, encouraging, and exam-practical.
- If the photo is not a STEM question or solution, say so briefly and ask the student to retake a clearer photo.
`;

const SOLVE_STRUCTURE = `
Return the solution with these exact headings, in this order:
1. **Given Data** — list every known quantity with original units and SI conversions.
2. **To Find** — the required quantity or quantities.
3. **Formula** — the governing equation(s) in exam-writable form.
4. **Step-by-step Substitution & Derivation** — algebraic rearrangement first, then numeric substitution. Show intermediate values.
5. **Final Answer with SI Units** — boxed or bold, with the correct SI unit and sensible significant figures.
6. **Mark Allocation Hints** — estimated marks a board examiner would award for each heading.
`;

const GRADE_STRUCTURE = `
Return the evaluation with these exact headings, in this order:
1. **Question Identified** — restate the question being attempted.
2. **Estimated Mark Breakdown** — a small table or list covering Given Data, To Find, Formula, Calculation / Substitution, SI Units, and Final Answer. Give estimated marks awarded vs typical marks.
3. **Where Marks Were Lost** — quote or describe the exact step, such as missing SI units, wrong sign, skipped formula, arithmetic slip, or incomplete conversion.
4. **Corrected Step** — rewrite the lost step the way it should appear in the board answer booklet.
5. **Board-Ready Full Solution** — the complete corrected solution using Given Data, To Find, Formula, Step-by-step Substitution, and Final Answer with SI Units.
6. **Examiner Notes** — 2 to 4 concise tips for the next attempt.
If the photo is only a question and not an attempt, say so and switch to a full Solve Question solution instead of inventing lost marks.
`;

function punjabSolveGuidance(): string {
  return `
Punjab Board (BISE) Solve Question style:
- Follow strict step-wise presentation used in BISE answer booklets.
- Award method marks only when the formula is written, even if the final number is correct.
- Missing SI units on the final answer typically costs the last mark.
- Show unit conversion as its own line under Given Data.
- Typical numerical split to hint (adjust to the question): Given Data 1, To Find 0.5–1, Formula 1, Calculation 2, Answer with units 1.
- Prefer conventional symbols from Punjab textbook wording (for example $v_i$, $v_f$, $s$, $F$, $I$, $V$).
`;
}

function punjabGradeGuidance(): string {
  return `
Punjab Board (BISE) Grade My Attempt style:
- Mark like a BISE examiner: each missing heading can lose a step mark.
- A correct number with no formula, skipped substitution, or missing unit is not full marks.
- Call out carry-forward only when the method after an earlier slip is otherwise correct.
- Be explicit: "½ mark lost: SI unit missing on final answer" rather than a vague comment.
`;
}

function federalSolveGuidance(): string {
  return `
Federal Board (FBISE) Solve Question style:
- Align the solution with FBISE SLO expectations: concept, method, and accurate result.
- After the formula, add one short conceptual sentence explaining why that relation applies.
- Still present Given Data, To Find, Formula, Substitution, and Final Answer with SI Units so the script remains examiner-friendly.
- Typical numerical split to hint (adjust to the question): concept/given 1, formula/method 2, calculation 1–2, answer with units 1.
- Prefer FBISE textbook language and SI units; mention the relevant SLO idea in plain words.
`;
}

function federalGradeGuidance(): string {
  return `
Federal Board (FBISE) Grade My Attempt style:
- Check conceptual clarity as well as arithmetic. A memorized formula with no understanding can lose the concept mark.
- Still deduct for missing formula, wrong substitution, sign errors, and missing SI units.
- In Examiner Notes, name the SLO-style idea the student should revise.
- Distinguish a conceptual mistake from a calculation slip.
`;
}

function generalSolveGuidance(): string {
  return `
General / Standard Solve Question style:
- Use the same five-part numerical structure without claiming a specific BISE mark scheme.
- Keep unit conversions, formula, substitution, and SI units complete.
- Mark allocation hints may be omitted or given as a light study guide.
`;
}

function generalGradeGuidance(): string {
  return `
General / Standard Grade My Attempt style:
- Evaluate completeness, correctness, units, and working.
- Point out the first serious error and show the corrected step.
- Do not invent official Punjab or Federal mark tariffs.
`;
}

export function buildPhotoDoubtInstruction(
  board: ExamBoard,
  mode: PhotoSolverMode,
): string {
  const boardName = boardLabel(board);
  const modeTitle = mode === "grade" ? "Grade My Attempt" : "Solve Question";
  const structure = mode === "grade" ? GRADE_STRUCTURE : SOLVE_STRUCTURE;
  let boardGuidance = "";

  if (board === "punjab") {
    boardGuidance = mode === "grade" ? punjabGradeGuidance() : punjabSolveGuidance();
  } else if (board === "federal") {
    boardGuidance = mode === "grade" ? federalGradeGuidance() : federalSolveGuidance();
  } else {
    boardGuidance = mode === "grade" ? generalGradeGuidance() : generalSolveGuidance();
  }

  return `
Photo Doubt Solver is active.
Selected board: ${boardName}
Selected mode: ${modeTitle}

${SHARED_VISION_RULES}
${structure}
${boardGuidance}
`.trim();
}
