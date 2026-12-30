import type { AuthoredPaper, MarkingKey, PaperAnswer } from "./schema";

export type PaperAttempt = {
  selections: Record<string, string[]>;
  mcqAnswers: Record<string, number>;
  writtenAnswers: Record<string, string>;
};
export type ObjectiveResult = { id: string; questionNumber: string; prompt: string; options: string[]; selected: number | null; correctIndex: number; marks: number; awarded: number; explanation: string };
export type WrittenResult = { id: string; questionNumber: string; prompt: string; response: string; marks: number; key: PaperAnswer };
export type AttemptResult = { objectiveAwarded: number; objectiveMax: number; writtenMax: number; selectedWrittenMax: number; objective: ObjectiveResult[]; written: WrittenResult[] };
const plainObject = (v: unknown): v is Record<string, unknown> => Boolean(v && typeof v === "object" && !Array.isArray(v));
/** Validate selections and objective choices against server-owned paper; no AI, no client-supplied answer key. */
export function scoreAuthoredAttempt(paper: AuthoredPaper, key: MarkingKey, input: unknown): AttemptResult {
  if (!plainObject(input)) throw new Error("Invalid attempt");
  const selections = input.selections, mcq = input.mcqAnswers, written = input.writtenAnswers;
  if (!plainObject(selections) || !plainObject(mcq) || !plainObject(written)) throw new Error("Invalid answer maps");
  const answerKeys = new Map(key.answers.map(a => [a.id, a]));
  const objective: ObjectiveResult[] = [], writing: WrittenResult[] = [];
  const allowedGroups = new Set<string>(), allowedMcq = new Set<string>(), allowedWritten = new Set<string>();
  let objectiveMax = 0, writtenMax = 0, selectedWrittenMax = 0;
  for (const section of paper.sections) for (const group of section.groups) {
    allowedGroups.add(group.id);
    const compulsory = group.attempt === group.questions.length;
    const submitted = selections[group.id] ?? [];
    if (!Array.isArray(submitted) || submitted.some(x => typeof x !== "string") ||
      new Set(submitted).size !== submitted.length || submitted.length > group.attempt ||
      submitted.some(x => !group.questions.some(q => q.id === x))) throw new Error("Invalid or excessive selections in " + group.label);
    const selectedIds = new Set(compulsory ? group.questions.map(q => q.id) : submitted as string[]);
    // Objective groups must be compulsory and not mixed with written choices.
    const hasMcq = group.questions.some(q => Boolean(q.options));
    if (hasMcq && (!compulsory || group.questions.some(q => !q.options))) throw new Error("Unsupported mixed objective choice group");
    if (hasMcq) objectiveMax += group.marks;
    else writtenMax += group.marks;
    for (const q of group.questions) {
      if (q.options) {
        allowedMcq.add(q.id);
        const choice = mcq[q.id];
        if (choice !== undefined && (typeof choice !== "number" || !Number.isInteger(choice) || choice < 0 || choice >= q.options.length)) throw new Error("Invalid objective response");
        const a = answerKeys.get(q.id)!;
        const selectedOption = typeof choice === "number" ? choice : null;
        objective.push({ id: q.id, questionNumber: q.number, prompt: q.prompt, options: q.options, selected: selectedOption, correctIndex: a.correctIndex!, marks: q.marks, awarded: selectedOption === a.correctIndex ? q.marks : 0, explanation: a.workedAnswer });
        continue;
      }
      const items = q.parts?.map(p => ({ id: p.id, prompt: p.prompt, marks: p.marks, number: q.number + " (" + p.label + ")" })) ?? [{ id: q.id, prompt: q.prompt, marks: q.marks, number: q.number }];
      for (const a of items) {
        allowedWritten.add(a.id);
        const response = written[a.id];
        if (response !== undefined && (typeof response !== "string" || response.length > 20000)) throw new Error("Invalid written response");
        if (!selectedIds.has(q.id)) continue;
        selectedWrittenMax += a.marks;
        writing.push({ id: a.id, questionNumber: a.number, prompt: a.prompt, response: typeof response === "string" ? response : "", marks: a.marks, key: answerKeys.get(a.id)! });
      }
    }
  }
  if (Object.keys(selections).some(id => !allowedGroups.has(id)) || Object.keys(mcq).some(id => !allowedMcq.has(id)) || Object.keys(written).some(id => !allowedWritten.has(id))) throw new Error("Unknown answer or group ID");
  return { objectiveAwarded: objective.reduce((n, r) => n + r.awarded, 0), objectiveMax, writtenMax, selectedWrittenMax, objective, written: writing };
}

/** Wall-clock deadline, immune to interval drift and background-tab throttling. */
export function remainingSeconds(deadline: number, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export type MockPhase = "all" | "objective" | "written";
export function initialPhase(paper: Pick<AuthoredPaper, "objectiveMinutes">): MockPhase { return paper.objectiveMinutes ? "objective" : "all"; }
export function phaseDurationSeconds(paper: Pick<AuthoredPaper, "timeMinutes" | "objectiveMinutes">, phase: MockPhase) {
  const objective = paper.objectiveMinutes ?? 0;
  return 60 * (phase === "objective" ? objective : phase === "written" ? paper.timeMinutes - objective : paper.timeMinutes);
}

/** Preserve the written allowance on early continuation, but never add time after objective expiry. */
export function writtenDeadline(paper: Pick<AuthoredPaper, "timeMinutes" | "objectiveMinutes">, objectiveDeadline: number, now = Date.now()) {
  return Math.min(objectiveDeadline, now) + phaseDurationSeconds(paper, "written") * 1000;
}

/** Self-marking can never award negative or more than the printed criterion. */
export function clampRubricMark(value: number, maximum: number) {
  return Number.isFinite(value) ? Math.max(0, Math.min(maximum, value)) : 0;
}
