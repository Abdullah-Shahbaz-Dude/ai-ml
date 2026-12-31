"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Camera, ChevronDown, Filter, Plus, RotateCcw } from "lucide-react";
import Link from "next/link";
import DashboardToolHeading from "@/components/dashboard/DashboardToolHeading";
import { classMatches, boardMatches, type StudyScope } from "@/lib/dashboard/toolRoutes";
import {
  BOARD_OPTIONS,
  CLASS_LEVELS,
  ERROR_TYPES,
  FREE_MISTAKE_LIMIT,
  SUBJECT_OPTIONS,
  applyReviewResult,
  buildMistakeAnalytics,
  canAddMistake,
  countSavedMistakes,
  deleteMistake,
  getVisibleMistakes,
  loadMistakeBankMeta,
  loadMistakes,
  logMistake,
  pickDrillQueue,
  recordDrillCompletion,
  saveMistakeBankMeta,
  updateMistake,
  type ErrorType,
  type MistakeBankMeta,
  type MistakeRecord,
} from "@/lib/mistakeBank";
import { FEATURE_AI_TUTOR_PRO } from "@/lib/billing/plans";
import { prepareChatImage } from "@/lib/ai/imageClient";
import type { PreparedChatImage } from "@/lib/ai/photoDoubt";
import { MAX_MISTAKE_PHOTO_BYTES, MISTAKE_PHOTO_ACCEPT, saveMistakePhoto, loadMistakePhoto, removeMistakePhoto } from "@/lib/mistakePhotoStore";

type SelectedMistakePhoto = { file: File; prepared: PreparedChatImage };

function OriginalMistakePhoto({ owner, attachmentId }: { owner: string; attachmentId: string }) {
  const [url, setUrl] = useState("");
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let active = true;
    let objectUrl = "";
    loadMistakePhoto(owner, attachmentId).then((blob) => {
      if (!active) return;
      if (!blob) { setMissing(true); return; }
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }).catch(() => { if (active) setMissing(true); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [owner, attachmentId]);
  if (missing) return <p className="mt-2 text-xs text-slate-500">Original photo is not available on this browser/account.</p>;
  if (!url) return null;
  return <details className="mt-3 rounded-xl border border-slate-200 p-2 dark:border-slate-700">
    <summary className="cursor-pointer text-xs font-bold text-teal-700 dark:text-teal-300">View original photo</summary>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={url} alt="Original mistake paper" className="mt-2 max-h-[480px] w-full rounded-lg object-contain" />
    <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-bold text-teal-700 dark:text-teal-300">Open full-size photo ↗</a>
  </details>;
}

type SessionPayload = {
  user: { id: string } | null;
  entitlements: { isPaid?: boolean; features?: string[] } | null;
};

type DrillState = {
  queue: MistakeRecord[];
  index: number;
  attempt: string;
  revealed: boolean;
  lastCorrect: boolean | null;
  correctCount: number;
};

const EMPTY_FORM = {
  question: "",
  topic: "",
  subject: "Physics",
  classLevel: "9th",
  board: "FBISE",
  wrongAnswer: "",
  correctAnswer: "",
  explanation: "",
  errorType: "Concept Gap" as ErrorType,
};

function statusClass(status: MistakeRecord["status"]): string {
  if (status === "Mastered") return "bg-emerald-50 text-emerald-800 border-emerald-200";
  if (status === "Improving") return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-rose-50 text-rose-800 border-rose-200";
}

function BarList({
  rows,
  empty,
}: {
  rows: Array<{ label: string; count: number }>;
  empty: string;
}) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  if (rows.length === 0) {
    return <p className="text-sm text-slate-500">{empty}</p>;
  }
  return (
    <div className="space-y-2.5">
      {rows.slice(0, 8).map((row) => (
        <div key={row.label}>
          <div className="mb-1 flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-700">{row.label}</span>
            <span className="font-mono text-slate-400">{row.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#00D2B4]"
              style={{ width: `${Math.max(8, (row.count / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MistakeBankClient({scope}: {scope?:StudyScope} = {}) {
  const scopedForm = {...EMPTY_FORM,...(scope ? {classLevel:scope.grade,board:scope.board === "fbise" ? "FBISE" : "Punjab BISE"} : {})};
  const [ready, setReady] = useState(false);
  const [allMistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [meta, setMeta] = useState<MistakeBankMeta>({
    demoMode: true,
    drillStreak: 0,
    lastDrillDate: null,
    totalDrillsCompleted: 0,
  });
  const [isPro, setIsPro] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [photoOwner, setPhotoOwner] = useState<string | null>(null);
  const [photo, setPhoto] = useState<SelectedMistakePhoto | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(scopedForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [entryMode, setEntryMode] = useState<"text" | "photo">("text");
  const [confirmRemove,setConfirmRemove] = useState<string | null>(null);
  const addPanel = useRef<HTMLFormElement>(null);
  const [filterSubject, setFilterSubject] = useState("all");
  const [filterError, setFilterError] = useState("all");
  const [drill, setDrill] = useState<DrillState | null>(null);
  const [plan, setPlan] = useState<string | null>(null);
  const [planSource, setPlanSource] = useState<string | null>(null);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnoseError, setDiagnoseError] = useState<string | null>(null);

  function refreshFromStorage() {
    const nextMeta = loadMistakeBankMeta();
    setMeta(nextMeta);
    setMistakes(getVisibleMistakes({includeDemo: !scope}));
  }

  useEffect(() => {
    refreshFromStorage();
    setReady(true);
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data: SessionPayload) => {
        setSignedIn(Boolean(data?.user));
        setPhotoOwner(data?.user?.id || "guest");
        const features = data?.entitlements?.features ?? [];
        setIsPro(Boolean(data?.entitlements?.isPaid) || features.includes(FEATURE_AI_TUTOR_PRO));
      })
      .catch(() => {
        setSignedIn(false);
        setPhotoOwner("guest");
        setIsPro(false);
      });
  }, []);

  const mistakes = useMemo(() => scope ? allMistakes.filter(item => classMatches(item.classLevel,scope.grade) && boardMatches(item.board,scope.board)) : allMistakes,[allMistakes,scope]);
  const analytics = useMemo(() => buildMistakeAnalytics(mistakes), [mistakes]);
  const savedCount = ready ? countSavedMistakes() : 0;
  const showingDemo = !scope && meta.demoMode && savedCount === 0;
  const reviewAvailable = pickDrillQueue(mistakes, 8).length > 0;
  const atFreeLimit = !isPro && savedCount >= FREE_MISTAKE_LIMIT;

  const filtered = useMemo(() => {
    return mistakes.filter((item) => {
      if (filterSubject !== "all" && item.subject !== filterSubject) return false;
      if (filterError !== "all" && item.errorType !== filterError) return false;
      return true;
    });
  }, [mistakes, filterSubject, filterError]);

  useEffect(() => {
    if (scope && addOpen) addPanel.current?.querySelector<HTMLTextAreaElement>("textarea[data-mistake-question]")?.focus({preventScroll:true});
  }, [addOpen, scope]);

  function handleToggleDemo() {
    const next = { ...meta, demoMode: !meta.demoMode };
    saveMistakeBankMeta(next);
    setMeta(next);
    setMistakes(getVisibleMistakes());
    setNotice(next.demoMode ? "Demo mistakes are visible again." : "Demo mode is off. Add your own mistakes or sit a quiz.");
  }

  async function choosePhoto(file?: File) {
    setPhotoError(null);
    setExtractedText("");
    setPhoto(null);
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > MAX_MISTAKE_PHOTO_BYTES) {
      setPhotoError("Choose a JPEG, PNG or WebP photo up to 12 MB.");
      return;
    }
    setPhotoBusy(true);
    try {
      const prepared = await prepareChatImage(file);
      setPhoto({ file, prepared });
    } catch (error) { setPhotoError(error instanceof Error ? error.message : "Could not read the photo."); }
    finally { setPhotoBusy(false); }
  }

  async function extractPhotoText() {
    if (!photo || extracting) return;
    setPhotoError(null); setExtracting(true); setExtractedText("");
    try {
      const res = await fetch("/api/mistakes/extract", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: { mimeType: photo.prepared.mimeType, data: photo.prepared.data } }),
      });
      const data = await res.json();
      if (!res.ok || typeof data.text !== "string") throw new Error(data.error || "Text extraction failed.");
      const text = data.text.trim();
      if (form.question.trim()) setExtractedText(text);
      else setForm((prev) => ({ ...prev, question: text }));
      setNotice("Text extracted. Check the wording and formulas before saving.");
    } catch (error) { setPhotoError(error instanceof Error ? error.message : "Text extraction failed."); }
    finally { setExtracting(false); }
  }

  async function handleAdd(event: FormEvent) {
    event.preventDefault();
    if (saving || photoBusy || extracting) return;
    setFormError(null);
    if (!canAddMistake(isPro)) {
      setFormError(`Free Mistake Bank holds ${FREE_MISTAKE_LIMIT} mistakes. Upgrade to Pro for unlimited capacity.`);
      return;
    }
    if (!form.question.trim() && !photo) { setFormError("Enter a question or attach a photo."); return; }
    if (photo && !photoOwner) { setFormError("Wait for your account to load before saving the photo."); return; }
    setSaving(true);
    let attachmentId: string | undefined;
    try {
      if (photo && photoOwner) {
        attachmentId = crypto.randomUUID();
        await saveMistakePhoto(photoOwner, attachmentId, photo.file);
      }
      const result = logMistake(
        {
          question: form.question.trim() || form.topic.trim() || "Photo of a mistake",
          topic: form.topic || form.question || "Photo mistake",
          subject: form.subject,
          classLevel: scope?.grade ?? form.classLevel,
          board: scope ? scopedForm.board : form.board,
          wrongAnswer: form.wrongAnswer,
          correctAnswer: form.correctAnswer,
          explanation: form.explanation,
          errorType: form.errorType,
          source: "manual",
          attachmentId,
        },
        { isPro },
      );
      if (!result.ok) throw new Error(result.message);
      if (!loadMistakes().some((item) => item.id === result.mistake.id)) throw new Error("Mistake storage is full or unavailable.");
      setForm(scopedForm); setPhoto(null); setExtractedText(""); setPhotoError(null);
      setNotice("Mistake saved. It is due for review today.");
      if (scope) { setAddOpen(false); setEntryMode("text"); setFilterSubject("all"); setFilterError("all"); }
      refreshFromStorage();
    } catch (error) {
      if (attachmentId && photoOwner) await removeMistakePhoto(photoOwner, attachmentId).catch(() => {});
      setFormError(error instanceof Error ? error.message : "Could not save this mistake.");
    } finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (showingDemo) return;
    const entry = allMistakes.find((item) => item.id === id);
    try {
      if (entry?.attachmentId && photoOwner) await removeMistakePhoto(photoOwner, entry.attachmentId);
      deleteMistake(id);
      setConfirmRemove(null);
      refreshFromStorage();
    } catch { setNotice("Could not remove the saved photo. Try again."); }
  }

  function startDrill() {
    const queue = pickDrillQueue(mistakes, 8);
    if (queue.length === 0) {
      setNotice(scope ? "No mistakes to review yet. Add a mistake or return when your next review is due." : "No due or unmastered mistakes yet. Add a mistake or turn demo mode on.");
      return;
    }
    if (scope) setAddOpen(false);
    setDrill({
      queue,
      index: 0,
      attempt: "",
      revealed: false,
      lastCorrect: null,
      correctCount: 0,
    });
  }

  function revealDrill() {
    if (!drill) return;
    setDrill({ ...drill, revealed: true });
  }

  function gradeDrill(correct: boolean) {
    if (!drill) return;
    const current = drill.queue[drill.index];
    if (!current.isDemo) {
      const updated = applyReviewResult(current, correct);
      updateMistake(current.id, updated);
    }
    const nextIndex = drill.index + 1;
    const correctCount = drill.correctCount + (correct ? 1 : 0);
    if (nextIndex >= drill.queue.length) {
      const demoOnly = drill.queue.every((item) => item.isDemo);
      if (!demoOnly) {
        const nextMeta = recordDrillCompletion(loadMistakeBankMeta());
        saveMistakeBankMeta(nextMeta);
        setMeta(nextMeta);
        setNotice(`Drill complete: ${correctCount}/${drill.queue.length} recalled. Streak ${nextMeta.drillStreak} day${nextMeta.drillStreak === 1 ? "" : "s"}.`);
      } else {
        setNotice(`Demo drill complete: ${correctCount}/${drill.queue.length} recalled. Add your own mistakes to start a saved streak.`);
      }
      setDrill(null);
      refreshFromStorage();
      return;
    }
    setDrill({
      queue: drill.queue.map((item, idx) => (idx === drill.index && !item.isDemo ? applyReviewResult(item, correct) : item)),
      index: nextIndex,
      attempt: "",
      revealed: false,
      lastCorrect: correct,
      correctCount,
    });
    refreshFromStorage();
  }

  async function requestDiagnosis() {
    setDiagnoseError(null);
    setPlan(null);
    if (!isPro) {
      setDiagnoseError("AI 7-day error-pattern diagnosis is a Pro feature.");
      return;
    }
    const personal = loadMistakes().filter((item) => !item.isDemo && (!scope || (classMatches(item.classLevel,scope.grade) && boardMatches(item.board,scope.board))));
    const payload = (personal.length > 0 ? personal : mistakes).slice(0, 20);
    if (payload.length === 0) {
      setDiagnoseError("Save a few mistakes first so the plan can see a pattern.");
      return;
    }
    setDiagnosing(true);
    try {
      const res = await fetch("/api/mistakes/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mistakes: payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Unable to build the fix plan.");
      setPlan(data.plan);
      setPlanSource(data.source === "gemini" ? `Gemini ${data.model ?? ""}`.trim() : "Local fallback plan");
    } catch (error) {
      setDiagnoseError(error instanceof Error ? error.message : "Diagnosis failed.");
    } finally {
      setDiagnosing(false);
    }
  }

  const currentDrill = drill?.queue[drill.index] ?? null;

  const questionField = (<label className="sm:col-span-2 text-xs font-bold text-slate-600">
                Question / topic prompt
                <textarea
                  data-mistake-question
                  required={!photo}
                  disabled={extracting || saving}
                  value={form.question}
                  onChange={(event) => setForm({ ...form, question: event.target.value })}
                  rows={3}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
                />
              </label>);
  const topicField = (<label className="text-xs font-bold text-slate-600">
                Chapter / topic
                <input
                  value={form.topic}
                  onChange={(event) => setForm({ ...form, topic: event.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
                />
              </label>);
  const errorField = (<label className="text-xs font-bold text-slate-600">
                Error type
                <select
                  value={form.errorType}
                  onChange={(event) => setForm({ ...form, errorType: event.target.value as ErrorType })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
                >
                  {ERROR_TYPES.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </label>);
  const subjectField = (<label className="text-xs font-bold text-slate-600">
                Subject
                <select
                  value={form.subject}
                  onChange={(event) => setForm({ ...form, subject: event.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
                >
                  {SUBJECT_OPTIONS.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </label>);
  const classField = (<label className="text-xs font-bold text-slate-600">
                Class
                <select
                  value={form.classLevel}
                  onChange={(event) => setForm({ ...form, classLevel: event.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
                >
                  {CLASS_LEVELS.filter(level => !scope || level === scope.grade).map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </label>);
  const boardField = (<label className="text-xs font-bold text-slate-600">
                Board
                <select
                  value={form.board}
                  onChange={(event) => setForm({ ...form, board: event.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
                >
                  {BOARD_OPTIONS.filter(board => !scope || boardMatches(board,scope.board)).map((board) => (
                    <option key={board} value={board}>
                      {board}
                    </option>
                  ))}
                </select>
              </label>);
  const wrongField = (<label className="text-xs font-bold text-slate-600">
                Your wrong answer
                <input
                  value={form.wrongAnswer}
                  onChange={(event) => setForm({ ...form, wrongAnswer: event.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
                />
              </label>);
  const correctField = (<label className="sm:col-span-2 text-xs font-bold text-slate-600">
                Correct answer / explanation
                <textarea
                  value={form.correctAnswer}
                  onChange={(event) => setForm({ ...form, correctAnswer: event.target.value })}
                  rows={2}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
                />
              </label>);
  const explanationField = (<label className="sm:col-span-2 text-xs font-bold text-slate-600">
                Why the mark was lost
                <textarea
                  value={form.explanation}
                  onChange={(event) => setForm({ ...form, explanation: event.target.value })}
                  rows={2}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
                />
              </label>);
  const photoPanel = (<div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-4 dark:border-slate-600">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">Attach a photo of your mistake
                <input type="file" accept={MISTAKE_PHOTO_ACCEPT} disabled={photoBusy || extracting || saving}
                  onChange={(event) => { void choosePhoto(event.target.files?.[0]); event.target.value = ""; }}
                  className="mt-2 block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:font-bold file:text-teal-800" />
              </label>
              <p className="mt-2 text-xs text-slate-500">JPEG, PNG or WebP up to 12 MB. Original stays on this browser, not synced. Extract Text sends a compressed copy to Gemini; crop out personal information first.</p>
              {photoBusy && <p className="mt-2 text-xs text-slate-500" role="status">Preparing photo…</p>}
              {photo && <div className="mt-3 flex flex-wrap items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.prepared.previewUrl} alt="Selected mistake photo" className="max-h-32 max-w-full rounded-lg border border-slate-200 object-contain" />
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={extracting || saving} onClick={extractPhotoText} className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 disabled:opacity-50" >{extracting ? "Extracting…" : "Extract text"}</button>
                  <button type="button" disabled={extracting || saving} onClick={() => { setPhoto(null); setExtractedText(""); setPhotoError(null); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">Remove photo</button>
                </div>
              </div>}
              {extractedText && <div className="mt-3 space-y-2"><label className="block text-xs font-bold">Extracted text<textarea value={extractedText} onChange={(e) => setExtractedText(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label><button type="button" onClick={() => { setForm((prev) => ({ ...prev, question: extractedText })); setExtractedText(""); }} className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800">Use extracted text as question</button></div>}
              {photoError && <p role="alert" className="mt-2 text-xs font-semibold text-rose-600">{photoError}</p>}
            </div>);
  const addForm = (
    <form ref={addPanel} onSubmit={handleAdd} className={scope ? "rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]" : "rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={scope ? "text-lg font-black tracking-tight" : "text-xl font-black"}>Add a mistake</h2>
        {scope && <button type="button" disabled={saving || extracting || photoBusy} onClick={()=>setAddOpen(false)} className="text-sm font-bold text-slate-600 hover:text-teal-700 dark:text-slate-300">Cancel</button>}
      </div>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Log a past-paper slip, numerical, or short-question miss. Auto-capture also runs after wrong MCQs.</p>
      {scope ? <>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="How to add your mistake">
          <button type="button" onClick={()=>setEntryMode("text")} aria-pressed={entryMode==="text"} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold ${entryMode==="text" ? "border-teal-500 bg-[#e0f7f3] text-[#0f766e] dark:bg-[#1c3732] dark:text-[#00D2B4]" : "border-slate-200 dark:border-neutral-700"}`}><BookOpen size={16} aria-hidden/>Type question</button>
          <button type="button" onClick={()=>setEntryMode("photo")} aria-pressed={entryMode==="photo"} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold ${entryMode==="photo" ? "border-teal-500 bg-[#e0f7f3] text-[#0f766e] dark:bg-[#1c3732] dark:text-[#00D2B4]" : "border-slate-200 dark:border-neutral-700"}`}><Camera size={16} aria-hidden/>Attach photo</button>
        </div>
        {(entryMode==="photo" || photo || photoBusy || photoError) && photoPanel}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {questionField}
          {subjectField}
          <p className="self-end rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600 dark:border-neutral-700 dark:text-slate-400">Class {scope.grade.replace("th","")} · {scope.board==="fbise"?"FBISE":"Punjab BISE"}</p>
          {correctField}
        </div>
        <details className="mt-4 rounded-lg border border-slate-200 p-3 dark:border-neutral-800">
          <summary className="cursor-pointer text-sm font-bold">More details (optional)</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">{topicField}{errorField}{wrongField}{explanationField}</div>
        </details>
      </> : <>
        {photoPanel}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{questionField}{topicField}{errorField}{subjectField}{classField}{boardField}{wrongField}{correctField}{explanationField}</div>
      </>}
            {formError && <p className="mt-3 text-sm font-semibold text-rose-700">{formError}</p>}
            {atFreeLimit && (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                Free tier is full at {FREE_MISTAKE_LIMIT} mistakes.{" "}
                <Link href="/pricing" className="font-bold underline">
                  Upgrade to AI Tutor Pro
                </Link>{" "}
                for unlimited capacity.
              </p>
            )}
            <button
              type="submit"
              disabled={atFreeLimit || saving || photoBusy || extracting}
              className="mt-4 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save to Mistake Bank"}
            </button>

    </form>
  );

  const insightCards = (<aside className={scope ? "space-y-4" : "lg:col-span-5 space-y-6"}>
          <div className={scope ? "rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]" : "rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"}>
            <h2 className="text-xl font-black">Weak-topic breakdown</h2>
            <p className="mt-1 text-sm text-slate-600">See why marks are leaking: subject, chapter, and error type.</p>
            <div className="mt-5 space-y-6">
              <div>
                <h3 className="mb-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-400">By subject</h3>
                <BarList rows={analytics.bySubject} empty="No subject pattern yet." />
              </div>
              <div>
                <h3 className="mb-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-400">By chapter</h3>
                <BarList rows={analytics.byChapter} empty="No chapter pattern yet." />
              </div>
              <div>
                <h3 className="mb-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-400">By error type</h3>
                <BarList rows={analytics.byErrorType} empty="No error-type pattern yet." />
              </div>
            </div>
          </div>

          <div className={scope ? "rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]" : "rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black">Cross-subject heatmap</h2>
              {!isPro && (
                <span className="rounded-full bg-[#0F172A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#00D2B4]">
                  Pro
                </span>
              )}
            </div>
            {isPro ? (
              <div className="mt-4 grid grid-cols-2 gap-2">
                {analytics.heatmap.slice(0, 12).map((cell) => (
                  <div
                    key={`${cell.subject}-${cell.chapter}`}
                    className="rounded-xl border border-slate-200 p-3"
                    style={{ backgroundColor: `rgba(0, 210, 180, ${Math.min(0.45, 0.08 + cell.count * 0.08)})` }}
                  >
                    <p className="text-[10px] font-mono uppercase text-slate-500">{cell.subject}</p>
                    <p className="text-xs font-bold">{cell.chapter}</p>
                    <p className="mt-1 text-lg font-black">{cell.count}</p>
                  </div>
                ))}
                {analytics.heatmap.length === 0 && <p className="text-sm text-slate-500">No heatmap cells yet.</p>}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Automatic cross-subject weak-topic heatmaps unlock with AI Tutor Pro.{" "}
                <Link href="/pricing" className="font-bold underline">
                  View pricing
                </Link>
              </div>
            )}
          </div>

          <div className={scope ? "rounded-xl border border-[#00D2B4]/40 bg-[#0F172A] p-5 text-white" : "rounded-3xl border border-[#00D2B4]/40 bg-[#0F172A] p-6 text-white shadow-lg"}>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#00D2B4]">Pro diagnosis</p>
            <h2 className="mt-2 text-xl font-black">AI 7-day error-pattern fix plan</h2>
            <p className="mt-2 text-sm text-slate-300">
              Gemini reads your top mistakes and writes a board-exam repair plan. If the model is unavailable, a local
              fallback plan is returned.
            </p>
            {isPro ? (
              <button
                type="button"
                onClick={requestDiagnosis}
                disabled={diagnosing}
                className="mt-4 rounded-xl bg-[#00D2B4] px-4 py-2.5 text-sm font-black text-[#0F172A] disabled:opacity-70"
              >
                {diagnosing ? "Diagnosing…" : "Generate 7-day fix plan"}
              </button>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-slate-300">
                  {signedIn
                    ? "Your account is on the free plan. Upgrade to generate the AI fix plan."
                    : "Sign in, then upgrade to AI Tutor Pro to generate the AI fix plan."}
                </p>
                <Link
                  href="/pricing"
                  className="inline-flex rounded-xl bg-[#00D2B4] px-4 py-2.5 text-sm font-black text-[#0F172A]"
                >
                  Upgrade to Pro
                </Link>
              </div>
            )}
            {diagnoseError && <p className="mt-3 text-sm text-rose-300">{diagnoseError}</p>}
            {plan && (
              <div className="mt-4 rounded-2xl bg-white/5 p-4 text-sm leading-relaxed text-slate-100 whitespace-pre-wrap">
                {planSource && <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#00D2B4]">{planSource}</p>}
                {plan}
              </div>
            )}
          </div>
        </aside>);

  return (
    <div className={scope ? "w-full" : "w-full bg-[#f7f9fb] pb-24 text-[#0F172A]"}>
      <section className={scope?"mb-5":"border-b border-slate-200/70 px-6 pt-10 pb-10"}>
        <div className={scope?"":"mx-auto max-w-7xl"}>
          {scope ? <DashboardToolHeading title="Mistake Bank" description="Keep your mistakes in one place, and review them when they are due." actions={<>
            <button type="button" onClick={()=>{setAddOpen(true);setEntryMode("text");}} className="inline-flex items-center gap-2 rounded-xl bg-[#00D2B4] px-4 py-2.5 text-sm font-bold text-[#0F172A] focus-visible:outline-2 focus-visible:outline-teal-600"><Plus size={17} aria-hidden/>Add mistake</button>
            <button type="button" onClick={startDrill} disabled={!ready || !reviewAvailable || !!drill} className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-teal-600"><RotateCcw size={16} aria-hidden/>{analytics.dueToday ? `Review due (${analytics.dueToday})` : "Review mistakes"}</button>
          </>} /> : <>
          <div className="mb-4 flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500">
            <Link href="/academy" className="hover:text-[#0F172A]">
              STEM Academy
            </Link>
            <span>/</span>
            <span className="font-bold text-[#0F172A]">Mistake Bank</span>
          </div>
          <h1 className="max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
            Personal Mistake Bank{" "}
            <span className="font-serif italic font-normal text-[#00D2B4]">and weak-topic tracker.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            Capture every lost mark from FBISE and Punjab BISE practice, tag why it happened, and
            repair it with a 10-minute spaced-repetition drill before the board paper.
          </p></>}
          {!scope && <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startDrill}
              className="rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-bold text-white"
            >
              Fix My Mistakes · 10-minute drill
            </button>
            <button
              type="button"
              onClick={handleToggleDemo}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold"
            >
              {meta.demoMode ? "Hide demo mistakes" : "Show demo mistakes"}
            </button>
            <Link
              href={scope ? "/academy/exam-prep?grade="+scope.grade+"&board="+scope.board : "/academy/exam-prep"}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold"
            >
              Practise board MCQs
            </Link>
          </div>}
        </div>
      </section>

      <div className={scope ? "space-y-4" : "mx-auto grid max-w-7xl gap-6 px-6 pt-8 lg:grid-cols-12"}>
        {scope ? <section aria-label="Mistake Bank summary" className="grid grid-cols-2 gap-3">
          {[["Saved mistakes",String(mistakes.length)],["Due today",String(analytics.dueToday)]].map(([label,value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]"><p className="text-sm font-semibold text-slate-600 dark:text-slate-400">{label}</p><p className="mt-2 text-2xl font-black">{value}</p></div>)}
        </section> : <div className="grid gap-3 sm:grid-cols-2 lg:col-span-12 lg:grid-cols-5">
          {[
            { label: "Saved mistakes", value: showingDemo ? `${mistakes.length} demo` : String(scope ? mistakes.length : savedCount) },
            { label: "Due today", value: String(analytics.dueToday) },
            { label: "Needs review", value: String(analytics.needsReview) },
            { label: "Mastered", value: String(analytics.mastered) },
            { label: "Drill streak", value: `${meta.drillStreak}d` },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">{card.label}</p>
              <p className="mt-1 text-2xl font-black">{card.value}</p>
            </div>
          ))}
        </div>}

        {notice && (
          <div role="status" className="lg:col-span-12 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
            {notice}
          </div>
        )}

        {drill && currentDrill && (
          <section className={scope ? "rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]" : "lg:col-span-12 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
                  Fix My Mistakes drill
                </p>
                <h2 className="mt-1 text-2xl font-black">
                  Card {drill.index + 1} of {drill.queue.length}
                </h2>
              </div>
              <button type="button" onClick={() => setDrill(null)} className="text-xs font-bold text-slate-500">
                Exit drill
              </button>
            </div>
            <p className="mt-4 text-sm font-semibold text-slate-500">
              {currentDrill.subject} · {currentDrill.topic} · {currentDrill.errorType}
            </p>
            <p className="mt-2 text-lg font-bold leading-relaxed">{currentDrill.question}</p>
            {currentDrill.wrongAnswer && (
              <p className="mt-2 text-sm text-rose-700">Last wrong answer: {currentDrill.wrongAnswer}</p>
            )}
            <textarea
              value={drill.attempt}
              onChange={(event) => setDrill({ ...drill, attempt: event.target.value })}
              rows={3}
              placeholder="Write the correct answer or working before revealing the solution."
              className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            {!drill.revealed ? (
              <button
                type="button"
                onClick={revealDrill}
                className="mt-4 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white"
              >
                Reveal solution
              </button>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm">
                  <p className="font-bold text-emerald-800">Correct answer</p>
                  <p className="mt-1">{currentDrill.correctAnswer || "Review the explanation and textbook wording."}</p>
                  {currentDrill.explanation && <p className="mt-2 text-slate-600">{currentDrill.explanation}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => gradeDrill(true)}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    I recalled it
                  </button>
                  <button
                    type="button"
                    onClick={() => gradeDrill(false)}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    Still shaky
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {scope && addOpen && addForm}
        <section className={scope ? "space-y-4" : "lg:col-span-7 space-y-6"}>
          <div className={scope ? "rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]" : "rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black">Saved mistakes</h2>
              <p className="text-xs font-mono text-slate-400">
                {isPro ? "Pro · unlimited" : `Free · ${savedCount}/${FREE_MISTAKE_LIMIT}`}
              </p>
            </div>
            {scope ? (mistakes.length > 0 && <details className="mt-3 rounded-lg border border-slate-200 p-3 dark:border-neutral-800"><summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold [&::-webkit-details-marker]:hidden"><Filter size={15} aria-hidden/>Filter mistakes{filterSubject!=="all" || filterError!=="all" ? " · active" : ""}</summary>            <div className="mt-3 flex flex-wrap gap-2">
              <select
                value={filterSubject}
                onChange={(event) => setFilterSubject(event.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold"
              >
                <option value="all">All subjects</option>
                {SUBJECT_OPTIONS.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
              <select
                value={filterError}
                onChange={(event) => setFilterError(event.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold"
              >
                <option value="all">All error types</option>
                {ERROR_TYPES.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div></details>) :             <div className="mt-4 flex flex-wrap gap-2">
              <select
                value={filterSubject}
                onChange={(event) => setFilterSubject(event.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold"
              >
                <option value="all">All subjects</option>
                {SUBJECT_OPTIONS.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
              <select
                value={filterError}
                onChange={(event) => setFilterError(event.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold"
              >
                <option value="all">All error types</option>
                {ERROR_TYPES.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>}
            <div className="mt-4 space-y-3">
              {scope ? filtered.map(item => <details key={item.id} className="group overflow-hidden rounded-lg border border-slate-200 dark:border-neutral-800">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4 focus-visible:outline-2 focus-visible:outline-[#00D2B4] [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1"><span className="block break-words text-sm font-bold">{item.question}</span><span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{item.subject}{item.topic && item.topic !== item.question ? " · "+item.topic : ""}</span></span>
                  <span className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold ${statusClass(item.status)}`}>{item.status}</span>
                  <ChevronDown size={16} className="shrink-0 text-slate-500 group-open:rotate-180" aria-hidden />
                </summary>
                <div className="space-y-2 border-t border-slate-200 p-4 text-sm dark:border-neutral-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.errorType} · Class {item.classLevel.replace("th","")} · {item.board}</p>
                  {item.wrongAnswer && <p className="text-rose-700 dark:text-rose-300"><strong>Your answer:</strong> {item.wrongAnswer}</p>}
                  {item.correctAnswer && <p className="text-emerald-700 dark:text-emerald-300"><strong>Correct answer:</strong> {item.correctAnswer}</p>}
                  {item.explanation && <p className="text-slate-600 dark:text-slate-400">{item.explanation}</p>}
                  {item.attachmentId && photoOwner && <OriginalMistakePhoto key={photoOwner + item.attachmentId} owner={photoOwner} attachmentId={item.attachmentId} />}
                  {confirmRemove===item.id ? <div className="flex flex-wrap items-center gap-3 pt-2 text-xs"><span>Remove this saved mistake?</span><button type="button" onClick={()=>setConfirmRemove(null)} className="font-bold">Cancel</button><button type="button" onClick={()=>handleDelete(item.id)} className="font-bold text-rose-700 dark:text-rose-300">Confirm remove</button></div> : <button type="button" onClick={()=>setConfirmRemove(item.id)} className="pt-2 text-xs font-bold text-slate-500 hover:text-rose-600">Remove</button>}
                </div>
              </details>) : filtered.map((item) => (
                <article key={item.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${statusClass(item.status)}`}>
                      {item.status}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {item.errorType}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {item.classLevel} · {item.board} · {item.subject}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold">{item.question}</h3>
                  <p className="mt-1 text-xs text-slate-500">{item.topic}</p>
                  {item.wrongAnswer && (
                    <p className="mt-2 text-xs text-rose-700">Wrong: {item.wrongAnswer}</p>
                  )}
                  {item.correctAnswer && (
                    <p className="mt-1 text-xs text-emerald-700">Correct: {item.correctAnswer}</p>
                  )}
                  {item.explanation && <p className="mt-2 text-xs text-slate-600">{item.explanation}</p>}
                  {item.attachmentId && photoOwner && <OriginalMistakePhoto key={photoOwner + item.attachmentId} owner={photoOwner} attachmentId={item.attachmentId} />}
                  {!item.isDemo && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="mt-3 text-[11px] font-bold text-slate-400 hover:text-rose-600"
                    >
                      Remove
                    </button>
                  )}
                </article>
              ))}
              {filtered.length === 0 && (scope ? (
                <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center dark:border-neutral-700">
                  <p className="font-bold">{mistakes.length ? "No mistakes match these filters." : ready ? "No saved mistakes yet." : "Loading your mistakes…"}</p>
                  {!mistakes.length && ready && <><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Add a question or a photo, or let incorrect practice answers be saved automatically.</p><button type="button" onClick={()=>setAddOpen(true)} className="mt-3 text-sm font-bold text-teal-700 dark:text-[#00D2B4]">Add your first mistake →</button></>}
                  {!!mistakes.length && <button type="button" onClick={()=>{setFilterSubject("all");setFilterError("all");}} className="mt-3 text-sm font-bold text-teal-700 dark:text-[#00D2B4]">Clear filters</button>}
                </div>
              ) : <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                  No mistakes match these filters. Add one below, or miss an MCQ in exam prep to auto-capture it.
                </p>)}
            </div>
          </div>

          {!scope && addForm}
        </section>

        {scope ? (
          <details className="rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0d]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 font-bold focus-visible:outline-2 focus-visible:outline-[#00D2B4] [&::-webkit-details-marker]:hidden">
              <span><span className="block text-lg font-black">Insights & advanced tools</span><span className="mt-1 block text-sm font-normal text-slate-500 dark:text-slate-400">Weak topics, mastery, streaks and a personalized fix plan.</span></span><ChevronDown size={20} className="shrink-0" aria-hidden />
            </summary>
            <div className="space-y-4 border-t border-slate-200 p-4 sm:p-5 dark:border-neutral-800">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ["Needs review", String(analytics.needsReview)],
                  ["Mastered", String(analytics.mastered)],
                  ["Drill streak", `${meta.drillStreak}d`],
                ].map(([label,value]) => <div key={label} className="rounded-lg border border-slate-200 p-3 dark:border-neutral-800"><p className="text-sm text-slate-500 dark:text-slate-400">{label}</p><p className="mt-1 text-lg font-black">{value}</p></div>)}
              </div>
              <Link href={"/academy/exam-prep?grade="+scope.grade+"&board="+scope.board} className="inline-flex items-center gap-2 text-sm font-bold text-teal-700 dark:text-[#00D2B4]"><BookOpen size={16} aria-hidden/>Practise board MCQs →</Link>
              {insightCards}
            </div>
          </details>
        ) : insightCards}
      </div>
    </div>
  );
}
