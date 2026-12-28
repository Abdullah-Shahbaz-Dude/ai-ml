"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { parseMathMarkdown } from "@/lib/katexHelper";
import type { PracticalBoard } from "@/lib/content/practicals";
import { getProStartingPriceLabel } from "@/lib/billing/plans";

type ChatTurn = { role: "user" | "model"; content: string };

type VivaReport = {
  score: number;
  breakdown: {
    apparatusProcedure: { score: number; max: number; comment: string };
    observationCalculations: { score: number; max: number; comment: string };
    vivaCrossQuestions: { score: number; max: number; comment: string };
  };
  weakAnswers: Array<{ question: string; studentAnswer: string; misconception: string }>;
  modelAnswers: Array<{ question: string; answer: string }>;
  summary: string;
};

const VIVA_SECONDS = 300;

function formatTime(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function MockVivaPanel({
  slug,
  board,
}: {
  slug: string;
  board: PracticalBoard;
}) {
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(VIVA_SECONDS);
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [report, setReport] = useState<VivaReport | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const finishingRef = useRef(false);

  const progressLabel = useMemo(() => {
    if (!started) return "Ready";
    if (finished) return "Viva closed";
    return `Question ${Math.max(1, questionNumber)} of 6`;
  }, [finished, questionNumber, started]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, report]);

  useEffect(() => {
    if (!started || finished) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, started]);

  useEffect(() => {
    if (started && !finished && secondsLeft === 0) {
      void finishAndScore();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, started, finished]);

  async function callViva(action: "start" | "answer" | "score", nextMessages: ChatTurn[]) {
    const res = await fetch("/api/practicals/viva", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        board,
        action,
        messages: nextMessages,
        remainingSeconds: secondsLeft,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error || "Unable to reach the viva examiner.");
    }
    return data;
  }

  async function startViva() {
    setBusy(true);
    setError(null);
    setReport(null);
    setFinished(false);
    setSecondsLeft(VIVA_SECONDS);
    finishingRef.current = false;
    try {
      const data = await callViva("start", []);
      setMessages([{ role: "model", content: data.examinerMessage }]);
      setQuestionNumber(data.questionNumber || 1);
      setStarted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the viva.");
    } finally {
      setBusy(false);
    }
  }

  async function submitAnswer() {
    const answer = draft.trim();
    if (!answer || busy || finished) return;
    const nextMessages: ChatTurn[] = [...messages, { role: "user", content: answer }];
    setMessages(nextMessages);
    setDraft("");
    setBusy(true);
    setError(null);
    try {
      const data = await callViva("answer", nextMessages);
      const withExaminer: ChatTurn[] = [
        ...nextMessages,
        { role: "model", content: data.examinerMessage },
      ];
      setMessages(withExaminer);
      setQuestionNumber(data.questionNumber || questionNumber + 1);
      if (data.shouldEnd) {
        await finishAndScore(withExaminer);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "The examiner could not reply.");
    } finally {
      setBusy(false);
    }
  }

  async function finishAndScore(currentMessages = messages) {
    if (finishingRef.current) return;
    finishingRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const data = await callViva("score", currentMessages);
      setReport(data.report);
      setFinished(true);
    } catch (err) {
      finishingRef.current = false;
      setError(err instanceof Error ? err.message : "Could not score the viva.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-[#1F1F1F] dark:bg-[#0D0D0D]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-600">
            Strict External Examiner
          </p>
          <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
            5-Minute AI Mock Viva
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Progressive questions with cross-examination on your actual answers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 px-3 py-2 text-center dark:border-[#222]">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Time</div>
            <div
              className={`font-mono text-lg font-black ${
                secondsLeft <= 30 && started && !finished ? "text-rose-600" : "text-[#0F172A] dark:text-white"
              }`}
            >
              {formatTime(started ? secondsLeft : VIVA_SECONDS)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 px-3 py-2 text-center dark:border-[#222]">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Progress</div>
            <div className="text-sm font-bold text-[#0F172A] dark:text-white">{progressLabel}</div>
          </div>
        </div>
      </div>

      {!started && (
        <button
          type="button"
          onClick={() => void startViva()}
          disabled={busy}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-bold text-white hover:bg-[#1E293B] disabled:opacity-60"
        >
          {busy ? "Calling the examiner…" : "Start 5-minute mock viva"}
        </button>
      )}

      {started && (
        <div className="mt-5 space-y-3">
          <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-[#1A1A1A] dark:bg-[#121212]">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === "model"
                    ? "bg-white text-slate-800 shadow-xs dark:bg-[#0D0D0D] dark:text-slate-200"
                    : "ml-8 bg-[#0F172A] text-white"
                }`}
              >
                <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider opacity-70">
                  {message.role === "model" ? "External examiner" : "You"}
                </div>
                {message.role === "model" ? (
                  <div dangerouslySetInnerHTML={{ __html: parseMathMarkdown(message.content) }} />
                ) : (
                  <p>{message.content}</p>
                )}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {!finished && (
            <div className="flex flex-col gap-2 sm:flex-row">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void submitAnswer();
                  }
                }}
                rows={3}
                placeholder="Answer as you would in the board lab. Include units and the condition."
                className="min-h-[84px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#00D2B4] dark:border-[#222] dark:bg-[#121212] dark:text-white"
              />
              <div className="flex gap-2 sm:flex-col">
                <button
                  type="button"
                  onClick={() => void submitAnswer()}
                  disabled={busy || !draft.trim()}
                  className="rounded-xl bg-[#00D2B4] px-4 py-2 text-xs font-black uppercase tracking-wider text-[#0F172A] disabled:opacity-50"
                >
                  {busy ? "Waiting…" : "Answer"}
                </button>
                <button
                  type="button"
                  onClick={() => void finishAndScore()}
                  disabled={busy}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-[#222] dark:text-slate-200"
                >
                  Finish & Score
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {error}{" "}
          {error.toLowerCase().includes("pro") && (
            <Link href="/pricing" className="font-bold underline">
              View pricing from {getProStartingPriceLabel()}
            </Link>
          )}
        </p>
      )}

      {report && (
        <div className="mt-6 rounded-2xl border border-[#00D2B4]/40 bg-[#F0FDFA] p-5 dark:bg-[#071413]">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F766E]">
            BISE 30-Mark Practical & Viva Readiness Report
          </p>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-4xl font-black text-[#0F172A] dark:text-white">{report.score}</span>
            <span className="pb-1 text-sm font-bold text-slate-500">/ 30</span>
          </div>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{report.summary}</p>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {(
              [
                ["Apparatus & Procedure", report.breakdown.apparatusProcedure],
                ["Observation / Calculations", report.breakdown.observationCalculations],
                ["Viva Cross-Questions", report.breakdown.vivaCrossQuestions],
              ] as const
            ).map(([label, item]) => (
              <div key={label} className="rounded-xl bg-white p-3 dark:bg-[#0D0D0D]">
                <div className="text-xs font-bold text-slate-500">{label}</div>
                <div className="mt-1 text-xl font-black text-[#0F172A] dark:text-white">
                  {item.score}/{item.max}
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{item.comment}</p>
              </div>
            ))}
          </div>

          {report.weakAnswers.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                Weak answers and misconceptions
              </h3>
              <ul className="mt-2 space-y-2">
                {report.weakAnswers.map((item, index) => (
                  <li key={index} className="rounded-xl bg-white p-3 text-sm dark:bg-[#0D0D0D]">
                    <p className="font-bold text-slate-800 dark:text-slate-100">{item.question}</p>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">
                      Your answer: {item.studentAnswer || "No clear answer"}
                    </p>
                    <p className="mt-1 text-rose-700 dark:text-rose-300">{item.misconception}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {report.modelAnswers.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                Model viva answers to memorise
              </h3>
              <ul className="mt-2 space-y-2">
                {report.modelAnswers.map((item, index) => (
                  <li key={index} className="rounded-xl bg-white p-3 text-sm dark:bg-[#0D0D0D]">
                    <p className="font-bold text-slate-800 dark:text-slate-100">{item.question}</p>
                    <div
                      className="mt-1 text-slate-600 dark:text-slate-400"
                      dangerouslySetInnerHTML={{ __html: parseMathMarkdown(item.answer) }}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setStarted(false);
              setFinished(false);
              setMessages([]);
              setReport(null);
              setSecondsLeft(VIVA_SECONDS);
              finishingRef.current = false;
            }}
            className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 dark:border-[#222] dark:bg-[#0D0D0D] dark:text-slate-200"
          >
            Start another mock viva
          </button>
        </div>
      )}
    </section>
  );
}
