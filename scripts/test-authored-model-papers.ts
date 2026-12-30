import assert from "node:assert/strict";
import { parseAuthoredPaper, parseMarkingKey } from "../src/lib/mock-papers/schema";
import { clampRubricMark, initialPhase, phaseDurationSeconds, remainingSeconds, scoreAuthoredAttempt, writtenDeadline } from "../src/lib/mock-papers/score";

// Synthetic scoring fixture only: not a real paper, not a published artifact.
const q = (id: string, marks: number) => ({ id, number: id, chapterNo: 1, chapter: "Fixture", prompt: "Synthetic test prompt", marks });
const mcqs = Array.from({ length: 12 }, (_, i) => ({ ...q("mcq-" + i, 1), options: ["A", "B", "C", "D"], correctIndex: 2 }));
const shorts = Array.from({ length: 3 }, (_, g) => ({
  id: "short-" + g, label: "Short group " + g, attempt: 5, marks: 10,
  questions: Array.from({ length: 8 }, (_, i) => q("s-" + g + "-" + i, 2)),
}));
const longs = Array.from({ length: 3 }, (_, i) => ({
  ...q("long-" + i, 9),
  parts: [{ id: "a-" + i, label: "a", prompt: "Fixture a", marks: 4 }, { id: "b-" + i, label: "b", prompt: "Fixture b", marks: 5 }],
}));
const raw = {
  id: "fixture", slug: "fixture-only", title: "Synthetic test fixture", board: "punjab", year: 2027, grade: "9th", subject: "physics",
  publicationStatus: "draft", timeMinutes: 120, totalMarks: 60, instructions: ["Fixture"],
  patternSource: { title: "Test only", url: "https://example.com/", verifiedDate: "2026-12-30" },
  sections: [
    { id: "A", title: "Objective", rule: "All", groups: [{ id: "objective", label: "MCQs", attempt: 12, marks: 12, questions: mcqs }] },
    { id: "B", title: "Short", rule: "Choose five per group", groups: shorts },
    { id: "C", title: "Long", rule: "Choose two whole questions", groups: [{ id: "longs", label: "Long", attempt: 2, marks: 18, questions: longs }] },
  ],
};
const paper = parseAuthoredPaper(raw);
assert.equal(paper.totalMarks, 60);
assert.ok(!JSON.stringify(paper).includes("correctIndex"), "question projection must never expose embedded key");
const key = parseMarkingKey({ paperId: "fixture", answers: [
  ...mcqs.map(v => ({ id: v.id, correctIndex: 2, workedAnswer: "Objective result", rubric: [] })),
  ...shorts.flatMap(g => g.questions.map(v => ({ id: v.id, workedAnswer: "Written result", rubric: [{ label: "Criterion", marks: 2 }] }))),
  ...longs.flatMap(v => v.parts.map(p => ({ id: p.id, workedAnswer: "Part result", rubric: [{ label: "Criterion", marks: p.marks }] }))),
] }, paper);
assert.throws(() => parseMarkingKey({ ...key, answers: key.answers.slice(1) }, paper), /Missing answer IDs/);
assert.throws(() => parseAuthoredPaper({ ...raw, totalMarks: 61 }), /totals/);
const mcqAnswers = Object.fromEntries(mcqs.map(v => [v.id, 2]));
const overattempt = {
  selections: { "short-0": shorts[0].questions.map(v => v.id), "short-1": shorts[1].questions.slice(0, 7).map(v => v.id) },
  mcqAnswers, writtenAnswers: {},
};
assert.throws(() => scoreAuthoredAttempt(paper, key, overattempt), /excessive selections/);
const twoShortGroups = {
  selections: { "short-0": shorts[0].questions.slice(0, 5).map(v => v.id), "short-1": shorts[1].questions.slice(0, 5).map(v => v.id), longs: ["long-0", "long-1"] },
  mcqAnswers, writtenAnswers: Object.fromEntries([...shorts.flatMap(g => g.questions.map(v => v.id)), ...longs.flatMap(v => v.parts.map(p => p.id))].map(id => [id, "fixture response"])),
};
const result = scoreAuthoredAttempt(paper, key, twoShortGroups);
assert.equal(result.objectiveAwarded, 12);
assert.equal(result.writtenMax, 48);
assert.equal(result.selectedWrittenMax, 38, "two short groups =20, two whole longs=18");
assert.equal(result.written.filter(v => v.id.startsWith("s-")).reduce((n, v) => n + v.marks, 0), 20);
assert.deepEqual(result.written.filter(v => /^[ab]-/.test(v.id)).map(v => v.marks), [4, 5, 4, 5]);
assert.throws(() => scoreAuthoredAttempt(paper, key, { ...twoShortGroups, selections: { ...twoShortGroups.selections, longs: ["long-0", "long-1", "long-2"] } }), /excessive selections/);
assert.throws(() => scoreAuthoredAttempt(paper, key, { ...twoShortGroups, selections: { ...twoShortGroups.selections, longs: ["a-0", "b-1"] } }), /excessive selections/);
const missing = scoreAuthoredAttempt(paper, key, { selections: {}, mcqAnswers: {}, writtenAnswers: {} });
assert.equal(missing.objectiveAwarded, 0);
assert.equal(missing.selectedWrittenMax, 0);
assert.equal(missing.written.length, 0);
assert.throws(() => scoreAuthoredAttempt(paper, key, { selections: {}, mcqAnswers: { "mcq-0": 99 }, writtenAnswers: {} }), /Invalid objective response/);
assert.equal(remainingSeconds(5000, 0), 5);
assert.equal(remainingSeconds(5000, 4999), 1);
assert.equal(remainingSeconds(5000, 5000), 0);
assert.equal(remainingSeconds(5000, 8000), 0);
assert.equal(initialPhase({ objectiveMinutes: 15 }), "objective");
assert.equal(phaseDurationSeconds({ objectiveMinutes: 15, timeMinutes: 120 }, "objective"), 900);
assert.equal(phaseDurationSeconds({ objectiveMinutes: 15, timeMinutes: 120 }, "written"), 6300);
assert.equal(phaseDurationSeconds({ objectiveMinutes: 20, timeMinutes: 150 }, "objective"), 1200);
assert.equal(phaseDurationSeconds({ objectiveMinutes: 20, timeMinutes: 150 }, "written"), 7800);
// Early completion starts the full written allowance now; delayed browser wake does not grant extra time.
assert.equal(writtenDeadline({ objectiveMinutes: 15, timeMinutes: 120 }, 1_000_000, 500_000), 6_800_000);
assert.equal(writtenDeadline({ objectiveMinutes: 15, timeMinutes: 120 }, 1_000_000, 1_250_000), 7_300_000);
assert.equal(remainingSeconds(writtenDeadline({ objectiveMinutes: 20, timeMinutes: 150 }, 1_200_000, 9_000_001), 9_000_001), 0);
assert.equal(clampRubricMark(-1, 2), 0);
assert.equal(clampRubricMark(10, 2), 2);
assert.equal(clampRubricMark(1.5, 2), 1.5);
assert.equal(clampRubricMark(NaN, 2), 0);
console.log("Authored mock schema, no-key projection, grouped scoring, 4+5 long parts, under/overattempt, objective split/deadline, and rubric cap tests passed.");
