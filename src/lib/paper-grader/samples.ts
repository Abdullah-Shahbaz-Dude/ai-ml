import type { PaperGradeResult } from "./types";
import { formatScore } from "./types";

export const SAMPLE_QUESTION_PROMPT =
  "A car starts from rest and accelerates uniformly at 2 m/s² for 5 s. Calculate (i) the final velocity and (ii) the distance covered.";

export const SAMPLE_TRANSCRIPTION = `v = u + at
= 0 + 2 x 5
= 10

s = ut + 1/2 at^2
= 0 + 1/2 x 2 x 25
= 25`;

export const SAMPLE_TOPPER_REWRITE = `**Q.** A car starts from rest and accelerates uniformly at $2\\,\\mathrm{m/s^2}$ for $5\\,\\mathrm{s}$. Calculate (i) the final velocity and (ii) the distance covered.

**Given Data**
- Initial velocity, $u = 0$ (starts from rest)
- Acceleration, $a = 2\\,\\mathrm{m/s^2}$
- Time, $t = 5\\,\\mathrm{s}$

**To Find**
- Final velocity, $v = ?$
- Distance covered, $s = ?$

**Formula**
$$v = u + at$$
$$s = ut + \\tfrac{1}{2}at^{2}$$

**Solution**
**(i) Final velocity**
$$v = 0 + (2)(5) = 10\\,\\mathrm{m/s}$$

**(ii) Distance covered**
$$s = (0)(5) + \\tfrac{1}{2}(2)(5)^{2} = 25\\,\\mathrm{m}$$

**Result**
Final velocity $= \\boxed{10\\,\\mathrm{m/s}}$
Distance covered $= \\boxed{25\\,\\mathrm{m}}$`;

export const SAMPLE_GRADE_RESULT: PaperGradeResult = {
  estimatedScore: 3.5,
  maxScore: 5,
  potentialScore: 5,
  scoreLabel: formatScore(3.5, 5),
  potentialLabel: formatScore(5, 5),
  transcription: SAMPLE_TRANSCRIPTION,
  questionIdentified: SAMPLE_QUESTION_PROMPT,
  deductions: [
    {
      id: "structure",
      category: "Missing Given / To Find / Formula / Solution / Result structure",
      marksLost: 1,
      detail:
        "The working jumps straight into substitution. A Punjab BISE checker expects Given Data, To Find, Formula, Solution, and Result as separate headings.",
      severity: "high",
    },
    {
      id: "units",
      category: "Missing or incorrect SI units / boxed final answer",
      marksLost: 0.5,
      detail:
        "Both answers stop at 10 and 25 with no SI unit and no boxed Result line. Missing units typically cost the last half to full mark.",
      severity: "high",
    },
    {
      id: "headings",
      category: "Missing bold headings / subheadings / underlined key terms",
      marksLost: 0,
      detail:
        "No underlined symbols or part labels (i) and (ii). Headings make the script easy to award step marks.",
      severity: "medium",
    },
    {
      id: "diagram",
      category: "Missing or unlabeled diagram / vector arrows",
      marksLost: 0,
      detail: "This numerical does not require a diagram. No diagram penalty applied.",
      severity: "low",
    },
    {
      id: "presentation",
      category: "Length or neatness / margin / cut-mark presentation issues",
      marksLost: 0,
      detail:
        "The working is short and readable, but the two parts run together without spacing. Leave a blank line between (i) and (ii).",
      severity: "low",
    },
  ],
  topperRewrite: SAMPLE_TOPPER_REWRITE,
  examinerNotes: [
    "Write Given Data with SI units before any substitution.",
    "Show the formula on its own line, then substitute with units carried through.",
    "Close with a boxed Result so the checker can award the final mark at a glance.",
  ],
  shareSummary:
    "BISE Paper Grader · Theory of Intelligence\nDraft: 3.5 / 5 → Topper Format: 5 / 5\nLost marks: missing Given/To Find headings and SI units on the final answers.\nTry it: /paper-grader",
  deepRubric: false,
};

export const SAMPLE_SHEET_LINES = [
  "Q. car starts from rest",
  "a = 2    t = 5",
  "",
  "v = u + at",
  "= 0 + 2 x 5",
  "= 10",
  "",
  "s = ut + 1/2 at^2",
  "= 0 + 1/2 x 2 x 25",
  "= 25",
];
