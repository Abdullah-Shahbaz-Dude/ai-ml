"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Award,
  HelpCircle,
  Layers,
  CheckCircle2,
  Clock,
  Calendar,
  FileText,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Target,
  Filter,
  Check,
  Zap,
  Bookmark,
  ChevronRight,
  Printer,
  Compass,
  CheckCheck,
  Beaker,
  Flame,
  ArrowLeft,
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

type ExamPrepTab = "guess" | "pairing" | "mcq" | "formulas" | "presentation";

export function ExamPrepPortal() {
  const [selectedBoard, setSelectedBoard] = useState<BoardRegion>("fbise");
  const [selectedClass, setSelectedClass] = useState<ClassLevel>("9");
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>("math");
  const [activeTab, setActiveTab] = useState<ExamPrepTab>("mcq");

  // MCQ Trainer State
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const boardProfile = BOARD_PROFILES[selectedBoard];

  // Filtered MCQs
  const filteredMcqs = useMemo(() => {
    return COMPREHENSIVE_MCQ_BANK.filter(
      (m) => m.classLevel === selectedClass && m.subject === selectedSubject
    );
  }, [selectedClass, selectedSubject]);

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
        (p) =>
          p.classLevel === selectedClass &&
          p.subject === selectedSubject
      ) || null
    );
  }, [selectedClass, selectedSubject]);

  // Filtered Formulas
  const filteredFormulas = useMemo(() => {
    return EXAM_FORMULA_VAULT.filter(
      (f) => f.classLevel === selectedClass && f.subject === selectedSubject
    );
  }, [selectedClass, selectedSubject]);

  const handleSelectOption = (mcqId: string, optIdx: number) => {
    setUserAnswers((prev) => ({ ...prev, [mcqId]: optIdx }));
    setRevealedAnswers((prev) => ({ ...prev, [mcqId]: true }));
  };

  const score = useMemo(() => {
    let correct = 0;
    filteredMcqs.forEach((m) => {
      if (userAnswers[m.id] === m.correctAnswer) {
        correct++;
      }
    });
    return {
      correct,
      attempted: Object.keys(userAnswers).filter((id) =>
        filteredMcqs.some((m) => m.id === id)
      ).length,
      total: filteredMcqs.length,
    };
  }, [userAnswers, filteredMcqs]);

  return (
    <div className="space-y-8">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/academy" className="hover:text-indigo-600 transition flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" />
          Academy
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">Pakistani Board Exam Prep & MCQs</span>
      </div>

      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
            <Award className="h-3.5 w-3.5 text-indigo-400" />
            Official SLO & Board Pattern Trainer
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
            Pakistani Board Exam Preparation
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Tailored for **Federal Board (FBISE Islamabad)** and **Punjab Boards (BISE Lahore, Rawalpindi, Faisalabad, Multan, Gujranwala)**. Practice chapter-wise MCQs, explore verified pairing schemes, and review past 5-year high-yield questions.
          </p>
        </div>
      </div>

      {/* Selector Controls: Board, Class, Subject */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        {/* Board Selection */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Examination Board
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: "fbise", label: "FBISE Federal" },
              { id: "punjab", label: "Punjab BISE" },
              { id: "sindh", label: "Sindh Board" },
              { id: "kpk", label: "KPK Board" },
            ].map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedBoard(b.id as BoardRegion)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition text-left ${
                  selectedBoard === b.id
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-100"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grade / Class Selection */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Class / Academic Year
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: "9", label: "9th (SSC-I)" },
              { id: "10", label: "10th (SSC-II)" },
              { id: "11", label: "11th (HSSC-I)" },
              { id: "12", label: "12th (HSSC-II)" },
            ].map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedClass(c.id as ClassLevel)}
                className={`rounded-xl px-2 py-2 text-xs font-semibold transition text-center ${
                  selectedClass === c.id
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-100"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Subject Selection */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Subject
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: "math", label: "Mathematics" },
              { id: "physics", label: "Physics" },
              { id: "chemistry", label: "Chemistry" },
              { id: "cs", label: "Computer Science" },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSubject(s.id as SubjectId)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition text-left ${
                  selectedSubject === s.id
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-100"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "mcq", label: `Interactive MCQs (${filteredMcqs.length})`, icon: <CheckCheck className="h-4 w-4" /> },
          { id: "pairing", label: "Pairing Schemes", icon: <Layers className="h-4 w-4" /> },
          { id: "guess", label: "High-Yield Guess Questions", icon: <Target className="h-4 w-4" /> },
          { id: "formulas", label: "Formula Vault", icon: <FileText className="h-4 w-4" /> },
          { id: "presentation", label: "Paper Strategy & SLO", icon: <Award className="h-4 w-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as ExamPrepTab)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: INTERACTIVE MCQS */}
      {activeTab === "mcq" && (
        <div className="space-y-6">
          {/* Score Counter */}
          <div className="flex items-center justify-between rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Target className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900">Your Session Score:</span>
                <p className="text-slate-600">
                  {score.correct} / {score.attempted} correct ({score.total} total questions in bank)
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setUserAnswers({});
                setRevealedAnswers({});
              }}
              className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 font-semibold text-indigo-700 hover:bg-indigo-50 transition"
            >
              Reset Quiz
            </button>
          </div>

          {/* MCQ List */}
          <div className="space-y-4">
            {filteredMcqs.map((mcq, idx) => {
              const selectedOpt = userAnswers[mcq.id];
              const isRevealed = revealedAnswers[mcq.id];
              return (
                <div
                  key={mcq.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-700">
                        {idx + 1}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono text-slate-600">
                        {mcq.boardSource}
                      </span>
                    </div>
                  </div>

                  <p
                    className="text-sm font-semibold text-slate-900"
                    dangerouslySetInnerHTML={{ __html: parseMathMarkdown(mcq.question) }}
                  />

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {mcq.options.map((opt, optIdx) => {
                      const isSelected = selectedOpt === optIdx;
                      const isCorrect = mcq.correctAnswer === optIdx;
                      let btnStyle = "border-slate-200 bg-slate-50/60 hover:bg-slate-100 text-slate-800";

                      if (isRevealed) {
                        if (isCorrect) {
                          btnStyle = "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                        } else if (isSelected) {
                          btnStyle = "border-rose-400 bg-rose-50 text-rose-900";
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(mcq.id, optIdx)}
                          className={`flex items-center justify-between rounded-xl border p-3 text-xs text-left transition ${btnStyle}`}
                        >
                          <span dangerouslySetInnerHTML={{ __html: parseMathMarkdown(opt) }} />
                          {isRevealed && isCorrect && (
                            <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation (Shown when answered) */}
                  {isRevealed && (
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs text-slate-700">
                      <span className="font-bold text-indigo-800">SLO Explanation: </span>
                      <span dangerouslySetInnerHTML={{ __html: parseMathMarkdown(mcq.explanation) }} />
                    </div>
                  )}
                </div>
              );
            })}

            {filteredMcqs.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
                No MCQs currently registered for this selection. Try selecting Class 9 or 10 Math/Physics!
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PAIRING SCHEMES */}
      {activeTab === "pairing" && (
        <div className="space-y-4">
          {activePairingScheme ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {activePairingScheme.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Total Marks: {activePairingScheme.totalMarks} • Time Allowed: {activePairingScheme.timeAllowed}
                  </p>
                </div>
              </div>

              {/* Special Board Rules */}
              <div className="rounded-xl bg-amber-50/80 border border-amber-200/60 p-4 text-xs text-amber-900 space-y-1">
                <span className="font-bold uppercase tracking-wider block">Official Board Directives:</span>
                <ul className="list-disc pl-4 space-y-1">
                  {boardProfile.paperPattern.specialRules.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              {/* Long Questions Pairing Table */}
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-4">
                Section C (Long Questions Pairing)
              </h4>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                    <tr>
                      <th className="p-3">Question No.</th>
                      <th className="p-3">Part (a) Theory</th>
                      <th className="p-3">Part (b) Numerical / Proof</th>
                      <th className="p-3">Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activePairingScheme.longQuestionsPairing.map((p, i) => (
                      <tr key={i} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-900">Q.{p.questionNo}</td>
                        <td className="p-3 text-slate-700">{p.partA}</td>
                        <td className="p-3 text-slate-700">{p.partB}</td>
                        <td className="p-3 font-semibold text-indigo-600">{p.marks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Short Question Groups */}
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-4">
                Section B (Short Question Groups)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {activePairingScheme.shortQuestionsGroups.map((g, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-3 bg-slate-50 text-xs space-y-1.5">
                    <span className="font-bold text-slate-800">Group {g.groupNumber}: {g.rule}</span>
                    <ul className="space-y-1 pt-1 border-t border-slate-200">
                      {g.chapters.map((ch, ci) => (
                        <li key={ci} className="text-slate-600 flex justify-between">
                          <span>{ch.ch}</span>
                          <span className="font-semibold text-indigo-600">{ch.count} Qs</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
              Pairing scheme data is currently tailored for Punjab and FBISE Math/Physics.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: HIGH-YIELD GUESS QUESTIONS */}
      {activeTab === "guess" && (
        <div className="space-y-4">
          {filteredGuesses.map((g, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    {g.priority}
                  </span>
                  <span className="text-xs font-bold text-slate-800">{g.chapter}</span>
                  <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] text-indigo-700 font-semibold">
                    {g.type}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500">{g.frequentBoards}</span>
              </div>
              <p
                className="text-xs text-slate-700 font-medium"
                dangerouslySetInnerHTML={{ __html: parseMathMarkdown(g.question) }}
              />
              {g.stepTips && g.stepTips.length > 0 && (
                <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600 border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-800 block">Exam Strategy & Marking Scheme:</span>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {g.stepTips.map((tip, ti) => (
                      <li key={ti}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}

          {filteredGuesses.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
              No guess papers registered for this combination. Try Class 9 or 11 Physics/Math.
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FORMULA VAULT */}
      {activeTab === "formulas" && (
        <div className="space-y-4">
          {filteredFormulas.map((card, ci) => (
            <div key={ci} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-sm font-bold text-slate-900">{card.title}</h4>
                <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 uppercase">
                  Class {card.classLevel} {card.subject}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {card.formulas.map((f, fi) => (
                  <div key={fi} className="rounded-xl bg-slate-50 p-3 border border-slate-100 space-y-1.5">
                    <span className="font-bold text-xs text-slate-800 block">{f.name}</span>
                    <div
                      className="text-center overflow-x-auto py-1"
                      dangerouslySetInnerHTML={{ __html: parseMathMarkdown(`$$${f.expr}$$`) }}
                    />
                    <p className="text-[10px] text-slate-500">{f.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {filteredFormulas.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
              Formula cards currently populated for Math & Physics chapters.
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PAPER ATTEMPTING STRATEGY */}
      {activeTab === "presentation" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6 text-xs text-slate-700">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Board Topper Paper Attempting Strategy
            </h3>
            <p className="text-slate-500 mt-0.5">
              Followed by board position holders across BISE Lahore, Rawalpindi, and FBISE Islamabad.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 p-4 space-y-2 bg-slate-50/50">
              <span className="font-bold text-indigo-700 block text-sm">1. Time Management Strategy</span>
              <ul className="list-disc pl-4 space-y-1">
                <li><strong>Section A (MCQs):</strong> Complete within 15 mins. Mark bubbling carefully on the OMR sheet.</li>
                <li><strong>Section B (Short Qs):</strong> Dedicate 7–8 minutes per short question. Keep answers strictly within 3–5 lines with a formula box.</li>
                <li><strong>Section C (Long Qs):</strong> Allocate 25 minutes per long question (15 mins theory derivation, 10 mins numerical problem).</li>
                <li><strong>Review:</strong> Reserve the final 10 minutes to verify calculations, units, and question numbering.</li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 space-y-2 bg-slate-50/50">
              <span className="font-bold text-indigo-700 block text-sm">2. Presentation & Cut Marker Usage</span>
              <ul className="list-disc pl-4 space-y-1">
                <li>Use a 604 or 605 cut marker for headings and main laws (e.g. <em>Newton's Second Law</em>).</li>
                <li>Enclose all final answers and mathematical formulas inside neat rectangular pencil boxes.</li>
                <li>Always write the given data, formula, calculation, and final result with proper SI units (e.g., \(m/s^2\), \(N\), \(J\)).</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
