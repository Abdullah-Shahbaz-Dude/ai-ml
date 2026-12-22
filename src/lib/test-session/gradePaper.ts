import "server-only";

import { listAcademyChapters } from "./catalog";
import { gradeWrittenAnswersWithGemini } from "./geminiPaper";
import type {
  GradeReport,
  McqAnswerMap,
  MockPaper,
  WeakTopic,
  WrittenAnswerMap,
} from "./types";

function heuristicAward(answer: string, model: string, max: number): { awarded: number; comment: string } {
  const text = answer.trim();
  if (!text) return { awarded: 0, comment: "No answer written." };
  const words = text.split(/\s+/).filter(Boolean);
  const modelTokens = new Set(
    model
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 3),
  );
  const hits = words.filter((word) => modelTokens.has(word.toLowerCase())).length;
  let ratio = 0.25;
  if (words.length >= 8) ratio += 0.2;
  if (words.length >= 20) ratio += 0.15;
  if (hits >= 2) ratio += 0.2;
  if (/\d/.test(text) && /formula|unit|therefore|=/.test(text.toLowerCase() + model.toLowerCase())) {
    ratio += 0.1;
  }
  const awarded = Math.max(0, Math.min(max, Math.round(max * Math.min(ratio, 0.9) * 2) / 2));
  return {
    awarded,
    comment:
      awarded >= max * 0.75
        ? "Covers the main board points; tighten wording and units."
        : "Partial credit. Add the textbook definition, formula, and a concluding line.",
  };
}

function bestScores(scores: number[], attempt: number): number[] {
  return [...scores].sort((a, b) => b - a).slice(0, attempt);
}

export async function gradeMockPaper(params: {
  paper: MockPaper;
  mcqAnswers: McqAnswerMap;
  shortAnswers: WrittenAnswerMap;
  longAnswers: WrittenAnswerMap;
}): Promise<GradeReport> {
  const { paper } = params;
  const mcqResults = paper.sectionA.questions.map((question) => {
    const selected = params.mcqAnswers[question.id];
    const chosen = typeof selected === "number" ? selected : null;
    return {
      id: question.id,
      correct: chosen === question.correctIndex,
      selected: chosen,
      correctIndex: question.correctIndex,
    };
  });
  const mcqMarksEach = paper.sectionA.questions[0]?.marks ?? 1;
  const mcqAwarded = mcqResults.filter((row) => row.correct).length * mcqMarksEach;
  const mcqAttempted = mcqResults.filter((row) => row.selected !== null).length;

  const shortItems = paper.sectionB.questions.map((question) => ({
    id: question.id,
    prompt: question.prompt,
    modelAnswer: question.modelAnswer,
    answer: params.shortAnswers[question.id] ?? "",
    marks: question.marks,
    chapter: question.chapter,
    chapterNo: question.chapterNo,
  }));
  const longItems = paper.sectionC.questions.flatMap((question) => [
    {
      id: `${question.id}-a`,
      prompt: question.partA.prompt,
      modelAnswer: question.partA.modelAnswer,
      answer: params.longAnswers[`${question.id}-a`] ?? "",
      marks: question.partA.marks,
      chapter: question.chapter,
      chapterNo: question.chapterNo,
    },
    {
      id: `${question.id}-b`,
      prompt: question.partB.prompt,
      modelAnswer: question.partB.modelAnswer,
      answer: params.longAnswers[`${question.id}-b`] ?? "",
      marks: question.partB.marks,
      chapter: question.chapter,
      chapterNo: question.chapterNo,
    },
  ]);

  const gemini = await gradeWrittenAnswersWithGemini({
    paper,
    shorts: shortItems,
    longs: longItems,
  });

  const writtenFeedback = [...shortItems, ...longItems].map((item) => {
    const fromModel = gemini?.find((row) => row.id === item.id);
    if (fromModel) return fromModel;
    const fallback = heuristicAward(item.answer, item.modelAnswer, item.marks);
    return { id: item.id, awarded: fallback.awarded, max: item.marks, comment: fallback.comment };
  });

  const shortScores = paper.sectionB.questions.map((question) => {
    const row = writtenFeedback.find((item) => item.id === question.id);
    return row?.awarded ?? 0;
  });
  const shortAwarded = bestScores(shortScores, paper.sectionB.attempt).reduce((sum, n) => sum + n, 0);
  const shortAttempted = paper.sectionB.questions.filter(
    (question) => (params.shortAnswers[question.id] ?? "").trim().length > 0,
  ).length;

  const longQuestionScores = paper.sectionC.questions.map((question) => {
    const a = writtenFeedback.find((item) => item.id === `${question.id}-a`)?.awarded ?? 0;
    const b = writtenFeedback.find((item) => item.id === `${question.id}-b`)?.awarded ?? 0;
    return a + b;
  });
  const longAwarded = bestScores(longQuestionScores, paper.sectionC.attempt).reduce(
    (sum, n) => sum + n,
    0,
  );
  const longAttempted = paper.sectionC.questions.filter((question) => {
    const a = (params.longAnswers[`${question.id}-a`] ?? "").trim();
    const b = (params.longAnswers[`${question.id}-b`] ?? "").trim();
    return a.length > 0 || b.length > 0;
  }).length;

  const awarded = mcqAwarded + shortAwarded + longAwarded;
  const totalMarks = paper.totalMarks;
  const percentage = totalMarks > 0 ? Math.round((awarded / totalMarks) * 100) : 0;

  const lostByChapter = new Map<number, { chapter: string; lost: number }>();
  const addLost = (chapterNo: number, chapter: string, lost: number) => {
    if (lost <= 0) return;
    const current = lostByChapter.get(chapterNo) ?? { chapter, lost: 0 };
    current.lost += lost;
    lostByChapter.set(chapterNo, current);
  };

  paper.sectionA.questions.forEach((question, index) => {
    if (!mcqResults[index]?.correct) addLost(question.chapterNo, question.chapter, question.marks);
  });
  paper.sectionB.questions.forEach((question) => {
    const awardedMarks = writtenFeedback.find((item) => item.id === question.id)?.awarded ?? 0;
    addLost(question.chapterNo, question.chapter, question.marks - awardedMarks);
  });
  paper.sectionC.questions.forEach((question) => {
    const a = writtenFeedback.find((item) => item.id === `${question.id}-a`)?.awarded ?? 0;
    const b = writtenFeedback.find((item) => item.id === `${question.id}-b`)?.awarded ?? 0;
    addLost(question.chapterNo, question.chapter, question.marks - (a + b));
  });

  const academy = listAcademyChapters(paper.grade, paper.subject);
  const weakTopics: WeakTopic[] = Array.from(lostByChapter.entries())
    .sort((a, b) => b[1].lost - a[1].lost)
    .slice(0, 3)
    .map(([chapterNo, row]) => {
      const match = academy.find((chapter) => chapter.chapterNo === chapterNo);
      return {
        chapter: match?.title ?? row.chapter,
        chapterNo,
        marksLost: Math.round(row.lost * 2) / 2,
        advice: `Revise definitions, short questions, and one numerical from ${match?.title ?? row.chapter} before the next mock.`,
        academyHref: match?.lessonHref ?? match?.academyHref ?? null,
        tutorHref: `/ai-tutor?q=${encodeURIComponent(`Help me revise ${match?.title ?? row.chapter} for ${paper.subjectLabel} board exam`)}`,
      };
    });

  return {
    awarded: Math.round(awarded * 2) / 2,
    totalMarks,
    percentage,
    projectedLabel: `${Math.round(awarded * 2) / 2} / ${totalMarks} (${percentage}%)`,
    sections: {
      A: {
        awarded: mcqAwarded,
        max: paper.sectionA.marks,
        attempted: mcqAttempted,
        detail: `${mcqResults.filter((row) => row.correct).length} of ${paper.sectionA.questions.length} MCQs correct`,
      },
      B: {
        awarded: shortAwarded,
        max: paper.sectionB.marks,
        attempted: shortAttempted,
        detail: `Best ${paper.sectionB.attempt} short answers counted, matching the board choice rule`,
      },
      C: {
        awarded: longAwarded,
        max: paper.sectionC.marks,
        attempted: longAttempted,
        detail: `Best ${paper.sectionC.attempt} long questions counted, including parts (a) and (b)`,
      },
    },
    mcqResults,
    writtenFeedback,
    weakTopics,
    grader: gemini && gemini.length > 0 ? "gemini" : "rubric-fallback",
  };
}
