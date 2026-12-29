"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { compressNoteImage, fileFromClipboard } from "@/lib/revision/image";

type Props = {
  disabled?: boolean;
  locked?: boolean;
  onReady: (payload: { dataUrl: string; previewUrl: string }) => void;
};

export default function NotesUploader({ disabled, locked, onReady }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = useCallback(
    async (file: File | null) => {
      if (!file || disabled || locked) return;
      setError(null);
      setBusy(true);
      try {
        const compressed = await compressNoteImage(file);
        setPreviewUrl(compressed.dataUrl);
        onReady({ dataUrl: compressed.dataUrl, previewUrl: compressed.dataUrl });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not read that photo.");
      } finally {
        setBusy(false);
      }
    },
    [disabled, locked, onReady],
  );

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const file = fileFromClipboard(event);
      if (file) {
        event.preventDefault();
        void handleFile(file);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFile]);

  return (
    <div className="space-y-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!locked) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          void handleFile(event.dataTransfer.files[0] ?? null);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          dragOver
            ? "border-[#00D2B4] bg-teal-50 dark:bg-[#00D2B4]/10"
            : "border-slate-200 bg-slate-50 dark:border-[#222] dark:bg-[#101010]"
        }`}
      >
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Compressed notes preview"
            className="mx-auto max-h-56 rounded-xl object-contain shadow-sm"
          />
        ) : (
          <div className="space-y-2">
            <span className="material-symbols-outlined text-4xl text-[#00A890]">photo_camera</span>
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              Drop a notes photo, paste with Ctrl+V, or use the camera
            </p>
            <p className="text-xs text-slate-500">
              Handwritten register pages and textbook photos are compressed on this device before upload.
            </p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={disabled || locked || busy}
            onClick={() => inputRef.current?.click()}
            className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            {busy ? "Compressing..." : "Upload photo"}
          </button>
          <button
            type="button"
            disabled={disabled || locked || busy}
            onClick={() => cameraRef.current?.click()}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 disabled:opacity-50 dark:border-[#333] dark:bg-[#161616] dark:text-white"
          >
            Open camera
          </button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0] ?? null)}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0] ?? null)}
      />

      {locked && (
        <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
          Photo-to-flashcard decks unlock with AI Tutor Pro. Free students can still generate the preview chapter.
        </p>
      )}
      {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
    </div>
  );
}
