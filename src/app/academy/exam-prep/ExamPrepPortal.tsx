"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Award,
  Layers,
  CheckCircle2,
  Clock,
  FileText,
  Target,
  Check,
  Zap,
  Bookmark,
  ChevronRight,
  ChevronLeft,
  Printer,
  ArrowLeft,
  RotateCcw,
  Timer,
  AlertCircle,
  X,
  Play,
  Shuffle,
  BarChart3,
  Info,
} from "lucide-react";
import {
  BOARD_PROFILES,
  PAIRING_SCHEMES,
  GUESS_PAPERS,
  EXAM_FORMULA_VAULT,
  BoardRegion,
  ClassLevel,
  SubjectId,
} from "@/lib/content/examPrepData";
import { COMPREHENSIVE_MCQ_BANK, BoardMcq } from "@/lib/content/examMcqBank";
import { parseMathMarkdown } from "@/lib/katexHelper";
import {
  inferErrorType,
  logMistake,
  mapExamPrepBoard,
  mapExamPrepClass,
  mapExamPrepSubject,
} from "@/lib/mistakeBank";
import {
  mapExamClassToGrade,
  readStudentProfile,
  recordQuizAttempt,
  writeStudentProfile,
} from "@/lib/parent-report/progressStore";

type ExamPrepTab = "mcq" | "pairing" | "guess" | "formulas" | "presentation";
type QuizMode = "drill" | "mock";
type QuizScope = "full" | "half1" | "half2" | "chapter";
type QuestionCountLimit = "5" | "10" | "15" | "all";
type CognitiveFilter = "all" | "Knowledge" | "Understanding" | "Application";
type TimerMode = "board" | "speed" | "untimed";

const BOARD_OPTIONS: { id: BoardRegion; name: string; tag: string; badge: string }[] = [
  { id: "fbise", name: "Federal Board", tag: "FBISE Islamabad", badge: "SLO Concept" },
  { id: "punjab", name: "Punjab Boards", tag: "BISE Lahore, RWP, FSD, Multan", badge: "Pairing Scheme" },
  { id: "sindh", name: "Sindh Boards", tag: "BSEK & BIEK Karachi", badge: "STBB Derivations" },
  { id: "kpk", name: "KPK Boards", tag: "BISE Peshawar, Mardan, Swat", badge: "SLO Pattern" },
];

const SUBJECT_OPTIONS: { id: SubjectId; label: string; icon: string }[] = [
  { id: "math", label: "Mathematics", icon: "calculate" },
  { id: "physics", label: "Physics", icon: "science" },
  { id: "chemistry", label: "Chemistry", icon: "experiment" },
  { id: "cs", label: "Computer Science", icon: "terminal" },
];

export function ExamPrepPortal({ hasOriginalMockPapers = false }: { hasOriginalMockPapers?: boolean }) {
  const [selectedBoard, setSelectedBoard] = useState<BoardRegion>("fbise");
  const [selectedClass, setSelectedClass] = useState<ClassLevel>("9");
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>("math");
  const [activeTab, setActiveTab] = useState<ExamPrepTab>("mcq");
  const [showBoardRules, setShowBoardRules] = useState<boolean>(false);

  // Quiz Scope & Filter Controls
  const [quizScope, setQuizScope] = useState<QuizScope>("full");
  const [selectedChapter, setSelectedChapter] = useState<string>("all");
  const [questionCountLimit, setQuestionCountLimit] = useState<QuestionCountLimit>("all");
  const [cognitiveFilter, setCognitiveFilter] = useState<CognitiveFilter>("all");
  const [timerMode, setTimerMode] = useState<TimerMode>("board");
  const [isShuffled, setIsShuffled] = useState<boolean>(false);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);

  // Quiz Engine State
  const [quizMode, setQuizMode] = useState<QuizMode>("drill");

  // Mode A: Practice Drill State
  const [drillAnswers, setDrillAnswers] = useState<Record<string, number>>({});
  const [drillRevealed, setDrillRevealed] = useState<Record<string, boolean>>({});

  // Mode B: Timed Mock Exam State
  const [mockStarted, setMockStarted] = useState<boolean>(false);
  const [mockFinished, setMockFinished] = useState<boolean>(false);
  const [mockTimeRemaining, setMockTimeRemaining] = useState<number>(900);
  const [mockCurrentIndex, setMockCurrentIndex] = useState<number>(0);
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [mockFlagged, setMockFlagged] = useState<Record<string, boolean>>({});

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const recordedMockRef = useRef<string | null>(null);
  const drillRecordTimer = useRef<NodeJS.Timeout | null>(null);
  const [profileHydrated, setProfileHydrated] = useState(false);

  const boardProfile = BOARD_PROFILES[selectedBoard];

  useEffect(() => {
    const profile = readStudentProfile();
    if (profile.board === "fbise" || profile.board === "punjab" || profile.board === "sindh" || profile.board === "kpk") {
      setSelectedBoard(profile.board);
    }
    if (profile.grade === "9th" || profile.grade === "10th" || profile.grade === "11th" || profile.grade === "12th") {
      setSelectedClass(profile.grade.replace("th", "") as ClassLevel);
    }
    setProfileHydrated(true);
  }, []);

  useEffect(() => {
    if (!profileHydrated) return;
    writeStudentProfile({
      board: selectedBoard,
      grade: mapExamClassToGrade(selectedClass),
    });
  }, [profileHydrated, selectedBoard, selectedClass]);

  // Base Subject Questions
  const baseSubjectMcqs = useMemo(() => {
    return COMPREHENSIVE_MCQ_BANK.filter(
      (m) => m.classLevel === selectedClass && m.subject === selectedSubject
    );
  }, [selectedClass, selectedSubject]);

  // Available unique chapters in this subject & class
  const availableChapters = useMemo(() => {
    const map = new Map<string, { chapter: string; chapterNo: number; count: number }>();
    baseSubjectMcqs.forEach((m) => {
      const existing = map.get(m.chapter);
      if (existing) {
        existing.count++;
      } else {
        map.set(m.chapter, { chapter: m.chapter, chapterNo: m.chapterNo, count: 1 });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.chapterNo - b.chapterNo);
  }, [baseSubjectMcqs]);

  // Half-book midpoint
  const midChapterNo = useMemo(() => {
    if (availableChapters.length === 0) return 5;
    const maxCh = Math.max(...availableChapters.map((c) => c.chapterNo));
    return Math.ceil(maxCh / 2);
  }, [availableChapters]);

  // Scoped & Filtered MCQs
  const filteredMcqs = useMemo(() => {
    let result = baseSubjectMcqs.filter((m) => {
      // 1. Scope filter
      if (quizScope === "half1") {
        if (m.chapterNo > midChapterNo) return false;
      } else if (quizScope === "half2") {
        if (m.chapterNo <= midChapterNo) return false;
      } else if (quizScope === "chapter") {
        if (selectedChapter !== "all" && m.chapter !== selectedChapter) return false;
      }

      // 2. Cognitive SLO filter
      if (cognitiveFilter !== "all") {
        if (m.cognitiveLevel !== cognitiveFilter) return false;
      }

      return true;
    });

    // 3. Shuffling
    if (isShuffled) {
      result = [...result].sort(() => Math.sin(result.length) - 0.5);
    }

    // 4. Question Count Limit
    if (questionCountLimit !== "all") {
      const limit = parseInt(questionCountLimit, 10);
      result = result.slice(0, limit);
    }

    return result;
  }, [baseSubjectMcqs, quizScope, selectedChapter, cognitiveFilter, isShuffled, questionCountLimit, midChapterNo]);

  // Filtered Guess Papers
  const filteredGuesses = useMemo(() => {
    return GUESS_PAPERS.filter(
      (g) =>
        g.classLevel === selectedClass &&
        g.subject === selectedSubject &&
        (g.targetBoards.length === 0 || g.targetBoards.includes(selectedBoard))
    );
  }, [selectedClass, selectedSubject, selectedBoard]);

  // Filtered Pairing Schemes
  const activePairingScheme = useMemo(() => {
    return (
      PAIRING_SCHEMES.find(
        (p) => p.classLevel === selectedClass && p.subject === selectedSubject
      ) || null
    );
  }, [selectedClass, selectedSubject]);

  // Filtered Formulas
  const filteredFormulas = useMemo(() => {
    return EXAM_FORMULA_VAULT.filter(
      (f) => f.classLevel === selectedClass && f.subject === selectedSubject
    );
  }, [selectedClass, selectedSubject]);

  // Reset drill or mock when selection changes
  useEffect(() => {
    setDrillAnswers({});
    setDrillRevealed({});
    setMockStarted(false);
    setMockFinished(false);
    setMockAnswers({});
    setMockFlagged({});
    setMockCurrentIndex(0);
    setSelectedChapter("all");
  }, [selectedBoard, selectedClass, selectedSubject]);

  const calculateTimerDuration = (qCount: number) => {
    if (timerMode === "speed") return Math.max(180, qCount * 45);
    if (timerMode === "untimed") return 999999;
    return Math.max(300, qCount * 75);
  };

  // Mock Timer effect
  useEffect(() => {
    if (mockStarted && !mockFinished && timerMode !== "untimed") {
      timerRef.current = setInterval(() => {
        setMockTimeRemaining((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            setMockFinished(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [mockStarted, mockFinished, timerMode]);

  const captureExamPrepMistake = (mcq: BoardMcq, selectedIdx: number) => {
    if (selectedIdx === mcq.correctAnswer) return;
    try {
      logMistake({
        question: mcq.question,
        topic: mcq.chapter,
        subject: mapExamPrepSubject(mcq.subject),
        classLevel: mapExamPrepClass(mcq.classLevel),
        board: mapExamPrepBoard(selectedBoard),
        wrongAnswer: mcq.options[selectedIdx] ?? "",
        correctAnswer: mcq.options[mcq.correctAnswer] ?? "",
        explanation: mcq.explanation,
        errorType: inferErrorType(mcq.question, mcq.explanation),
        source: "exam-prep",
        sourceId: `exam-prep:${mcq.id}`,
      });
    } catch {
      // Never interrupt the quiz if Mistake Bank storage is unavailable.
    }
  };

  // Drill handlers
  const handleSelectDrillOption = (mcqId: string, optIdx: number) => {
    setDrillAnswers((prev) => ({ ...prev, [mcqId]: optIdx }));
    setDrillRevealed((prev) => ({ ...prev, [mcqId]: true }));
    const mcq = COMPREHENSIVE_MCQ_BANK.find((item) => item.id === mcqId);
    if (mcq) captureExamPrepMistake(mcq, optIdx);
  };

  const drillScore = useMemo(() => {
    let correct = 0;
    filteredMcqs.forEach((m) => {
      if (drillAnswers[m.id] === m.correctAnswer) {
        correct++;
      }
    });
    return {
      correct,
      attempted: Object.keys(drillAnswers).filter((id) =>
        filteredMcqs.some((m) => m.id === id)
      ).length,
      total: filteredMcqs.length,
    };
  }, [drillAnswers, filteredMcqs]);

  // Mock handlers
  const handleStartMock = () => {
    setMockAnswers({});
    setMockFlagged({});
    setMockCurrentIndex(0);
    setMockTimeRemaining(calculateTimerDuration(filteredMcqs.length));
    setMockFinished(false);
    setMockStarted(true);
  };

  const handleSelectMockOption = (mcqId: string, optIdx: number) => {
    setMockAnswers((prev) => ({ ...prev, [mcqId]: optIdx }));
  };

  const handleToggleFlag = (mcqId: string) => {
    setMockFlagged((prev) => ({ ...prev, [mcqId]: !prev[mcqId] }));
  };

  const handleFinishMock = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setMockFinished(true);
  };

  useEffect(() => {
    if (!mockFinished) return;
    filteredMcqs.forEach((mcq) => {
      const selected = mockAnswers[mcq.id];
      if (typeof selected === "number") captureExamPrepMistake(mcq, selected);
    });
    // Capture once when a mock paper is submitted or times out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockFinished]);

  const mockScore = useMemo(() => {
    let correct = 0;
    filteredMcqs.forEach((m) => {
      if (mockAnswers[m.id] === m.correctAnswer) {
        correct++;
      }
    });
    const total = filteredMcqs.length;
    const attempted = Object.keys(mockAnswers).filter((id) =>
      filteredMcqs.some((m) => m.id === id)
    ).length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { correct, attempted, total, percentage };
  }, [mockAnswers, filteredMcqs]);

  const chapterMastery = useMemo(() => {
    const map = new Map<string, { total: number; correct: number; chapter: string }>();
    filteredMcqs.forEach((m) => {
      const entry = map.get(m.chapter) || { total: 0, correct: 0, chapter: m.chapter };
      entry.total++;
      if (mockAnswers[m.id] === m.correctAnswer) {
        entry.correct++;
      }
      map.set(m.chapter, entry);
    });
    return Array.from(map.values()).map((e) => ({
      ...e,
      percentage: e.total > 0 ? Math.round((e.correct / e.total) * 100) : 0,
    }));
  }, [filteredMcqs, mockAnswers]);

  const buildAttemptPayload = (
    answers: Record<string, number>,
    kind: "drill" | "mock",
  ) => {
    let correct = 0;
    let attempted = 0;
    let applicationCorrect = 0;
    let applicationTotal = 0;
    const chapterMap = new Map<string, { correct: number; total: number }>();

    filteredMcqs.forEach((mcq) => {
      const chapter = chapterMap.get(mcq.chapter) ?? { correct: 0, total: 0 };
      chapter.total += 1;
      const answered = answers[mcq.id] !== undefined;
      if (answered) attempted += 1;
      const isCorrect = answers[mcq.id] === mcq.correctAnswer;
      if (isCorrect) {
        correct += 1;
        chapter.correct += 1;
      }
      if (mcq.cognitiveLevel === "Application") {
        applicationTotal += 1;
        if (isCorrect) applicationCorrect += 1;
      }
      chapterMap.set(mcq.chapter, chapter);
    });

    return {
      kind,
      classLevel: selectedClass,
      subject: selectedSubject,
      board: selectedBoard,
      chapter: quizScope === "chapter" ? selectedChapter : "Mixed chapters",
      correct,
      attempted,
      total: filteredMcqs.length,
      percentage: filteredMcqs.length > 0 ? Math.round((correct / filteredMcqs.length) * 100) : 0,
      applicationCorrect,
      applicationTotal,
      chapterScores: Array.from(chapterMap.entries()).map(([chapter, value]) => ({
        chapter,
        correct: value.correct,
        total: value.total,
        percentage: value.total > 0 ? Math.round((value.correct / value.total) * 100) : 0,
      })),
    };
  };

  useEffect(() => {
    if (drillScore.attempted < 1) return;
    if (drillRecordTimer.current) clearTimeout(drillRecordTimer.current);
    drillRecordTimer.current = setTimeout(() => {
      recordQuizAttempt(buildAttemptPayload(drillAnswers, "drill"));
    }, 2500);
    return () => {
      if (drillRecordTimer.current) clearTimeout(drillRecordTimer.current);
    };
    // Record a drill snapshot after the student pauses answering.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drillAnswers, drillScore.attempted, selectedClass, selectedSubject, selectedBoard]);

  useEffect(() => {
    if (!mockFinished) return;
    const key = `${selectedClass}-${selectedSubject}-${mockScore.correct}-${mockScore.attempted}-${filteredMcqs.length}`;
    if (recordedMockRef.current === key) return;
    recordedMockRef.current = key;
    recordQuizAttempt(buildAttemptPayload(mockAnswers, "mock"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockFinished]);

  const formatTimer = (seconds: number) => {
    if (timerMode === "untimed") return "Untimed";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const activeMockMcq = filteredMcqs[mockCurrentIndex];

  return (
    <div className="w-full bg-[#f7f9fb] dark:bg-[#000000] text-[#0F172A] dark:text-slate-100 selection:bg-[#CCFBF1] selection:text-[#0F766E] pb-24">
      <div className="relative">
        {/* =========================================================================
            1. REFINED EDITORIAL HERO (CLEAN & PROPORTIONATE)
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#000000] px-6 pt-10 pb-12 sm:pt-16 sm:pb-16">
          <div className="mx-auto max-w-7xl">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500 mb-5">
              <Link
                href="/academy"
                className="hover:text-[#0F172A] dark:hover:text-white transition-colors flex items-center gap-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#00D2B4]" />
                <span>STEM Academy</span>
              </Link>
              <span className="text-slate-300 dark:text-slate-700">/</span>
              <span className="font-bold text-[#0F172A] dark:text-white">Board Exam Prep & Quizzes</span>
            </div>

            {/* Headlines */}
            <div className="space-y-1 max-w-5xl">
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.95]">
                Class 9–12{" "}
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  board
                </span>{" "}
                exam prep.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-sans font-medium pt-2 max-w-2xl leading-relaxed">
                Chapter quizzes, revision questions and pairing references for FBISE, Punjab, Sindh and KPK STEM students.
                Older practice references may follow earlier syllabuses. The separately labelled 2027 Punjab mock papers are independent practice, not official papers or predictions.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {hasOriginalMockPapers && <Link href="/academy/exam-prep/mock-papers" className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white">2027 Punjab mock papers · PDF + timed <span>→</span></Link>}
                <Link
                  href="/test-session"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white"
                >
                  Open past-paper frequency radar & AI test session
                  <span className="text-[#00D2B4]">→</span>
                </Link>
                <Link
                  href="/mistakes"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] dark:border-[#2A2A2A] dark:bg-[#121212] dark:text-white"
                >
                  Open Mistake Bank
                  <span className="text-[#00D2B4]">→</span>
                </Link>
                <Link
                  href="/paper-grader"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] dark:border-[#2A2A2A] dark:bg-[#121212] dark:text-white"
                >
                  Grade a handwritten answer sheet
                  <span className="text-[#00D2B4]">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. CONSOLIDATED MASTER SETUP BAR (COMPACT & UNCLUTTERED)
           ========================================================================= */}
        <div id="exam-deck" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
          {/* SINGLE MASTER CARD FOR BOARD, GRADE & SUBJECT */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-4 sm:p-5 shadow-2xs space-y-3.5">
            {/* Row 1: Board & Grade Selection */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
              {/* Board Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1.5">
                  Board:
                </span>
                {BOARD_OPTIONS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBoard(b.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      selectedBoard === b.id
                        ? "bg-[#0F172A] border-[#0F172A] text-[#00D2B4] dark:bg-[#0D0D0D] dark:border-[#00D2B4]/60 dark:text-[#00D2B4] shadow-xs"
                        : "bg-slate-50/80 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#121212] dark:border-[#1F1F1F] dark:text-slate-300 dark:hover:bg-[#1A1A1A] dark:hover:text-white"
                    }`}
                  >
                    {b.name}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setShowBoardRules(!showBoardRules)}
                  className="ml-auto lg:ml-2 text-[11px] font-mono text-[#00A890] dark:text-[#00D2B4] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Info className="h-3.5 w-3.5" />
                  <span>{showBoardRules ? "Hide Rules" : "Blueprint ▾"}</span>
                </button>
              </div>

              {/* Grade / Academic Year Pills */}
              <div className="flex flex-wrap items-center gap-1.5 border-t lg:border-t-0 pt-2.5 lg:pt-0 border-slate-100 dark:border-[#1F1F1F]">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1.5">
                  Class:
                </span>
                {[
                  { id: "9", label: "9th", tier: "SSC-I" },
                  { id: "10", label: "10th", tier: "SSC-II" },
                  { id: "11", label: "11th", tier: "FSc-I" },
                  { id: "12", label: "12th", tier: "FSc-II" },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedClass(g.id as ClassLevel)}
                    className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      selectedClass === g.id
                        ? "bg-[#0F172A] border-[#0F172A] text-white dark:bg-[#0D0D0D] dark:border-[#00D2B4]/60 dark:text-white shadow-xs"
                        : "bg-slate-50/80 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#121212] dark:border-[#1F1F1F] dark:text-slate-300 dark:hover:bg-[#1A1A1A] dark:hover:text-white"
                    }`}
                  >
                    <span>{g.label}</span>
                    <span className={`text-[10px] font-mono ${selectedClass === g.id ? "text-[#00D2B4]" : "text-slate-400 dark:text-slate-500"}`}>
                      {g.tier}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Subject Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-[#1F1F1F]">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1.5">
                Subject:
              </span>
              {SUBJECT_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubject(s.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedSubject === s.id
                      ? "bg-[#0F172A] border-[#0F172A] text-[#00D2B4] dark:bg-[#0D0D0D] dark:border-[#00D2B4]/60 dark:text-[#00D2B4] shadow-xs"
                      : "bg-white border-slate-200 text-slate-800 hover:bg-slate-50 dark:bg-[#121212] dark:border-[#1F1F1F] dark:text-slate-300 dark:hover:bg-[#1A1A1A] dark:hover:text-white"
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">{s.icon}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>

            {/* Collapsible Blueprint Drawer (Off by default to save 300px) */}
            {showBoardRules && (
              <div className="pt-3 border-t border-slate-100 dark:border-[#1F1F1F] text-xs text-slate-600 dark:text-slate-300 bg-slate-50/70 dark:bg-[#121212] p-3.5 rounded-xl space-y-1.5">
                <div className="flex flex-wrap items-center justify-between font-bold text-slate-800 dark:text-white gap-2">
                  <span>{boardProfile.name}</span>
                  <span className="font-mono text-[#00A890] dark:text-[#00D2B4]">
                    MCQs: {boardProfile.paperPattern.mcqPercent}% • Short: {boardProfile.paperPattern.shortPercent}% • Long: {boardProfile.paperPattern.longPercent}%
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{boardProfile.description}</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {boardProfile.paperPattern.specialRules.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* PRIMARY SECTION TABS */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 dark:border-[#1F1F1F] pb-3">
            {[
              {
                id: "mcq",
                label: `Interactive Quiz & MCQs (${filteredMcqs.length})`,
                icon: <Zap className="h-4 w-4" />,
              },
              {
                id: "pairing",
                label: "Pairing Schemes",
                icon: <Layers className="h-4 w-4" />,
              },
              {
                id: "guess",
                label: `Revision Questions (${filteredGuesses.length})`,
                icon: <Target className="h-4 w-4" />,
              },
              {
                id: "formulas",
                label: `Formula Vault (${filteredFormulas.length})`,
                icon: <FileText className="h-4 w-4" />,
              },
              {
                id: "presentation",
                label: "Paper Strategy",
                icon: <Award className="h-4 w-4" />,
              },
            ].map((tab) => {
              const isTabActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as ExamPrepTab)}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    isTabActive
                      ? "bg-[#0F172A] text-[#00D2B4] dark:bg-[#121212] dark:border dark:border-[#00D2B4]/60 dark:text-[#00D2B4] shadow-xs"
                      : "bg-white dark:bg-[#0A0A0A] text-slate-700 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-[#141414] dark:hover:text-slate-200 border border-slate-200/80 dark:border-[#1F1F1F]"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* =========================================================================
              TAB 1: UNIFIED & STREAMLINED QUIZ WORKSPACE
             ========================================================================= */}
          {activeTab === "mcq" && (
            <div className="space-y-4">
              {/* UNIFIED QUIZ CONTROL RIBBON (ALL-IN-ONE BAR) */}
              <div className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-3.5 sm:p-4 shadow-2xs space-y-3">
                {/* Upper Level: Scope Segment + Mode Switcher + Score Counter */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Scope Segment */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#121212] border border-slate-200/70 dark:border-[#1F1F1F] w-fit">
                    {[
                      { id: "full", label: "Full Book" },
                      { id: "half1", label: "1st Half" },
                      { id: "half2", label: "2nd Half" },
                      { id: "chapter", label: "By Chapter" },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setQuizScope(s.id as QuizScope);
                          setMockStarted(false);
                          setMockFinished(false);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          quizScope === s.id
                            ? "bg-[#0F172A] text-white dark:bg-[#1E293B] dark:text-[#00D2B4] shadow-xs"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  {/* Mode & Session Score */}
                  <div className="flex items-center gap-3">
                    {/* Mode Toggle */}
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#121212] border border-slate-200/70 dark:border-[#1F1F1F]">
                      <button
                        type="button"
                        onClick={() => {
                          setQuizMode("drill");
                          setMockStarted(false);
                          setMockFinished(false);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          quizMode === "drill"
                            ? "bg-white text-[#0F172A] dark:bg-[#1E293B] dark:text-white shadow-xs"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        <Zap className="h-3.5 w-3.5 text-[#00D2B4]" />
                        <span>Practice</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setQuizMode("mock");
                          if (!mockStarted) handleStartMock();
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          quizMode === "mock"
                            ? "bg-[#0F172A] text-[#00D2B4] dark:bg-[#1E293B] dark:text-[#00D2B4] shadow-xs"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        <Timer className="h-3.5 w-3.5" />
                        <span>Timed Mock</span>
                      </button>
                    </div>

                    {/* Inline Score Tag (in Drill Mode) */}
                    {quizMode === "drill" && (
                      <div className="flex items-center gap-1.5 text-xs font-mono">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-[#00A890] dark:text-emerald-400 font-bold border border-emerald-100 dark:border-emerald-800/40">
                          {drillScore.correct} / {drillScore.attempted} Correct
                        </span>
                        <button
                          type="button"
                          title="Reset Score"
                          onClick={() => {
                            setDrillAnswers({});
                            setDrillRevealed({});
                          }}
                          className="h-7 w-7 rounded-lg border border-slate-200 dark:border-[#1F1F1F] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#141414] cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Lower Level: Chapter Dropdown & Inline Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100 dark:border-[#1F1F1F] text-xs">
                  {/* Left: Chapter Dropdown or Scope Info */}
                  <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                    {quizScope === "chapter" ? (
                      <div className="flex items-center gap-2 w-full max-w-md">
                        <span className="text-slate-400 dark:text-slate-500 font-mono text-[11px] shrink-0">Chapter:</span>
                        <select
                          value={selectedChapter}
                          onChange={(e) => setSelectedChapter(e.target.value)}
                          className="flex-1 rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#121212] px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-[#00D2B4]"
                        >
                          <option value="all">All Chapters ({baseSubjectMcqs.length} Qs)</option>
                          {availableChapters.map((ch) => (
                            <option key={ch.chapter} value={ch.chapter}>
                              {ch.chapter} ({ch.count} Qs)
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-medium">
                        Loaded <strong className="text-[#0F172A] dark:text-white">{filteredMcqs.length}</strong> questions in {quizScope === "full" ? "Full Book" : quizScope === "half1" ? "1st Half Book" : "2nd Half Book"}
                      </span>
                    )}
                  </div>

                  {/* Right: Inline Quick Settings & Print */}
                  <div className="flex items-center gap-2">
                    <select
                      value={questionCountLimit}
                      onChange={(e) => setQuestionCountLimit(e.target.value as QuestionCountLimit)}
                      className="rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#121212] px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-[#00D2B4]"
                    >
                      <option value="all">All Questions</option>
                      <option value="5">5 Qs</option>
                      <option value="10">10 Qs</option>
                      <option value="15">15 Qs</option>
                    </select>

                    <select
                      value={cognitiveFilter}
                      onChange={(e) => setCognitiveFilter(e.target.value as CognitiveFilter)}
                      className="rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#121212] px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-[#00D2B4]"
                    >
                      <option value="all">All SLO Types</option>
                      <option value="Knowledge">Knowledge</option>
                      <option value="Understanding">Understanding</option>
                      <option value="Application">Application</option>
                    </select>

                    <button
                      type="button"
                      title="Shuffle Questions"
                      onClick={() => setIsShuffled(!isShuffled)}
                      className={`h-7 px-2.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                        isShuffled
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300"
                          : "bg-slate-50 dark:bg-[#121212] border-slate-200 dark:border-[#1F1F1F] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A1A1A]"
                      }`}
                    >
                      <Shuffle className="h-3 w-3" />
                      <span className="hidden sm:inline">Shuffle</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPrintModal(true)}
                      className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#121212] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                    >
                      <Printer className="h-3 w-3" />
                      <span className="hidden sm:inline">Print OMR</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* MODE A: PRACTICE DRILL WORKSPACE */}
              {quizMode === "drill" && (
                <div className="space-y-4 pt-1">
                  {filteredMcqs.map((mcq, idx) => {
                    const selectedOpt = drillAnswers[mcq.id];
                    const isRevealed = drillRevealed[mcq.id];
                    return (
                      <div
                        key={mcq.id}
                        className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-5 sm:p-6 shadow-2xs space-y-3.5 transition hover:border-slate-300 dark:hover:border-[#333333]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0F172A] dark:bg-[#141414] dark:border dark:border-[#222222] text-xs font-mono font-bold text-[#00D2B4]">
                              {idx + 1}
                            </span>
                            <span className="rounded-md bg-emerald-50 dark:bg-[#00D2B4]/10 px-2 py-0.5 text-[11px] font-mono text-[#00A890] dark:text-[#00D2B4] font-semibold">
                              {mcq.chapter}
                            </span>
                            {mcq.cognitiveLevel && (
                              <span className="rounded-md bg-slate-100 dark:bg-[#161616] dark:border dark:border-[#222222] px-2 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-400 font-semibold">
                                {mcq.cognitiveLevel}
                              </span>
                            )}
                            <span className="rounded-md bg-slate-100 dark:bg-[#161616] dark:border dark:border-[#222222] px-2 py-0.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              {mcq.boardSource}
                            </span>
                          </div>

                          {isRevealed && (
                            <span
                              className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                                selectedOpt === mcq.correctAnswer
                                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                                  : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400"
                              }`}
                            >
                              {selectedOpt === mcq.correctAnswer ? "✓ Correct" : "✗ Incorrect"}
                            </span>
                          )}
                        </div>

                        <div
                          className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-white leading-relaxed pt-1"
                          dangerouslySetInnerHTML={{ __html: parseMathMarkdown(mcq.question) }}
                        />

                        {/* Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          {mcq.options.map((opt, optIdx) => {
                            const isSelected = selectedOpt === optIdx;
                            const isCorrect = mcq.correctAnswer === optIdx;
                            let btnStyle = "border-slate-200/80 dark:border-[#1F1F1F] bg-slate-50/70 dark:bg-[#121212] hover:bg-slate-100 dark:hover:bg-[#1A1A1A] dark:hover:border-[#333333] text-slate-800 dark:text-slate-200";

                            if (isRevealed) {
                              if (isCorrect) {
                                btnStyle = "border-emerald-500 dark:border-emerald-500/80 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 font-semibold ring-1 ring-emerald-400 dark:ring-emerald-500/40";
                              } else if (isSelected) {
                                btnStyle = "border-rose-400 dark:border-rose-500/80 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-300 ring-1 ring-rose-300 dark:ring-rose-500/40";
                              }
                            } else if (isSelected) {
                              btnStyle = "border-[#0F172A] dark:border-[#00D2B4] bg-slate-100 dark:bg-[#00D2B4]/10 text-[#0F172A] dark:text-[#00D2B4] font-bold";
                            }

                            const optionLetters = ["A", "B", "C", "D"];

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => handleSelectDrillOption(mcq.id, optIdx)}
                                className={`flex items-center justify-between rounded-xl border p-3 text-xs sm:text-sm text-left transition cursor-pointer ${btnStyle}`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className={`h-5 w-5 rounded-md flex items-center justify-center font-mono text-[11px] font-bold shrink-0 transition-all ${
                                    isSelected
                                      ? "bg-[#0F172A] dark:bg-[#00D2B4] text-[#00D2B4] dark:text-[#0F172A]"
                                      : "bg-white/80 dark:bg-[#1A1A1A] border border-slate-200 dark:border-[#2A2A2A] text-slate-600 dark:text-slate-300"
                                  }`}>
                                    {optionLetters[optIdx]}
                                  </span>
                                  <span
                                    className="truncate"
                                    dangerouslySetInnerHTML={{ __html: parseMathMarkdown(opt) }}
                                  />
                                </div>
                                {isRevealed && isCorrect && (
                                  <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 ml-2" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* SLO Pedagogical Explanation */}
                        {isRevealed && (
                          <div className="rounded-xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/30 p-3.5 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                            <span className="font-bold text-[#00A890] dark:text-[#00D2B4] uppercase tracking-wider block text-[10px]">
                              SLO Conceptual Explanation:
                            </span>
                            <div
                              className="leading-relaxed text-slate-700 dark:text-slate-300"
                              dangerouslySetInnerHTML={{ __html: parseMathMarkdown(mcq.explanation) }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {filteredMcqs.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#222222] bg-white dark:bg-[#0A0A0A] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      No questions found matching your selection. Try adjusting your scope or filters.
                    </div>
                  )}
                </div>
              )}

              {/* MODE B: TIMED BOARD MOCK EXAM */}
              {quizMode === "mock" && (
                <div className="space-y-6 pt-1">
                  {!mockStarted && !mockFinished ? (
                    /* Mock Intro Splash Card */
                    <div className="rounded-3xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-8 text-center max-w-xl mx-auto shadow-sm space-y-5">
                      <div className="h-14 w-14 rounded-2xl bg-[#0F172A] dark:bg-[#141414] dark:border dark:border-[#222222] text-[#00D2B4] flex items-center justify-center mx-auto shadow-md">
                        <Timer className="h-7 w-7" />
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="text-xl font-black tracking-tight text-[#0F172A] dark:text-white">
                          Simulated Board Examination (Section A)
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
                          Board-style practice conditions for {boardProfile.shortName} • Scope: <strong>{quizScope === "full" ? "Full Book" : quizScope === "half1" ? "1st Half" : quizScope === "half2" ? "2nd Half" : selectedChapter}</strong>.
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200/80 dark:border-[#1F1F1F] font-mono text-xs">
                        <div>
                          <div className="text-slate-400 dark:text-slate-500 uppercase text-[9px]">Questions</div>
                          <div className="font-bold text-sm text-[#0F172A] dark:text-white">{filteredMcqs.length} Qs</div>
                        </div>
                        <div>
                          <div className="text-slate-400 dark:text-slate-500 uppercase text-[9px]">Time Allowed</div>
                          <div className="font-bold text-sm text-[#0F172A] dark:text-white">
                            {formatTimer(calculateTimerDuration(filteredMcqs.length))}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400 dark:text-slate-500 uppercase text-[9px]">Marking</div>
                          <div className="font-bold text-sm text-[#00A890] dark:text-[#00D2B4]">+1, No Negative</div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleStartMock}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] dark:bg-[#00D2B4] dark:hover:bg-[#00baa0] dark:text-slate-950 px-7 py-3 text-xs font-bold text-white hover:bg-[#1E293B] transition active:scale-95 cursor-pointer shadow-md"
                      >
                        <Play className="h-4 w-4 text-[#00D2B4] dark:text-slate-950 fill-current" />
                        <span>Begin Timed Mock Exam</span>
                      </button>
                    </div>
                  ) : mockFinished ? (
                    /* Mock Score Summary Report */
                    <div className="rounded-3xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-6 sm:p-10 max-w-3xl mx-auto shadow-sm space-y-6">
                      <div className="text-center space-y-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-[#00A890] dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/40">
                          <Award className="h-3.5 w-3.5" />
                          Exam Completed
                        </span>
                        <h3 className="text-2xl font-black text-[#0F172A] dark:text-white tracking-tight">
                          Performance Report & Analytics
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Class {selectedClass} • {SUBJECT_OPTIONS.find((s) => s.id === selectedSubject)?.label} • {boardProfile.shortName}
                        </p>
                      </div>

                      {/* Score Metrics Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200/80 dark:border-[#1F1F1F] text-center">
                          <div className="text-[10px] uppercase font-mono text-slate-400 dark:text-slate-500">Score</div>
                          <div className="text-2xl font-black text-[#0F172A] dark:text-white mt-0.5 font-sans">
                            {mockScore.correct} / {mockScore.total}
                          </div>
                          <div className="text-xs font-bold text-[#00A890] dark:text-[#00D2B4]">
                            {mockScore.percentage}% Accuracy
                          </div>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200/80 dark:border-[#1F1F1F] text-center">
                          <div className="text-[10px] uppercase font-mono text-slate-400 dark:text-slate-500">Attempted</div>
                          <div className="text-2xl font-black text-[#0F172A] dark:text-white mt-0.5 font-sans">
                            {mockScore.attempted}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {mockScore.total - mockScore.attempted} Skipped
                          </div>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200/80 dark:border-[#1F1F1F] text-center">
                          <div className="text-[10px] uppercase font-mono text-slate-400 dark:text-slate-500">Grade Est.</div>
                          <div className="text-2xl font-black text-[#00A890] dark:text-[#00D2B4] mt-0.5 font-sans">
                            {mockScore.percentage >= 80
                              ? "A+"
                              : mockScore.percentage >= 70
                                ? "A"
                                : mockScore.percentage >= 60
                                  ? "B"
                                  : "C"}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {mockScore.percentage >= 80 ? "Position Holder" : "Passing"}
                          </div>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200/80 dark:border-[#1F1F1F] text-center">
                          <div className="text-[10px] uppercase font-mono text-slate-400 dark:text-slate-500">Time Left</div>
                          <div className="text-2xl font-black text-[#0F172A] dark:text-white mt-0.5 font-mono">
                            {formatTimer(mockTimeRemaining)}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">Section Cutoff</div>
                        </div>
                      </div>

                      {/* CHAPTER MASTERY DIAGNOSTICS */}
                      {chapterMastery.length > 1 && (
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200/80 dark:border-[#1F1F1F] space-y-2.5">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A] dark:text-white flex items-center gap-1.5">
                              <BarChart3 className="h-3.5 w-3.5 text-[#00A890] dark:text-[#00D2B4]" />
                              <span>Chapter Mastery Diagnostics</span>
                            </h4>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">Weak Areas</span>
                          </div>

                          <div className="space-y-2">
                            {chapterMastery.map((cm) => (
                              <div key={cm.chapter} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-semibold text-slate-800 dark:text-slate-200">{cm.chapter}</span>
                                  <span className="font-mono font-bold text-[#0F172A] dark:text-white">
                                    {cm.correct} / {cm.total} ({cm.percentage}%)
                                  </span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#1F1F1F] overflow-hidden">
                                  <div
                                    className={`h-full transition-all rounded-full ${
                                      cm.percentage >= 80
                                        ? "bg-emerald-500"
                                        : cm.percentage >= 50
                                          ? "bg-amber-400"
                                          : "bg-rose-500"
                                    }`}
                                    style={{ width: `${cm.percentage}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Bar */}
                      <div className="flex flex-wrap items-center justify-center gap-3 pt-3 border-t border-slate-100 dark:border-[#1F1F1F]">
                        <button
                          type="button"
                          onClick={handleStartMock}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] dark:bg-[#00D2B4] dark:text-slate-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1E293B] dark:hover:bg-[#00baa0] transition cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5 text-[#00D2B4] dark:text-slate-950" />
                          <span>Retake Mock Exam</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuizMode("drill")}
                          className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] px-5 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1A1A1A] transition cursor-pointer shadow-2xs"
                        >
                          <Zap className="h-3.5 w-3.5 text-[#00D2B4]" />
                          <span>Switch to Practice Drill</span>
                        </button>
                      </div>

                      {/* Detailed Question Review List */}
                      <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-[#1F1F1F]">
                        <h4 className="text-xs font-bold text-[#0F172A] dark:text-white uppercase tracking-wider font-mono">
                          Question Review Audit
                        </h4>
                        {filteredMcqs.map((m, mi) => {
                          const ans = mockAnswers[m.id];
                          const isCorrect = ans === m.correctAnswer;
                          const wasAnswered = ans !== undefined;
                          return (
                            <div
                              key={m.id}
                              className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                                wasAnswered
                                  ? isCorrect
                                    ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-800/40"
                                    : "bg-rose-50/50 dark:bg-rose-950/20 border-rose-200/80 dark:border-rose-800/40"
                                  : "bg-slate-50 dark:bg-[#121212] border-slate-200 dark:border-[#1F1F1F]"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900 dark:text-white font-mono text-[11px]">
                                  Q{mi + 1}. {m.chapter}
                                </span>
                                <span
                                  className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${
                                    wasAnswered
                                      ? isCorrect
                                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                                        : "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300"
                                      : "bg-slate-200 dark:bg-[#1C1C1C] text-slate-700 dark:text-slate-300"
                                  }`}
                                >
                                  {wasAnswered ? (isCorrect ? "Correct (+1)" : "Incorrect (0)") : "Skipped"}
                                </span>
                              </div>
                              <div
                                className="font-semibold text-slate-800 dark:text-slate-200"
                                dangerouslySetInnerHTML={{ __html: parseMathMarkdown(m.question) }}
                              />
                              <div className="text-slate-600 dark:text-slate-300">
                                <strong>Correct Answer:</strong> {m.options[m.correctAnswer]}
                              </div>
                              {ans !== undefined && !isCorrect && (
                                <div className="text-rose-700 dark:text-rose-400">
                                  <strong>Your Answer:</strong> {m.options[ans]}
                                </div>
                              )}
                              <div
                                className="pt-1.5 border-t border-slate-200/60 dark:border-[#1F1F1F] text-slate-600 dark:text-slate-300 text-[11px]"
                                dangerouslySetInnerHTML={{ __html: parseMathMarkdown(m.explanation) }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* Active Mock Stepper Interface */
                    activeMockMcq && (
                      <div className="space-y-4">
                        {/* Stepper Control Header Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-3.5 shadow-2xs">
                          {/* Question Counter */}
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] dark:bg-[#141414] dark:border dark:border-[#222222] font-mono text-xs font-bold text-[#00D2B4]">
                              {mockCurrentIndex + 1}
                            </span>
                            <div>
                              <div className="font-bold text-xs text-[#0F172A] dark:text-white">
                                Question {mockCurrentIndex + 1} of {filteredMcqs.length}
                              </div>
                              <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                                {activeMockMcq.chapter}
                              </div>
                            </div>
                          </div>

                          {/* Countdown Timer */}
                          <div
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-xs font-bold ${
                              mockTimeRemaining <= 120 && timerMode !== "untimed"
                                ? "bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 animate-pulse"
                                : mockTimeRemaining <= 300 && timerMode !== "untimed"
                                  ? "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300"
                                  : "bg-slate-50 dark:bg-[#121212] border-slate-200 dark:border-[#1F1F1F] text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5" />
                            <span>{formatTimer(mockTimeRemaining)}</span>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleFlag(activeMockMcq.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                                mockFlagged[activeMockMcq.id]
                                  ? "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300"
                                  : "bg-white dark:bg-[#121212] border-slate-200 dark:border-[#1F1F1F] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1A1A1A]"
                              }`}
                            >
                              <Bookmark className="h-3.5 w-3.5" />
                              <span>{mockFlagged[activeMockMcq.id] ? "Flagged" : "Flag"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleFinishMock}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F172A] dark:bg-[#00D2B4] dark:text-slate-950 text-[#00D2B4] text-xs font-bold hover:bg-[#1E293B] dark:hover:bg-[#00baa0] transition cursor-pointer shadow-2xs"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Finish</span>
                            </button>
                          </div>
                        </div>

                        {/* Question Card */}
                        <div className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-6 shadow-sm space-y-4">
                          <div className="flex items-center justify-between text-xs font-mono text-slate-400 dark:text-slate-500">
                            <span>{activeMockMcq.chapter}</span>
                            <span>{activeMockMcq.boardSource}</span>
                          </div>

                          <div
                            className="text-base font-bold text-[#0F172A] dark:text-white leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: parseMathMarkdown(activeMockMcq.question) }}
                          />

                          {/* Options */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            {activeMockMcq.options.map((opt, optIdx) => {
                              const isSelected = mockAnswers[activeMockMcq.id] === optIdx;
                              const letters = ["A", "B", "C", "D"];
                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => handleSelectMockOption(activeMockMcq.id, optIdx)}
                                  className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-xs sm:text-sm text-left transition cursor-pointer ${
                                    isSelected
                                      ? "bg-[#0F172A] border-[#0F172A] text-white dark:bg-[#0D0D0D] dark:border-[#00D2B4] dark:text-[#00D2B4] shadow-xs ring-1 ring-[#00D2B4]/40"
                                      : "bg-slate-50 dark:bg-[#121212] border-slate-200/80 dark:border-[#1F1F1F] text-slate-800 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-[#1A1A1A]"
                                  }`}
                                >
                                  <span
                                    className={`h-5 w-5 rounded-md flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                                      isSelected
                                        ? "bg-[#00D2B4] text-[#0F172A]"
                                        : "bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-[#2A2A2A] text-slate-600 dark:text-slate-300"
                                    }`}
                                  >
                                    {letters[optIdx]}
                                  </span>
                                  <span
                                    className="truncate flex-1"
                                    dangerouslySetInnerHTML={{ __html: parseMathMarkdown(opt) }}
                                  />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Bottom Stepper & Question Palette */}
                        <div className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-3.5 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
                          <button
                            type="button"
                            disabled={mockCurrentIndex <= 0}
                            onClick={() => setMockCurrentIndex((i) => Math.max(0, i - 1))}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                              mockCurrentIndex <= 0
                                ? "border-slate-100 dark:border-[#1F1F1F] text-slate-300 dark:text-slate-600 cursor-not-allowed bg-slate-50/50 dark:bg-[#0D0D0D]"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-300 dark:hover:bg-[#1A1A1A] cursor-pointer shadow-2xs"
                            }`}
                          >
                            <ChevronLeft className="h-4 w-4" />
                            <span>Previous</span>
                          </button>

                          {/* Palette of Question Numbers */}
                          <div className="flex flex-wrap items-center justify-center gap-1 max-w-md">
                            {filteredMcqs.map((q, idx) => {
                              const isCurrent = mockCurrentIndex === idx;
                              const isAnswered = mockAnswers[q.id] !== undefined;
                              const isFlg = mockFlagged[q.id];

                              let pillColor = "bg-white dark:bg-[#121212] border-slate-200 dark:border-[#1F1F1F] text-slate-600 dark:text-slate-400";
                              if (isAnswered) {
                                pillColor = "bg-emerald-500 border-emerald-500 text-white";
                              } else if (isFlg) {
                                pillColor = "bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300";
                              }

                              return (
                                <button
                                  key={q.id}
                                  type="button"
                                  onClick={() => setMockCurrentIndex(idx)}
                                  className={`h-6 w-6 rounded-md border text-[11px] font-mono font-bold transition flex items-center justify-center cursor-pointer ${pillColor} ${
                                    isCurrent ? "ring-2 ring-[#0F172A] dark:ring-[#00D2B4] ring-offset-1 dark:ring-offset-[#0A0A0A]" : ""
                                  }`}
                                >
                                  {idx + 1}
                                </button>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            disabled={mockCurrentIndex >= filteredMcqs.length - 1}
                            onClick={() =>
                              setMockCurrentIndex((i) => Math.min(filteredMcqs.length - 1, i + 1))
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                              mockCurrentIndex >= filteredMcqs.length - 1
                                ? "border-slate-100 dark:border-[#1F1F1F] text-slate-300 dark:text-slate-600 cursor-not-allowed bg-slate-50/50 dark:bg-[#0D0D0D]"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-300 dark:hover:bg-[#1A1A1A] cursor-pointer shadow-2xs"
                            }`}
                          >
                            <span>Next</span>
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              TAB 2: OFFICIAL PAIRING SCHEMES
             ========================================================================= */}
          {activeTab === "pairing" && (
            <div className="space-y-4">
              {activePairingScheme ? (
                <div className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-5 sm:p-7 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-[#1F1F1F] pb-4">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4] bg-emerald-50 dark:bg-[#00D2B4]/10 px-2.5 py-0.5 rounded-full">
                        Exam scheme reference
                      </span>
                      <h3 className="text-lg font-black text-[#0F172A] dark:text-white tracking-tight mt-1">
                        {activePairingScheme.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        Total Marks: {activePairingScheme.totalMarks} • Time Allowed: {activePairingScheme.timeAllowed}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#161616] dark:border dark:border-[#222222] text-slate-700 dark:text-slate-300 text-xs font-mono font-bold">
                        Class {selectedClass}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#161616] dark:border dark:border-[#222222] text-slate-700 dark:text-slate-300 text-xs font-mono font-bold">
                        {boardProfile.shortName}
                      </span>
                    </div>
                  </div>

                  {/* Section C: Long Questions Pairing Table */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
                      Section C — Long Questions Pairing Scheme
                    </h4>
                    <div className="overflow-x-auto border border-slate-200 dark:border-[#1F1F1F] rounded-xl">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 dark:bg-[#121212] border-b border-slate-200 dark:border-[#1F1F1F] font-bold text-slate-700 dark:text-slate-300 font-mono">
                          <tr>
                            <th className="p-3">Question No.</th>
                            <th className="p-3">Part (a) Theory</th>
                            <th className="p-3">Part (b) Numerical / Proof</th>
                            <th className="p-3">Total Marks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-[#1F1F1F]">
                          {activePairingScheme.longQuestionsPairing.map((p, i) => (
                            <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-[#141414] transition">
                              <td className="p-3 font-bold text-[#0F172A] dark:text-white font-mono">Q.{p.questionNo}</td>
                              <td className="p-3 text-slate-700 dark:text-slate-300 font-medium">{p.partA}</td>
                              <td className="p-3 text-slate-700 dark:text-slate-300 font-medium">{p.partB}</td>
                              <td className="p-3 font-bold font-mono text-[#00A890] dark:text-[#00D2B4]">{p.marks} Marks</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Section B: Short Question Groups */}
                  <div className="space-y-2.5 pt-2">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
                      Section B — Short Question Chapter Groups
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {activePairingScheme.shortQuestionsGroups.map((g, i) => (
                        <div key={i} className="rounded-xl border border-slate-200/90 dark:border-[#1F1F1F] p-3.5 bg-slate-50/70 dark:bg-[#121212] text-xs space-y-2">
                          <span className="font-bold text-[#0F172A] dark:text-white block">Group {g.groupNumber}: {g.rule}</span>
                          <ul className="space-y-1 pt-1.5 border-t border-slate-200/80 dark:border-[#1F1F1F]">
                            {g.chapters.map((ch, ci) => (
                              <li key={ci} className="text-slate-600 dark:text-slate-300 flex justify-between items-center text-[11px]">
                                <span className="font-medium text-slate-800 dark:text-slate-200">{ch.ch}</span>
                                <span className="font-mono font-bold text-[#00A890] dark:text-[#00D2B4] bg-white dark:bg-[#1A1A1A] px-1.5 py-0.2 rounded border border-slate-200/60 dark:border-[#2A2A2A]">
                                  {ch.count} Qs
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#222222] bg-white dark:bg-[#0A0A0A] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Pairing references are available for selected Class 9–12 Mathematics and Physics combinations. Check the current official board notification.
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              TAB 3: HIGH-YIELD GUESS QUESTIONS
             ========================================================================= */}
          {activeTab === "guess" && (
            <div className="space-y-3.5">
              {filteredGuesses.map((g, i) => (
                <div key={i} className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-5 shadow-2xs space-y-3 transition hover:border-slate-300 dark:hover:border-[#333333]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-[#1F1F1F] pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[10px] font-mono font-bold">
                        {g.priority}
                      </span>
                      <span className="text-xs font-bold text-[#0F172A] dark:text-white">{g.chapter}</span>
                      <span className="rounded bg-slate-100 dark:bg-[#161616] dark:border dark:border-[#222222] px-2 py-0.5 text-[10px] text-slate-700 dark:text-slate-300 font-mono font-semibold">
                        {g.type}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{g.frequentBoards}</span>
                  </div>

                  <p
                    className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-semibold leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: parseMathMarkdown(g.question) }}
                  />

                  {g.stepTips && g.stepTips.length > 0 && (
                    <div className="rounded-xl bg-slate-50 dark:bg-[#121212] p-3 text-xs text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-[#1F1F1F] space-y-1">
                      <span className="font-bold text-[#0F172A] dark:text-white block uppercase tracking-wider text-[10px]">
                        Marking Rubric & Steps:
                      </span>
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                        {g.stepTips.map((tip, ti) => (
                          <li key={ti}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}

              {filteredGuesses.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#222222] bg-white dark:bg-[#0A0A0A] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No revision questions registered for this combination. Try Class 9 or 11 Physics/Math.
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              TAB 4: FORMULA VAULT
             ========================================================================= */}
          {activeTab === "formulas" && (
            <div className="space-y-4">
              {filteredFormulas.map((card, ci) => (
                <div key={ci} className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-5 shadow-2xs space-y-3.5">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1F1F1F] pb-2.5">
                    <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">{card.title}</h4>
                    <span className="rounded-lg bg-emerald-50 dark:bg-[#00D2B4]/10 px-2 py-0.5 text-[10px] font-mono font-bold text-[#00A890] dark:text-[#00D2B4] uppercase">
                      Class {card.classLevel} {card.subject}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {card.formulas.map((f, fi) => (
                      <div key={fi} className="rounded-xl bg-slate-50 dark:bg-[#121212] p-3.5 border border-slate-200/70 dark:border-[#1F1F1F] space-y-1.5">
                        <span className="font-bold text-xs text-[#0F172A] dark:text-white block">{f.name}</span>
                        <div
                          className="text-center overflow-x-auto py-1.5 bg-white dark:bg-[#161616] rounded-lg border border-slate-200/60 dark:border-[#222222] font-mono text-xs text-slate-900 dark:text-white"
                          dangerouslySetInnerHTML={{ __html: parseMathMarkdown(`$$${f.expr}$$`) }}
                        />
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{f.notes}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {filteredFormulas.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#222222] bg-white dark:bg-[#0A0A0A] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Formula cards currently populated for Math & Physics chapters.
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              TAB 5: BOARD TOPPER PAPER STRATEGY
             ========================================================================= */}
          {activeTab === "presentation" && (
            <div className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-5 sm:p-7 shadow-sm space-y-5 text-xs text-slate-700 dark:text-slate-300">
              <div>
                <h3 className="text-lg font-black text-[#0F172A] dark:text-white tracking-tight">
                  Board Topper Paper Attempting Strategy
                </h3>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Practical revision and answer-presentation tips for board examination preparation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200/90 dark:border-[#1F1F1F] p-4 space-y-2 bg-slate-50/60 dark:bg-[#121212]">
                  <span className="font-bold text-[#0F172A] dark:text-white block text-xs flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#00D2B4]" />
                    3-Hour Time Allocation Blueprint
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                    <li><strong>Section A (MCQs - 20 Mins):</strong> Solve directly on sheet first, then double-check before OMR bubbling.</li>
                    <li><strong>Section B (Short Qs - 75 Mins):</strong> Spend 7–8 minutes per question. State definition, write formula, provide 2-line explanation.</li>
                    <li><strong>Section C (Long Qs - 75 Mins):</strong> Allocate 25 minutes per question (15 mins theory derivation + 10 mins numerical).</li>
                    <li><strong>Audit (10 Mins):</strong> Verify question numbering matches paper exactly. Check all units and boxed answers.</li>
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200/90 dark:border-[#1F1F1F] p-4 space-y-2 bg-slate-50/60 dark:bg-[#121212]">
                  <span className="font-bold text-[#0F172A] dark:text-white block text-xs flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-[#00D2B4]" />
                    Presentation & Cut Marker Standard
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                    <li>Use a <strong>605 cut marker</strong> for main section headers and <strong>604 cut marker</strong> for sub-headings.</li>
                    <li>Always enclose final answers and governing formulas inside pencil-ruled rectangular boxes.</li>
                    <li>Draw diagrams with a sharp HB pencil; label all axes and vectors clearly.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          PRINTABLE BOARD EXAMINATION MODAL (OFFICIAL SECTION-A & OMR SHEET)
         ========================================================================= */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0A0A0A] rounded-3xl max-w-4xl w-full p-6 sm:p-10 shadow-2xl border border-transparent dark:border-[#1F1F1F] space-y-6 max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:p-0">
            {/* Modal Controls */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1F1F1F] pb-4 print:hidden">
              <div className="flex items-center gap-2">
                <span className="h-8 w-8 rounded-xl bg-[#0F172A] dark:bg-[#141414] dark:border dark:border-[#222222] text-[#00D2B4] flex items-center justify-center font-bold">
                  <Printer className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="font-bold text-sm text-[#0F172A] dark:text-white">Board-style Practice Paper Preview</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Section-A Objective & OMR Bubble Sheet Simulation</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[#0F172A] dark:bg-[#00D2B4] dark:text-slate-950 text-white text-xs font-bold hover:bg-[#1E293B] dark:hover:bg-[#00baa0] transition cursor-pointer"
                >
                  Print Paper
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrintModal(false)}
                  className="h-8 w-8 rounded-xl border border-slate-200 dark:border-[#1F1F1F] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#141414] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Printable Paper Header */}
            <div className="border-2 border-slate-900 dark:border-[#333333] p-6 rounded-2xl space-y-4">
              <div className="text-center space-y-1">
                <h3 className="font-serif text-lg font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  {boardProfile.name}
                </h3>
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  Secondary / Higher Secondary Certificate Examination
                </h4>
                <div className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-400">
                  Class {selectedClass} • {SUBJECT_OPTIONS.find((s) => s.id === selectedSubject)?.label} • SECTION — A (Objective)
                </div>
              </div>

              {/* Candidate Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-300 dark:border-[#222222] text-xs font-mono">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase">Time Allowed</span>
                  <span className="font-bold text-slate-900 dark:text-white">20 Minutes</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase">Maximum Marks</span>
                  <span className="font-bold text-slate-900 dark:text-white">{filteredMcqs.length} Marks</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase">Candidate Roll No.</span>
                  <div className="flex gap-1 pt-0.5">
                    {[1, 2, 3, 4, 5, 6, 7].map((b) => (
                      <div key={b} className="h-6 w-6 border border-slate-900 dark:border-slate-400 rounded flex items-center justify-center font-bold text-xs text-slate-900 dark:text-white" />
                    ))}
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-slate-50 dark:bg-[#121212] p-3 rounded-lg text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed border border-slate-200 dark:border-[#1F1F1F]">
                <strong>INSTRUCTIONS:</strong> Attempt all questions. Each question has four alternatives (A, B, C, D).
                Fill the relevant circle on the computerized OMR answer sheet using blue or black ballpoint pen only. Cutting, erasing, or double filling will result in zero marks.
              </div>

              {/* Questions List */}
              <div className="space-y-4 pt-4 border-t border-slate-300 dark:border-[#222222]">
                {filteredMcqs.map((q, qi) => (
                  <div key={q.id} className="text-xs space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">Q.{qi + 1}</span>
                      <div
                        className="font-medium text-slate-900 dark:text-white"
                        dangerouslySetInnerHTML={{ __html: parseMathMarkdown(q.question) }}
                      />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-6">
                      {q.options.map((opt, oi) => {
                        const letters = ["A", "B", "C", "D"];
                        return (
                          <div key={oi} className="flex items-center gap-1.5">
                            <span className="font-bold font-mono text-[11px] text-slate-700 dark:text-slate-400">({letters[oi]})</span>
                            <span className="text-slate-800 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: parseMathMarkdown(opt) }} />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* OMR BUBBLE SHEET PREVIEW */}
              <div className="pt-6 border-t-2 border-dashed border-slate-400 dark:border-[#333333] space-y-3">
                <div className="text-center font-mono font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  --- PRACTICE OMR BUBBLE RESPONSE GRID ---
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 bg-slate-50 dark:bg-[#121212] rounded-xl border border-slate-200 dark:border-[#1F1F1F]">
                  {filteredMcqs.map((_, qi) => (
                    <div key={qi} className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Q{qi + 1}:</span>
                      <div className="flex gap-1">
                        {["A", "B", "C", "D"].map((l) => (
                          <span
                            key={l}
                            className="h-5 w-5 rounded-full border border-slate-600 dark:border-slate-500 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-400"
                          >
                            {l}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
