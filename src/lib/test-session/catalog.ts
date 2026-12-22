import "server-only";

import {
  academyAbs,
  academyExists,
  academyReadUtf8Sync,
  academyReaddirSync,
} from "@/lib/content/academyPaths";
import { COMPREHENSIVE_MCQ_BANK } from "@/lib/content/examMcqBank";
import { GUESS_PAPERS } from "@/lib/content/examPrepData";
import { getAcademySubjectModules } from "@/lib/content/academy";
import {
  classLevelFromGrade,
  examPrepSubjectId,
  gradeLabel,
  subjectLabel,
} from "./subjects";
import { findPairingScheme, getPaperBlueprint } from "./paperFormat";
import {
  FREE_CHAPTER_COUNT,
  type AcademySubjectSlug,
  type BoardId,
  type FrequencyBadge,
  type GradeId,
  type HighYieldQuestion,
  type RadarCatalog,
  type RadarChapter,
} from "./types";

type AcademyQuestion = {
  number?: number;
  statement?: string;
  parts?: Array<{ label?: string; text?: string }>;
};

function parseChapterTitle(raw: string, fallback: string): string {
  const match = raw.match(/^---[\s\S]*?---/);
  if (!match) return fallback;
  const titleLine = match[0]
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.startsWith("title:"));
  if (!titleLine) return fallback;
  return titleLine.replace(/^title:\s*/, "").replace(/^"|"$/g, "").trim() || fallback;
}

function parseNumericPrefix(input: string): number | null {
  const match = input.match(/^\s*(\d+)/);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isFinite(num) ? num : null;
}

function loadQuestionFile(
  grade: GradeId,
  subject: AcademySubjectSlug,
  folder: string,
  fileName: string,
): AcademyQuestion[] {
  if (!academyExists(grade, subject, folder, fileName)) return [];
  try {
    const parsed = JSON.parse(
      academyReadUtf8Sync(grade, subject, folder, fileName),
    ) as {
      questions?: AcademyQuestion[];
    };
    return Array.isArray(parsed.questions) ? parsed.questions : [];
  } catch {
    return [];
  }
}

function boardMatches(source: string, board: BoardId): boolean {
  const text = source.toLowerCase();
  if (board === "fbise") {
    return text.includes("fbise") || text.includes("federal") || text.includes("all board");
  }
  return (
    text.includes("bise") ||
    text.includes("punjab") ||
    text.includes("lahore") ||
    text.includes("rawalpindi") ||
    text.includes("faisalabad") ||
    text.includes("multan") ||
    text.includes("gujranwala") ||
    text.includes("all punjab") ||
    text.includes("all board")
  );
}

function badgeForScore(score: number): FrequencyBadge {
  if (score >= 78) return "High Probability";
  if (score >= 58) return "Frequently Repeated";
  if (score >= 40) return "Core Exam Topic";
  return "Supporting Topic";
}

function chapterTokens(title: string, chapterNo: number): string[] {
  return [
    `unit ${chapterNo}`,
    `ch ${chapterNo}`,
    `chapter ${chapterNo}`,
    title.toLowerCase(),
  ];
}

function textMentionsChapter(text: string, title: string, chapterNo: number): boolean {
  const hay = text.toLowerCase();
  return chapterTokens(title, chapterNo).some((token) => hay.includes(token));
}

export function listAcademyChapters(grade: GradeId, subject: AcademySubjectSlug) {
  const modules = getAcademySubjectModules(grade, subject);
  if (!academyExists(grade, subject)) return [];

  const folders = academyReaddirSync(grade, subject)
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name);

  return modules
    .map((mod) => {
      const chapterNo = Number(mod.numberLabel);
      if (!Number.isFinite(chapterNo) || chapterNo <= 0) return null;
      const folder =
        folders.find((name) => parseNumericPrefix(name) === chapterNo) ?? null;
      if (!folder) return null;
      if (/answer/i.test(folder) || /exam-resources/i.test(folder)) return null;

      const unitDir = academyAbs(grade, subject, folder);
      const fallbackTitle = mod.title;
      const title = academyExists(grade, subject, folder, "chapter.mdx")
        ? parseChapterTitle(
            academyReadUtf8Sync(grade, subject, folder, "chapter.mdx"),
            fallbackTitle,
          )
        : fallbackTitle;
      const slug = folder.replace(/^\d+[-_.\s]+/, "");
      const firstLesson = mod.lessons[0];

      return {
        chapterNo,
        folder,
        slug,
        title,
        academyHref: `/academy/${grade}/${subject}/${slug}`,
        lessonHref: firstLesson?.href ?? `/academy/${grade}/${subject}`,
        unitDir,
        shorts: loadQuestionFile(
          grade,
          subject,
          folder,
          "questions-short-answer.questions.json",
        ),
        mcqs: loadQuestionFile(
          grade,
          subject,
          folder,
          "questions-multiple-choice.questions.json",
        ),
        numericals: loadQuestionFile(
          grade,
          subject,
          folder,
          "questions-numerical-problems.questions.json",
        ),
        longs: [
          ...loadQuestionFile(
            grade,
            subject,
            folder,
            "questions-comprehensive.questions.json",
          ),
          ...loadQuestionFile(
            grade,
            subject,
            folder,
            "questions-constructed-response.questions.json",
          ),
        ],
      };
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row));
}

function highYieldForChapter(params: {
  board: BoardId;
  grade: GradeId;
  subject: AcademySubjectSlug;
  chapterNo: number;
  title: string;
  shorts: AcademyQuestion[];
  mcqs: AcademyQuestion[];
  numericals: AcademyQuestion[];
  longs: AcademyQuestion[];
}): HighYieldQuestion[] {
  const classLevel = classLevelFromGrade(params.grade);
  const subjectId = examPrepSubjectId(params.subject);
  const items: HighYieldQuestion[] = [];

  if (subjectId) {
    const bank = COMPREHENSIVE_MCQ_BANK.filter(
      (mcq) =>
        mcq.classLevel === classLevel &&
        mcq.subject === subjectId &&
        (mcq.chapterNo === params.chapterNo ||
          textMentionsChapter(mcq.chapter, params.title, params.chapterNo)) &&
        boardMatches(mcq.boardSource, params.board),
    );
    for (const mcq of bank.slice(0, 3)) {
      items.push({
        id: mcq.id,
        type: "mcq",
        prompt: mcq.question,
        options: mcq.options,
        source: mcq.boardSource,
      });
    }

    const guesses = GUESS_PAPERS.filter(
      (guess) =>
        guess.classLevel === classLevel &&
        guess.subject === subjectId &&
        guess.targetBoards.includes(params.board) &&
        textMentionsChapter(guess.chapter, params.title, params.chapterNo),
    );
    for (const guess of guesses.slice(0, 2)) {
      items.push({
        id: guess.id,
        type: guess.type === "Numerical" ? "numerical" : guess.type === "Conceptual Short" ? "short" : "long",
        prompt: guess.question,
        source: `${guess.frequentBoards} · ${guess.priority}`,
      });
    }
  }

  for (const mcq of params.mcqs.slice(0, 2)) {
    if (!mcq.statement) continue;
    items.push({
      id: `acad-mcq-${params.chapterNo}-${mcq.number ?? items.length}`,
      type: "mcq",
      prompt: mcq.statement,
      options: (mcq.parts ?? []).map((part) => part.text ?? "").filter(Boolean),
      source: "Academy textbook MCQ",
    });
  }

  for (const short of params.shorts.slice(0, 3)) {
    if (!short.statement) continue;
    items.push({
      id: `acad-short-${params.chapterNo}-${short.number ?? items.length}`,
      type: "short",
      prompt: short.statement,
      source: "Academy short-answer exercise",
    });
  }

  for (const numerical of params.numericals.slice(0, 1)) {
    if (!numerical.statement) continue;
    items.push({
      id: `acad-num-${params.chapterNo}-${numerical.number ?? items.length}`,
      type: "numerical",
      prompt: numerical.statement,
      source: "Academy numerical exercise",
    });
  }

  for (const long of params.longs.slice(0, 1)) {
    if (!long.statement) continue;
    items.push({
      id: `acad-long-${params.chapterNo}-${long.number ?? items.length}`,
      type: "long",
      prompt: long.statement,
      source: "Academy comprehensive question",
    });
  }

  if (items.length === 0) {
    items.push(
      {
        id: `fallback-short-${params.chapterNo}`,
        type: "short",
        prompt: `Define the central idea of ${params.title} and give one board-style example.`,
        source: "Academy chapter outcomes",
      },
      {
        id: `fallback-long-${params.chapterNo}`,
        type: "long",
        prompt: `Explain a frequently examined concept from ${params.title} with a labelled diagram or structured points.`,
        source: "Academy chapter outcomes",
      },
    );
  }

  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.prompt.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 8);
}

function scoreChapter(params: {
  board: BoardId;
  grade: GradeId;
  subject: AcademySubjectSlug;
  chapterNo: number;
  title: string;
  questionCount: number;
}): { score: number; pairingHint: string } {
  const pairing = findPairingScheme(params.grade, params.subject);
  const classLevel = classLevelFromGrade(params.grade);
  const subjectId = examPrepSubjectId(params.subject);

  let score = 28;
  let pairingHint = "Appears across recent board papers as a supporting chapter.";

  if (pairing) {
    const mcqRow = pairing.mcqDistribution.find((row) =>
      textMentionsChapter(row.chapter, params.title, params.chapterNo),
    );
    if (mcqRow) {
      score += mcqRow.mcqs * 10;
      pairingHint = `${mcqRow.mcqs} MCQ${mcqRow.mcqs === 1 ? "" : "s"} reserved in the official pairing scheme.`;
    }
    const shortHits = pairing.shortQuestionsGroups.flatMap((group) =>
      group.chapters.filter((chapter) =>
        textMentionsChapter(chapter.ch, params.title, params.chapterNo),
      ),
    );
    if (shortHits.length > 0) {
      score += shortHits.reduce((sum, hit) => sum + hit.count, 0) * 3;
      pairingHint = `${pairingHint} Short questions are drawn from this unit in Section B.`;
    }
    const longHit = pairing.longQuestionsPairing.some(
      (row) =>
        textMentionsChapter(row.partA, params.title, params.chapterNo) ||
        textMentionsChapter(row.partB, params.title, params.chapterNo),
    );
    if (longHit) {
      score += 14;
      pairingHint = `${pairingHint} Long-question pairing includes this chapter.`;
    }
  }

  if (subjectId) {
    const bankHits = COMPREHENSIVE_MCQ_BANK.filter(
      (mcq) =>
        mcq.classLevel === classLevel &&
        mcq.subject === subjectId &&
        (mcq.chapterNo === params.chapterNo ||
          textMentionsChapter(mcq.chapter, params.title, params.chapterNo)) &&
        boardMatches(mcq.boardSource, params.board),
    ).length;
    score += Math.min(bankHits * 5, 20);

    const guessHits = GUESS_PAPERS.filter(
      (guess) =>
        guess.classLevel === classLevel &&
        guess.subject === subjectId &&
        guess.targetBoards.includes(params.board) &&
        textMentionsChapter(guess.chapter, params.title, params.chapterNo),
    ).length;
    score += Math.min(guessHits * 8, 16);
  }

  score += Math.min(params.questionCount, 12);
  if (params.chapterNo <= 3) score += 6;

  return {
    score: Math.max(12, Math.min(99, Math.round(score))),
    pairingHint,
  };
}

export function buildRadarCatalog(params: {
  board: BoardId;
  grade: GradeId;
  subject: AcademySubjectSlug;
  isPro: boolean;
}): RadarCatalog {
  const blueprint = getPaperBlueprint(params.grade, params.subject);
  const chapters = listAcademyChapters(params.grade, params.subject);

  const radar: RadarChapter[] = chapters.map((chapter, index) => {
    const questionCount =
      chapter.shorts.length +
      chapter.mcqs.length +
      chapter.numericals.length +
      chapter.longs.length;
    const { score, pairingHint } = scoreChapter({
      board: params.board,
      grade: params.grade,
      subject: params.subject,
      chapterNo: chapter.chapterNo,
      title: chapter.title,
      questionCount,
    });
    const unlocked = params.isPro || index < FREE_CHAPTER_COUNT;
    const highYield = highYieldForChapter({
      board: params.board,
      grade: params.grade,
      subject: params.subject,
      chapterNo: chapter.chapterNo,
      title: chapter.title,
      shorts: chapter.shorts,
      mcqs: chapter.mcqs,
      numericals: chapter.numericals,
      longs: chapter.longs,
    });

    return {
      chapterNo: chapter.chapterNo,
      folder: chapter.folder,
      slug: chapter.slug,
      title: chapter.title,
      academyHref: chapter.academyHref,
      lessonHref: chapter.lessonHref,
      badge: badgeForScore(score),
      frequencyScore: score,
      pairingHint,
      unlocked,
      highYieldQuestions: unlocked ? highYield : [],
      lockedQuestionCount: unlocked ? 0 : Math.max(highYield.length, 4),
    };
  });

  return {
    board: params.board,
    grade: params.grade,
    subject: params.subject,
    subjectLabel: subjectLabel(params.subject),
    boardLabel: params.board === "fbise" ? "Federal Board (FBISE)" : "Punjab Board (BISE)",
    gradeLabel: gradeLabel(params.grade),
    pairingTitle: blueprint.pairing?.title ?? null,
    totalMarks: blueprint.totalMarks,
    timeAllowed: blueprint.timeAllowed,
    freeChapterCount: FREE_CHAPTER_COUNT,
    isPro: params.isPro,
    chapters: radar,
  };
}
