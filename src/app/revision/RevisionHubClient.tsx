"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import AudioRecapPlayer from "./components/AudioRecapPlayer";
import FlashcardStudy from "./components/FlashcardStudy";
import NotesUploader from "./components/NotesUploader";
import {
  ensureDeckReviews,
  getServerDecks,
  getServerReviews,
  loadDecks,
  loadReviews,
  mergeRemoteState,
  saveCardReview,
  subscribeRevisionStorage,
  upsertDeck,
} from "@/lib/revision/storage";
import { PREVIEW_CHAPTER } from "@/lib/revision/types";
import type {
  CardReviewState,
  RevisionCatalog,
  RevisionDeck,
  RevisionStatus,
} from "@/lib/revision/types";

type Mode = "chapter" | "photo";
type StudyTab = "cards" | "audio";

export default function RevisionHubClient() {
  const [catalog, setCatalog] = useState<RevisionCatalog | null>(null);
  const [status, setStatus] = useState<RevisionStatus | null>(null);
  const [mode, setMode] = useState<Mode>("chapter");
  const [grade, setGrade] = useState<string>(PREVIEW_CHAPTER.grade);
  const [subject, setSubject] = useState<string>(PREVIEW_CHAPTER.subject);
  const [chapterId, setChapterId] = useState<string>(PREVIEW_CHAPTER.chapterId);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoTitle, setPhotoTitle] = useState("Class notes");
  const decks = useSyncExternalStore(subscribeRevisionStorage, loadDecks, getServerDecks);
  const reviews = useSyncExternalStore(subscribeRevisionStorage, loadReviews, getServerReviews);
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [tab, setTab] = useState<StudyTab>("cards");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upgradeUrl, setUpgradeUrl] = useState<string | null>(null);
  const [syncNote, setSyncNote] = useState<string | null>(null);

  const isPro = Boolean(status?.isPro);
  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0] ?? null;

  const gradeEntry = catalog?.grades.find((item) => item.id === grade);
  const resolvedSubject =
    gradeEntry?.subjects.some((item) => item.slug === subject)
      ? subject
      : (gradeEntry?.subjects[0]?.slug ?? subject);
  const subjectEntry = gradeEntry?.subjects.find((item) => item.slug === resolvedSubject);
  const chapters = useMemo(() => subjectEntry?.chapters ?? [], [subjectEntry]);
  const resolvedChapterId = chapters.some((chapter) => chapter.id === chapterId)
    ? chapterId
    : (chapters[0]?.id ?? chapterId);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/revision/catalog").then((res) => res.json()),
      fetch("/api/revision/status").then((res) => res.json()),
    ])
      .then(([catalogData, statusData]) => {
        if (cancelled) return;
        setCatalog(catalogData);
        setStatus(statusData);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load the academy chapter list.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const syncIfPro = useCallback(async () => {
    if (!status?.signedIn || !status.isPro) return;
    try {
      const pulled = await fetch("/api/revision/sync", { cache: "no-store" });
      const data = await pulled.json().catch(() => null);
      if (data?.synced) {
        const merged = mergeRemoteState(data.decks ?? [], data.reviews ?? {});
        await fetch("/api/revision/sync", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decks: merged.decks, reviews: merged.reviews }),
        });
        setSyncNote("Synced across devices.");
      } else if (data?.reason === "migration_pending") {
        setSyncNote("Local study is on. Apply the revision Supabase migration to sync devices.");
      }
    } catch {
      setSyncNote("Could not reach sync. Progress is still saved on this device.");
    }
  }, [status]);

  useEffect(() => {
    void syncIfPro();
  }, [syncIfPro]);

  const persistAndPush = useCallback(
    async (nextDecks: RevisionDeck[], nextReviews: Record<string, CardReviewState>) => {
      if (!status?.signedIn || !status.isPro) return;
      try {
        await fetch("/api/revision/sync", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decks: nextDecks, reviews: nextReviews }),
        });
      } catch {
        // Local persistence already succeeded.
      }
    },
    [status],
  );

  async function generateDeck() {
    setBusy(true);
    setError(null);
    setUpgradeUrl(null);
    try {
      const payload =
        mode === "photo"
          ? { mode: "photo", imageDataUrl: photoDataUrl, title: photoTitle }
          : { mode: "chapter", grade, subject: resolvedSubject, chapterId: resolvedChapterId };

      const res = await fetch("/api/revision/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.deck) {
        setUpgradeUrl(typeof data?.upgradeUrl === "string" ? data.upgradeUrl : null);
        throw new Error(data?.error || "Could not generate this revision deck.");
      }

      const deck = data.deck as RevisionDeck;
      const nextDecks = upsertDeck(deck);
      const nextReviews = ensureDeckReviews(deck);
      setActiveDeckId(deck.id);
      setTab("cards");
      await persistAndPush(nextDecks, nextReviews);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setBusy(false);
    }
  }

  function openDeck(deck: RevisionDeck) {
    ensureDeckReviews(deck);
    setActiveDeckId(deck.id);
    setTab("cards");
  }

  function handleRate(review: CardReviewState) {
    const nextReviews = saveCardReview(review);
    void persistAndPush(decks, nextReviews);
  }

  const previewLocked =
    mode === "chapter" &&
    !isPro &&
    !(
      grade === PREVIEW_CHAPTER.grade &&
      resolvedSubject === PREVIEW_CHAPTER.subject &&
      resolvedChapterId === PREVIEW_CHAPTER.chapterId
    );

  const generateDisabled =
    busy ||
    (mode === "photo" && (!photoDataUrl || !isPro)) ||
    (mode === "chapter" && (!resolvedChapterId || previewLocked));

  const selectedChapterTitle = useMemo(
    () => chapters.find((chapter) => chapter.id === resolvedChapterId)?.title ?? "Chapter",
    [chapters, resolvedChapterId],
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0F766E]">
        Board revision hub
      </p>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
        Smart flashcards & 3-minute audio recaps
      </h1>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Pick an academy chapter or photograph class notes. Study with spaced repetition, then listen
        in English, Roman Urdu mix, or Urdu script on the van or before bed.
      </p>

      <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="rounded-full bg-teal-50 px-3 py-1 text-teal-800 dark:bg-[#00D2B4]/15 dark:text-[#00D2B4]">
          Free preview: {PREVIEW_CHAPTER.title}
        </span>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600 dark:bg-[#1a1a1a] dark:text-slate-300">
          {isPro ? "AI Tutor Pro unlocked" : "Photo decks, all chapters, and device sync are Pro"}
        </span>
        {syncNote && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-500 dark:bg-[#1a1a1a]">{syncNote}</span>
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#222] dark:bg-[#0d0d0d]">
          <div className="flex gap-2">
            <ModeButton active={mode === "chapter"} onClick={() => setMode("chapter")}>
              Pick an academy chapter
            </ModeButton>
            <ModeButton active={mode === "photo"} onClick={() => setMode("photo")}>
              Upload class notes photo
            </ModeButton>
          </div>

          {mode === "chapter" ? (
            <div className="mt-5 space-y-3">
              <Select
                label="Grade"
                value={grade}
                onChange={setGrade}
                options={(catalog?.grades ?? []).map((item) => ({ value: item.id, label: item.title }))}
              />
              <Select
                label="Subject"
                value={resolvedSubject}
                onChange={setSubject}
                options={(gradeEntry?.subjects ?? []).map((item) => ({
                  value: item.slug,
                  label: item.title,
                }))}
              />
              <Select
                label="Chapter / unit"
                value={resolvedChapterId}
                onChange={setChapterId}
                options={chapters.map((chapter) => ({
                  value: chapter.id,
                  label: `${chapter.numberLabel} · ${chapter.title}${chapter.preview ? " · Free preview" : ""}`,
                }))}
              />
              {previewLocked && (
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                  {selectedChapterTitle} needs AI Tutor Pro. The free preview is Class 11 Physics Measurements.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Deck title
                <input
                  value={photoTitle}
                  onChange={(event) => setPhotoTitle(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 dark:border-[#333] dark:bg-[#111] dark:text-white"
                />
              </label>
              <NotesUploader
                locked={!isPro}
                disabled={busy}
                onReady={({ dataUrl }) => setPhotoDataUrl(dataUrl)}
              />
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">
              {error}{" "}
              {upgradeUrl && (
                <Link href={upgradeUrl} className="underline">
                  View Pro
                </Link>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={generateDisabled}
            onClick={() => void generateDeck()}
            className="mt-5 w-full rounded-xl bg-[#0F172A] px-4 py-3 text-sm font-black text-white disabled:opacity-40"
          >
            {busy ? "Generating flashcards and recap..." : "Generate 10–15 flashcards + audio recap"}
          </button>
        </section>

        <section className="space-y-4">
          {decks.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {decks.map((deck) => (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => openDeck(deck)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    activeDeck?.id === deck.id
                      ? "bg-[#00D2B4] text-[#0F172A]"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-[#111] dark:text-slate-300 dark:ring-[#333]"
                  }`}
                >
                  {deck.title}
                </button>
              ))}
            </div>
          )}

          {activeDeck ? (
            <>
              <div className="flex gap-2">
                <ModeButton active={tab === "cards"} onClick={() => setTab("cards")}>
                  Flashcards
                </ModeButton>
                <ModeButton active={tab === "audio"} onClick={() => setTab("audio")}>
                  Audio recap
                </ModeButton>
              </div>
              {tab === "cards" ? (
                <FlashcardStudy
                  key={activeDeck.id}
                  deck={activeDeck}
                  reviews={reviews}
                  onRate={handleRate}
                />
              ) : (
                <AudioRecapPlayer title={activeDeck.title} recap={activeDeck.recap} />
              )}
            </>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-8 text-sm text-slate-500 dark:border-[#222] dark:bg-[#0d0d0d]">
              Generate the free preview chapter to start a due-today queue. Progress stays in this
              browser, and Pro accounts can sync after the optional Supabase migration.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-3 py-2 text-xs font-black ${
        active ? "bg-[#0F172A] text-white" : "bg-slate-100 text-slate-600 dark:bg-[#1a1a1a] dark:text-slate-300"
      }`}
    >
      {children}
    </button>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 dark:border-[#333] dark:bg-[#111] dark:text-white"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
