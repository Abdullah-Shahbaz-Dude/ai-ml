import "server-only";

import { COMPREHENSIVE_MCQ_BANK } from "@/lib/content/examMcqBank";
import { listAcademyChapters } from "./catalog";
import { getPaperBlueprint, boardDisplayName, paperInstructions } from "./paperFormat";
import {
  classLevelFromGrade,
  examPrepSubjectId,
  gradeLabel,
  subjectLabel,
} from "./subjects";
import type {
  AcademySubjectSlug,
  BoardId,
  GradeId,
  MockPaper,
  PaperLongQuestion,
  PaperMcq,
  PaperShortQuestion,
} from "./types";

function pickCycled<T>(items: T[], count: number, offset = 0): T[] {
  if (items.length === 0) return [];
  const out: T[] = [];
  for (let i = 0; i < count; i += 1) {
    out.push(items[(i + offset) % items.length]);
  }
  return out;
}

function stripAnswerHint(statement: string): { prompt: string; hint: string } {
  const paren = statement.match(/^(.*?)(?:\s*[\(\[]([^)\]]+)[\)\]])\s*$/);
  if (paren && paren[2] && /\d/.test(paren[2])) {
    return { prompt: paren[1].trim(), hint: paren[2].trim() };
  }
  return { prompt: statement.trim(), hint: "" };
}

export function buildSyllabusPaper(params: {
  board: BoardId;
  grade: GradeId;
  subject: AcademySubjectSlug;
}): MockPaper {
  const blueprint = getPaperBlueprint(params.grade, params.subject);
  const chapters = listAcademyChapters(params.grade, params.subject);
  const classLevel = classLevelFromGrade(params.grade);
  const subjectId = examPrepSubjectId(params.subject);
  const label = subjectLabel(params.subject);

  const bankMcqs = subjectId
    ? COMPREHENSIVE_MCQ_BANK.filter(
        (mcq) => mcq.classLevel === classLevel && mcq.subject === subjectId,
      )
    : [];

  const academyMcqs = chapters.flatMap((chapter) =>
    chapter.mcqs
      .filter((q) => q.statement && (q.parts?.length ?? 0) >= 2)
      .map((q) => ({
        chapter,
        prompt: q.statement as string,
        options: (q.parts ?? []).map((part) => part.text ?? "").filter(Boolean).slice(0, 4),
      })),
  );

  const mcqQuestions: PaperMcq[] = [];
  for (let i = 0; i < blueprint.mcqCount; i += 1) {
    const chapter = chapters[i % Math.max(chapters.length, 1)];
    const bank = bankMcqs[i % Math.max(bankMcqs.length, 1)];
    if (bankMcqs.length > 0 && bank) {
      mcqQuestions.push({
        id: `A-${i + 1}`,
        number: i + 1,
        chapter: chapter?.title ?? bank.chapter,
        chapterNo: chapter?.chapterNo ?? bank.chapterNo,
        prompt: bank.question,
        options: bank.options,
        correctIndex: bank.correctAnswer,
        marks: blueprint.mcqMarksEach,
        explanation: bank.explanation,
      });
      continue;
    }
    const academy = academyMcqs[i % Math.max(academyMcqs.length, 1)];
    if (academy) {
      mcqQuestions.push({
        id: `A-${i + 1}`,
        number: i + 1,
        chapter: academy.chapter.title,
        chapterNo: academy.chapter.chapterNo,
        prompt: academy.prompt,
        options: academy.options.length >= 2 ? academy.options : ["A", "B", "C", "D"],
        correctIndex: 0,
        marks: blueprint.mcqMarksEach,
        explanation: "Refer to the academy lesson and textbook solution for this item.",
      });
      continue;
    }
    if (chapter) {
      mcqQuestions.push({
        id: `A-${i + 1}`,
        number: i + 1,
        chapter: chapter.title,
        chapterNo: chapter.chapterNo,
        prompt: `Which statement is most accurate for ${chapter.title}?`,
        options: [
          `It is a core board topic in ${label}.`,
          "It is outside the FBISE / Punjab syllabus.",
          "It is examined only in practical notebooks.",
          "It carries no marks in Section A.",
        ],
        correctIndex: 0,
        marks: blueprint.mcqMarksEach,
      });
    }
  }

  const shortPool = chapters.flatMap((chapter) =>
    chapter.shorts
      .filter((q) => q.statement)
      .map((q) => ({ chapter, statement: q.statement as string })),
  );
  const shortSource =
    shortPool.length > 0
      ? shortPool
      : chapters.map((chapter) => ({
          chapter,
          statement: `Define a key term from ${chapter.title} and give one board-style example.`,
        }));
  const shortQuestions: PaperShortQuestion[] = pickCycled(
    shortSource,
    blueprint.shortGiven,
  ).map((item, index) => ({
    id: `B-${index + 1}`,
    number: index + 1,
    chapter: item.chapter.title,
    chapterNo: item.chapter.chapterNo,
    prompt: item.statement,
    marks: blueprint.shortMarksEach,
    modelAnswer: `Award full marks for a precise textbook definition or reason from ${item.chapter.title}, with the key term underlined.`,
  }));

  const longPool = chapters.flatMap((chapter) => {
    const theory = [...chapter.longs, ...chapter.shorts].filter((q) => q.statement);
    const numericals = chapter.numericals.filter((q) => q.statement);
    return theory.map((theoryQ, idx) => ({
      chapter,
      theory: theoryQ.statement as string,
      numerical: numericals[idx % Math.max(numericals.length, 1)]?.statement,
    }));
  });

  const longQuestions: PaperLongQuestion[] = pickCycled(
    longPool.length > 0
      ? longPool
      : chapters.map((chapter) => ({
          chapter,
          theory: `Explain a core concept from ${chapter.title} with a labelled diagram or derivation.`,
          numerical: undefined,
        })),
    blueprint.longGiven,
  ).map((item, index) => {
    const partAMarks = Math.ceil(blueprint.longMarksEach / 2);
    const partBMarks = blueprint.longMarksEach - partAMarks;
    const numerical = item.numerical
      ? stripAnswerHint(item.numerical)
      : {
          prompt: `Solve a board-style numerical based on ${item.chapter.title}. Show formula, substitution, and units.`,
          hint: "",
        };
    return {
      id: `C-${index + 1}`,
      number: index + 1,
      chapter: item.chapter.title,
      chapterNo: item.chapter.chapterNo,
      marks: blueprint.longMarksEach,
      partA: {
        prompt: item.theory,
        marks: partAMarks,
        modelAnswer: `Use the textbook explanation for ${item.chapter.title}. Include the definition, key steps, and a concluding statement.`,
      },
      partB: {
        prompt: numerical.prompt,
        marks: partBMarks,
        modelAnswer: numerical.hint
          ? `Expected result: ${numerical.hint}. Award step marks for formula, substitution, and units.`
          : `Award step marks for the governing formula, substitution, and SI units.`,
      },
    };
  });

  return {
    id: `paper-${params.board}-${params.grade}-${params.subject}-${Date.now()}`,
    source: "syllabus-bank",
    board: params.board,
    grade: params.grade,
    subject: params.subject,
    title: `${label} Mock Paper — ${gradeLabel(params.grade)}`,
    boardName: boardDisplayName(params.board),
    subjectLabel: label,
    gradeLabel: gradeLabel(params.grade),
    timeMinutes: blueprint.timeMinutes,
    totalMarks: blueprint.totalMarks,
    instructions: paperInstructions(params.board, blueprint),
    sectionA: {
      title: "Section A — Objective (MCQs)",
      rule: "All questions are compulsory. Choose the correct option.",
      marks: blueprint.sectionAMarks,
      questions: mcqQuestions,
    },
    sectionB: {
      title: "Section B — Short Questions",
      rule: blueprint.shortRule,
      attempt: blueprint.shortAttempt,
      given: blueprint.shortGiven,
      marksEach: blueprint.shortMarksEach,
      marks: blueprint.sectionBMarks,
      questions: shortQuestions,
    },
    sectionC: {
      title: "Section C — Long Questions & Numericals",
      rule: blueprint.longRule,
      attempt: blueprint.longAttempt,
      given: blueprint.longGiven,
      marks: blueprint.sectionCMarks,
      questions: longQuestions,
    },
  };
}
