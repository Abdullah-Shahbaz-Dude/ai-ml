"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Camera,
  Check,
  ClipboardCopy,
  ImagePlus,
  Loader2,
  Printer,
  Share2,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  CHAT_IMAGE_ACCEPT,
  ChatImageError,
  fileFromClipboard,
  fileFromDrop,
  prepareChatImage,
} from "@/lib/ai/imageClient";
import type { PreparedChatImage } from "@/lib/ai/photoDoubt";
import { parseMathMarkdown } from "@/lib/katexHelper";
import { renderSampleHandwrittenSheet } from "@/lib/paper-grader/sampleSheet";
import { SAMPLE_QUESTION_PROMPT } from "@/lib/paper-grader/samples";
import {
  BOARD_OPTIONS,
  FREE_PAPER_GRADES,
  GRADE_OPTIONS,
  PAPER_GRADER_PRO_REQUIRED_CODE,
  QUESTION_TYPE_OPTIONS,
  SUBJECT_OPTIONS,
  allowedMarksForType,
  defaultMarksForType,
  formatScore,
  type PaperGradeResult,
  type PaperGradeSource,
  type PaperGraderBoard,
  type PaperGraderGrade,
  type PaperGraderQuestionType,
  type PaperGraderSubject,
} from "@/lib/paper-grader/types";
import {
  readPaperGraderUsage,
  remainingFreePaperGrades,
  subscribePaperGraderUsage,
  writePaperGraderUsage,
} from "@/lib/paper-grader/usageStorage";

function getServerUsage() {
  return 0;
}

function severityClass(severity: string): string {
  if (severity === "high") {
    return "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200";
  }
  if (severity === "medium") {
    return "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200";
  }
  return "border-slate-200 bg-slate-50 text-slate-700 dark:border-[#2A2A2A] dark:bg-[#141414] dark:text-slate-300";
}

export function PaperGraderClient({
  initialIsPro,
  initialSignedIn,
}: {
  initialIsPro: boolean;
  initialSignedIn: boolean;
}) {
  const [board, setBoard] = useState<PaperGraderBoard>("punjab");
  const [questionType, setQuestionType] = useState<PaperGraderQuestionType>("numerical");
  const [marks, setMarks] = useState(5);
  const [grade, setGrade] = useState<PaperGraderGrade>("11th");
  const [subject, setSubject] = useState<PaperGraderSubject>("physics");
  const [questionPrompt, setQuestionPrompt] = useState("");
  const [attachment, setAttachment] = useState<PreparedChatImage | null>(null);
  const [usingSample, setUsingSample] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PaperGradeResult | null>(null);
  const [source, setSource] = useState<PaperGradeSource | null>(null);
  const [isPro, setIsPro] = useState(initialIsPro);
  const [signedIn, setSignedIn] = useState(initialSignedIn);
  const [copied, setCopied] = useState(false);
  const [dropActive, setDropActive] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const used = useSyncExternalStore(
    subscribePaperGraderUsage,
    readPaperGraderUsage,
    getServerUsage,
  );
  const remaining = remainingFreePaperGrades(used);
  const markOptions = allowedMarksForType(questionType);
  const freeLocked = !isPro && remaining <= 0;
  const eightMarkLocked = marks === 8 && !isPro;

  useEffect(() => {
    let cancelled = false;
    async function loadAccess() {
      try {
        const res = await fetch("/api/paper-grader", { cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (cancelled || !data) return;
        setIsPro(Boolean(data.isPro));
        setSignedIn(Boolean(data.signedIn));
      } catch {
        // Keep the server-rendered access snapshot.
      }
    }
    void loadAccess();
    return () => {
      cancelled = true;
    };
  }, []);

  const attachFile = useCallback(async (file: File | Blob) => {
    setPhotoError(null);
    setIsPreparing(true);
    try {
      const prepared = await prepareChatImage(file);
      setAttachment(prepared);
      setUsingSample(false);
      setResult(null);
    } catch (err) {
      setPhotoError(err instanceof ChatImageError ? err.message : "Could not prepare that photo.");
    } finally {
      setIsPreparing(false);
    }
  }, []);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const file = fileFromClipboard(event);
      if (!file) return;
      event.preventDefault();
      void attachFile(file);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [attachFile]);

  const loadSample = useCallback(async () => {
    setPhotoError(null);
    setError(null);
    setIsPreparing(true);
    try {
      const blob = await renderSampleHandwrittenSheet();
      const prepared = await prepareChatImage(blob);
      setAttachment(prepared);
      setUsingSample(true);
      setBoard("punjab");
      setQuestionType("numerical");
      setMarks(5);
      setGrade("11th");
      setSubject("physics");
      setQuestionPrompt(SAMPLE_QUESTION_PROMPT);
      setResult(null);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Could not load the sample sheet.");
    } finally {
      setIsPreparing(false);
    }
  }, []);

  const gradeSheet = useCallback(
    async (demo: boolean) => {
      setError(null);
      if (!demo && !attachment) {
        setError("Upload or snap a photo of your handwritten answer sheet, or try the sample demo.");
        return;
      }
      if (!demo && eightMarkLocked) {
        setError("Full 8-mark long-question deep rubric checks are included with AI Tutor Pro.");
        return;
      }
      if (!demo && freeLocked) {
        setError(
          `You've used your ${FREE_PAPER_GRADES} free handwritten gradings. Sample demos stay unlimited. Upgrade to AI Tutor Pro for unlimited photo checks.`,
        );
        return;
      }

      setGrading(true);
      try {
        const res = await fetch("/api/paper-grader", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            board,
            questionType,
            marks,
            grade,
            subject,
            questionPrompt,
            demo,
            image: demo
              ? undefined
              : attachment
                ? { mimeType: attachment.mimeType, data: attachment.data }
                : undefined,
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          if (data?.code === PAPER_GRADER_PRO_REQUIRED_CODE) {
            setError(data.error || "AI Tutor Pro is required for this check.");
            return;
          }
          throw new Error(data?.error || "Unable to grade this answer sheet.");
        }
        setResult(data.result as PaperGradeResult);
        setSource((data.source as PaperGradeSource) || "gemini");
        if (!demo && !isPro) {
          writePaperGraderUsage(used + 1);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to grade this answer sheet.");
      } finally {
        setGrading(false);
      }
    },
    [
      attachment,
      board,
      eightMarkLocked,
      freeLocked,
      grade,
      isPro,
      marks,
      questionPrompt,
      questionType,
      subject,
      used,
    ],
  );

  const shareText = useMemo(() => {
    if (!result) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return [
      "BISE Paper Grader · Theory of Intelligence",
      `Your Draft Score → Topper Format Score`,
      `${result.scoreLabel} → ${result.potentialLabel}`,
      result.shareSummary,
      origin ? `${origin}/paper-grader` : "/paper-grader",
    ].join("\n");
  }, [result]);

  const copyShare = useCallback(async () => {
    if (!shareText) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Could not copy the score card. Select the text and copy it manually.");
    }
  }, [shareText]);

  const shareCard = useCallback(async () => {
    if (!shareText) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "BISE Paper Grader score card",
          text: shareText,
        });
        return;
      } catch {
        // Fall through to copy.
      }
    }
    await copyShare();
  }, [copyShare, shareText]);

  const printTopper = useCallback(() => {
    if (!isPro) {
      setError("Printable Topper Format sheets are included with AI Tutor Pro.");
      return;
    }
    window.print();
  }, [isPro]);

  return (
    <div
      className="w-full bg-[#f7f9fb] text-[#0F172A] pb-24 dark:bg-black dark:text-white"
      onDragOver={(event) => {
        event.preventDefault();
        setDropActive(true);
      }}
      onDragLeave={() => setDropActive(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDropActive(false);
        const file = fileFromDrop(event.nativeEvent);
        if (file) void attachFile(file);
      }}
    >
      {dropActive && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-[#0F172A]/55">
          <div className="rounded-2xl border border-[#00D2B4]/50 bg-white px-5 py-4 text-center shadow-xl">
            <p className="text-sm font-extrabold text-[#0F172A]">Drop the answer-sheet photo</p>
            <p className="mt-1 text-xs text-slate-500">JPEG, PNG, or WebP</p>
          </div>
        </div>
      )}

      <section className="no-print border-b border-slate-200/70 bg-[#f7f9fb] px-6 pt-10 pb-10 dark:border-[#1F1F1F] dark:bg-black">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500">
            <Link href="/academy" className="hover:text-[#0F172A] dark:hover:text-white">
              STEM Academy
            </Link>
            <span>/</span>
            <span className="font-bold text-[#0F172A] dark:text-white">Paper Grader</span>
          </div>
          <h1 className="max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
            Handwritten answer-sheet{" "}
            <span className="font-serif italic font-normal text-[#00D2B4]">presentation grader.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Snap your Matric or FSc working. A strict Punjab BISE or FBISE checker marks headings,
            SI units, diagrams, and neatness, then rewrites the same answer in Topper Format.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        {error && (
          <div className="no-print rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200">
            {error}
          </div>
        )}

        <div className="no-print rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-[#1F1F1F] dark:bg-[#0A0A0A]">
          <div className="grid gap-4 lg:grid-cols-2">
            <SelectorGroup
              label="Board"
              options={BOARD_OPTIONS.map((item) => ({ id: item.id, label: item.label }))}
              value={board}
              onChange={(value) => setBoard(value as PaperGraderBoard)}
            />
            <SelectorGroup
              label="Question type"
              options={QUESTION_TYPE_OPTIONS.map((item) => ({ id: item.id, label: item.label }))}
              value={questionType}
              onChange={(value) => {
                const next = value as PaperGraderQuestionType;
                setQuestionType(next);
                setMarks(defaultMarksForType(next));
              }}
            />
            <SelectorGroup
              label="Marks"
              options={markOptions.map((item) => ({
                id: String(item),
                label: item === 8 ? "8 Marks · Pro deep rubric" : `${item} Marks`,
              }))}
              value={String(marks)}
              onChange={(value) => setMarks(Number(value))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectorGroup
                label="Class"
                options={GRADE_OPTIONS.map((item) => ({ id: item.id, label: item.label }))}
                value={grade}
                onChange={(value) => setGrade(value as PaperGraderGrade)}
              />
              <SelectorGroup
                label="Subject"
                options={SUBJECT_OPTIONS.map((item) => ({ id: item.id, label: item.label }))}
                value={subject}
                onChange={(value) => setSubject(value as PaperGraderSubject)}
              />
            </div>
          </div>

          <label className="mt-4 block">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
              Optional question prompt
            </span>
            <textarea
              value={questionPrompt}
              onChange={(event) => setQuestionPrompt(event.target.value)}
              rows={3}
              placeholder="Paste the question if the photo only shows your written answer."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#00D2B4] dark:border-[#2A2A2A] dark:bg-[#121212] dark:text-white"
            />
          </label>
        </div>

        <div className="no-print rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-[#1F1F1F] dark:bg-[#0A0A0A]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-bold text-white dark:bg-white dark:text-slate-950"
            >
              <Camera className="h-3.5 w-3.5 text-[#00D2B4]" />
              Snap photo
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] dark:border-[#2A2A2A] dark:bg-[#121212] dark:text-white"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#00A890]" />
              Upload JPEG / PNG / WebP
            </button>
            <button
              type="button"
              onClick={() => void loadSample()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#00D2B4] px-3.5 py-2 text-xs font-extrabold text-[#0F172A]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Try sample handwritten sheet
            </button>
          </div>

          <input
            ref={cameraInputRef}
            type="file"
            accept={CHAT_IMAGE_ACCEPT}
            capture="environment"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void attachFile(file);
              event.target.value = "";
            }}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept={CHAT_IMAGE_ACCEPT}
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void attachFile(file);
              event.target.value = "";
            }}
          />

          <p className="mt-3 text-[11px] font-mono text-slate-400">
            Photos are compressed in the browser before upload. Drop an image or paste with Ctrl+V.
          </p>
          {isPreparing && <p className="mt-2 text-xs font-medium text-slate-500">Preparing photo…</p>}
          {photoError && <p className="mt-2 text-xs font-medium text-rose-600">{photoError}</p>}

          {attachment && (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={attachment.previewUrl}
                alt="Handwritten answer sheet preview"
                className="h-40 w-32 rounded-xl border border-slate-200 object-cover dark:border-[#2A2A2A]"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">
                  {usingSample ? "Sample handwritten numerical ready" : "Answer sheet ready to grade"}
                </p>
                <p className="mt-1 text-[11px] font-mono text-slate-500">
                  {Math.max(1, Math.round(attachment.byteSize / 1024))} KB · {attachment.width}×
                  {attachment.height} · compressed preview
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAttachment(null);
                    setUsingSample(false);
                  }}
                  className="mt-2 text-xs font-bold text-rose-600"
                >
                  Remove photo
                </button>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={grading || isPreparing}
              onClick={() => void gradeSheet(false)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60 dark:bg-white dark:text-slate-950"
            >
              {grading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4 text-[#00D2B4]" />}
              Grade my handwritten sheet
            </button>
            <button
              type="button"
              disabled={grading}
              onClick={() => {
                void (async () => {
                  if (!usingSample) await loadSample();
                  await gradeSheet(true);
                })();
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold dark:border-[#2A2A2A] dark:bg-[#121212]"
            >
              Grade sample demo
            </button>
            <span className="text-[11px] font-mono text-slate-500">
              {isPro
                ? "AI Tutor Pro · unlimited photo gradings"
                : `${remaining} of ${FREE_PAPER_GRADES} free photo gradings left · sample demos unlimited`}
            </span>
          </div>

          {!isPro && (
            <div className="mt-4 rounded-xl border border-[#00D2B4]/30 bg-[#E6FAF7] px-4 py-3 text-sm text-[#0F172A] dark:bg-[#00D2B4]/10 dark:text-white">
              Free tier includes {FREE_PAPER_GRADES} live handwritten gradings and unlimited sample
              demos. AI Tutor Pro unlocks unlimited photo checks, 8-mark deep rubric reviews, and
              printable Topper Format sheets.{" "}
              <Link href="/pricing" className="font-bold text-[#0F766E] dark:text-[#00D2B4]">
                View Pro plans →
              </Link>
              {!signedIn && (
                <>
                  {" "}
                  <Link href="/login" className="font-bold">
                    Sign in
                  </Link>
                </>
              )}
            </div>
          )}
        </div>

        {result && (
          <div className="space-y-6">
            <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#1F1F1F] dark:bg-[#0A0A0A]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    Shareable before / after score card
                  </p>
                  <div className="mt-3 flex flex-wrap items-end gap-3">
                    <div>
                      <p className="text-[11px] font-mono uppercase text-slate-500">Your draft score</p>
                      <p className="text-3xl font-black">{result.scoreLabel}</p>
                    </div>
                    <span className="pb-1 text-2xl font-black text-[#00D2B4]">→</span>
                    <div>
                      <p className="text-[11px] font-mono uppercase text-slate-500">
                        Topper format score
                      </p>
                      <p className="text-3xl font-black text-[#00A890]">{result.potentialLabel}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {source === "demo"
                      ? "Sample demo · unlimited"
                      : source === "fallback"
                        ? "Presentation rubric fallback"
                        : "Live Gemini vision grade"}
                    {" · "}
                    Estimated board score {formatScore(result.estimatedScore, result.maxScore)} vs
                    potential {formatScore(result.potentialScore, result.maxScore)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void copyShare()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-[#2A2A2A]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy score card"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void shareCard()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3 py-2 text-xs font-bold text-white dark:bg-white dark:text-slate-950"
                  >
                    <Share2 className="h-3.5 w-3.5 text-[#00D2B4]" />
                    Share
                  </button>
                </div>
              </div>
            </div>

            <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#1F1F1F] dark:bg-[#0A0A0A]">
              <h2 className="text-lg font-black">Exact mark deductions</h2>
              <p className="mt-1 text-sm text-slate-500">
                Itemized like a Punjab BISE / FBISE checker: structure, units, headings, diagrams,
                and presentation.
              </p>
              <ul className="mt-4 space-y-2">
                {result.deductions.map((item) => (
                  <li
                    key={item.id}
                    className={`rounded-xl border px-3 py-2.5 ${severityClass(item.severity)}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-bold">{item.category}</p>
                      <span className="shrink-0 font-mono text-xs font-black">
                        {item.marksLost > 0 ? `−${item.marksLost}` : "No deduction"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#1F1F1F] dark:bg-[#0A0A0A]">
                <h2 className="text-lg font-black">Your draft</h2>
                <p className="mt-1 text-xs text-slate-500">{result.questionIdentified}</p>
                <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 font-serif text-sm leading-relaxed dark:bg-[#121212]">
                  {result.transcription}
                </pre>
              </div>
              <div className="topper-print-sheet rounded-2xl border border-[#00D2B4]/40 bg-white p-5 shadow-sm dark:border-[#00D2B4]/30 dark:bg-[#0A0A0A]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black">Topper Format rewrite</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Same answer, board-ready headings, units, and boxed Result.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={printTopper}
                    className="no-print inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-[#2A2A2A]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    {isPro ? "Print sheet" : "Print · Pro"}
                  </button>
                </div>
                <div
                  className="topper-rewrite mt-3 max-w-none text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: parseMathMarkdown(result.topperRewrite) }}
                />
              </div>
            </div>

            {result.examinerNotes.length > 0 && (
              <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#1F1F1F] dark:bg-[#0A0A0A]">
                <h2 className="text-lg font-black">Examiner notes</h2>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                  {result.examinerNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SelectorGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ id: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {options.map((option) => {
          const selected = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              aria-pressed={selected}
              className={`min-h-9 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                selected
                  ? "bg-[#0F172A] text-[#00D2B4] dark:bg-[#202020]"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-[#161616] dark:text-slate-300"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
