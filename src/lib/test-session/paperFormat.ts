import {
  PAIRING_SCHEMES,
  type PairingScheme,
} from "@/lib/content/examPrepData";
import type { AcademySubjectSlug, BoardId, GradeId } from "./types";
import { classLevelFromGrade, examPrepSubjectId, gradeLabel, subjectLabel } from "./subjects";

export type PaperBlueprint = {
  pairing: PairingScheme | null;
  totalMarks: number;
  timeMinutes: number;
  timeAllowed: string;
  mcqCount: number;
  mcqMarksEach: number;
  sectionAMarks: number;
  shortGiven: number;
  shortAttempt: number;
  shortMarksEach: number;
  sectionBMarks: number;
  longGiven: number;
  longAttempt: number;
  longMarksEach: number;
  sectionCMarks: number;
  shortRule: string;
  longRule: string;
};

function parseTimeMinutes(timeAllowed: string, grade: GradeId): number {
  const hours = timeAllowed.match(/(\d+)\s*Hour/i);
  const mins = timeAllowed.match(/(\d+)\s*Minute/i);
  const total =
    (hours ? Number(hours[1]) * 60 : 0) + (mins ? Number(mins[1]) : 0);
  if (total > 0) return total;
  return grade === "11th" || grade === "12th" ? 180 : 120;
}

function parseAttemptRule(rule: string): { attempt: number; given: number } | null {
  const match = rule.match(/attempt any\s+(\d+)\s+questions out of\s+(\d+)/i);
  if (!match) return null;
  return { attempt: Number(match[1]), given: Number(match[2]) };
}

export function findPairingScheme(
  grade: GradeId,
  subject: AcademySubjectSlug,
): PairingScheme | null {
  const subjectId = examPrepSubjectId(subject);
  if (!subjectId) return null;
  const classLevel = classLevelFromGrade(grade);
  return (
    PAIRING_SCHEMES.find(
      (scheme) => scheme.classLevel === classLevel && scheme.subject === subjectId,
    ) ?? null
  );
}

export function getPaperBlueprint(
  grade: GradeId,
  subject: AcademySubjectSlug,
): PaperBlueprint {
  const pairing = findPairingScheme(grade, subject);
  const isHssc = grade === "11th" || grade === "12th";

  if (!pairing) {
    const totalMarks = isHssc ? 85 : subject === "computer" ? 50 : 60;
    const mcqCount = isHssc ? 17 : 12;
    const shortGiven = isHssc ? 15 : 12;
    const shortAttempt = isHssc ? 10 : 8;
    const longGiven = isHssc ? 5 : 3;
    const longAttempt = isHssc ? 3 : 3;
    const sectionAMarks = mcqCount;
    const shortMarksEach = 2;
    const sectionBMarks = shortAttempt * shortMarksEach;
    const sectionCMarks = Math.max(totalMarks - sectionAMarks - sectionBMarks, longAttempt * 8);
    const longMarksEach = Math.round(sectionCMarks / longAttempt);
    return {
      pairing: null,
      totalMarks: sectionAMarks + sectionBMarks + longAttempt * longMarksEach,
      timeMinutes: isHssc ? 180 : 120,
      timeAllowed: isHssc ? "3 Hours" : "2 Hours",
      mcqCount,
      mcqMarksEach: 1,
      sectionAMarks,
      shortGiven,
      shortAttempt,
      shortMarksEach,
      sectionBMarks,
      longGiven,
      longAttempt,
      longMarksEach,
      sectionCMarks: longAttempt * longMarksEach,
      shortRule: `Attempt any ${shortAttempt} questions out of ${shortGiven}.`,
      longRule: `Attempt any ${longAttempt} questions out of ${longGiven}. Each question has parts (a) and (b).`,
    };
  }

  const mcqCount = pairing.mcqDistribution.reduce((sum, row) => sum + row.mcqs, 0) || 12;
  const shortParsed = pairing.shortQuestionsGroups
    .map((group) => parseAttemptRule(group.rule))
    .filter((row): row is { attempt: number; given: number } => Boolean(row));
  const shortAttempt =
    shortParsed.reduce((sum, row) => sum + row.attempt, 0) || (isHssc ? 10 : 8);
  const shortGiven =
    shortParsed.reduce((sum, row) => sum + row.given, 0) || shortAttempt + 4;
  const shortMarksEach = 2;
  const sectionBMarks = shortAttempt * shortMarksEach;
  const longGiven = Math.max(pairing.longQuestionsPairing.length, 3);
  const longAttempt = Math.min(3, longGiven);
  const remaining = Math.max(pairing.totalMarks - mcqCount - sectionBMarks, longAttempt * 8);
  const longMarksEach = Math.max(8, Math.round(remaining / longAttempt));
  const sectionCMarks = longAttempt * longMarksEach;
  const totalMarks = mcqCount + sectionBMarks + sectionCMarks;

  return {
    pairing,
    totalMarks,
    timeMinutes: parseTimeMinutes(pairing.timeAllowed, grade),
    timeAllowed: pairing.timeAllowed,
    mcqCount,
    mcqMarksEach: 1,
    sectionAMarks: mcqCount,
    shortGiven,
    shortAttempt,
    shortMarksEach,
    sectionBMarks,
    longGiven,
    longAttempt,
    longMarksEach,
    sectionCMarks,
    shortRule:
      pairing.shortQuestionsGroups.map((group) => group.rule).join(" · ") ||
      `Attempt any ${shortAttempt} questions out of ${shortGiven}.`,
    longRule: `Attempt any ${longAttempt} questions out of ${longGiven}. Each question is structured with parts (a) and (b) following the ${gradeLabel(grade)} ${subjectLabel(subject)} pairing scheme.`,
  };
}

export function boardDisplayName(board: BoardId): string {
  return board === "fbise"
    ? "Federal Board of Intermediate & Secondary Education, Islamabad"
    : "Board of Intermediate & Secondary Education (Punjab)";
}

export function paperInstructions(board: BoardId, blueprint: PaperBlueprint): string[] {
  const common = [
    "Write your roll number on every page.",
    "Section A is compulsory. Fill one bubble / choose one option for each MCQ.",
    blueprint.shortRule,
    blueprint.longRule,
    "Use of calculator is not allowed unless the board notification permits it.",
  ];
  if (board === "fbise") {
    return [
      "This paper follows the FBISE SLO pattern: knowledge, understanding, and application.",
      ...common,
    ];
  }
  return [
    "This paper follows the Punjab BISE pairing scheme: textbook theory, short questions, and numericals.",
    ...common,
  ];
}
