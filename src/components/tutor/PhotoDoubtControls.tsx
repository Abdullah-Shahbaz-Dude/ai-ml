"use client";

import React from "react";
import { Camera, ImagePlus, ScanSearch, ClipboardCheck, X } from "lucide-react";
import {
  BOARD_OPTIONS,
  SOLVER_MODE_OPTIONS,
  type ExamBoard,
  type PhotoSolverMode,
  type PreparedChatImage,
} from "@/lib/ai/photoDoubt";
import { CHAT_IMAGE_ACCEPT } from "@/lib/ai/imageClient";

interface PhotoDoubtControlsProps {
  board: ExamBoard;
  onBoardChange: (board: ExamBoard) => void;
  solverMode: PhotoSolverMode;
  onSolverModeChange: (mode: PhotoSolverMode) => void;
  attachment: PreparedChatImage | null;
  onClearAttachment: () => void;
  photoError: string | null;
  isPreparing: boolean;
  compact?: boolean;
  showOptions?: boolean;
  cameraInputRef: React.RefObject<HTMLInputElement | null>;
  galleryInputRef: React.RefObject<HTMLInputElement | null>;
  onCameraChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onGalleryChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export function PhotoDoubtControls({
  board,
  onBoardChange,
  solverMode,
  onSolverModeChange,
  attachment,
  onClearAttachment,
  photoError,
  isPreparing,
  compact = false,
  showOptions = true,
  cameraInputRef,
  galleryInputRef,
  onCameraChange,
  onGalleryChange,
}: PhotoDoubtControlsProps) {
  return (
    <div className={compact ? "space-y-2" : "space-y-2.5"}>
      {showOptions && <>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 shrink-0">
          Photo Doubt
        </span>
        {BOARD_OPTIONS.map((option) => {
          const selected = board === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onBoardChange(option.id)}
              title={option.hint}
              aria-pressed={selected}
              className={`min-h-9 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                selected
                  ? "bg-[#0F172A] text-[#00D2B4] shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
              }`}
            >
              {compact ? option.shortLabel : option.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {SOLVER_MODE_OPTIONS.map((option) => {
          const selected = solverMode === option.id;
          const Icon = option.id === "solve" ? ScanSearch : ClipboardCheck;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSolverModeChange(option.id)}
              title={option.hint}
              aria-pressed={selected}
              className={`inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                selected
                  ? "bg-[#0F766E] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
              }`}
            >
              <Icon className="h-3 w-3" />
              <span>{option.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200/80 transition cursor-pointer"
          title="Take a photo with the rear camera"
          aria-label="Take a photo with the rear camera"
        >
          <Camera className="h-3.5 w-3.5 text-[#00A890]" />
          <span>{compact ? "Camera" : "Camera"}</span>
        </button>
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200/80 transition cursor-pointer"
          title="Upload a JPEG, PNG, or WebP image"
          aria-label="Upload a JPEG, PNG, or WebP image"
        >
          <ImagePlus className="h-3.5 w-3.5 text-[#00A890]" />
          <span>Upload</span>
        </button>
      </div>

      </>}
      <input
        ref={cameraInputRef}
        type="file"
        accept={CHAT_IMAGE_ACCEPT}
        capture="environment"
        className="hidden"
        onChange={onCameraChange}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept={CHAT_IMAGE_ACCEPT}
        className="hidden"
        onChange={onGalleryChange}
      />

      {attachment && (
        <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={attachment.previewUrl}
            alt="Selected question or solution preview"
            className="h-12 w-12 rounded-lg object-cover border border-slate-200"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-slate-800 truncate">
              {solverMode === "grade" ? "Attempt ready to grade" : "Question ready to solve"}
            </p>
            <p className="text-[10px] font-mono text-slate-500">
              {Math.max(1, Math.round(attachment.byteSize / 1024))} KB · {attachment.width}×
              {attachment.height}
            </p>
          </div>
          <button
            type="button"
            onClick={onClearAttachment}
            className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-rose-600 transition cursor-pointer"
            title="Remove photo"
            aria-label="Remove photo"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {isPreparing && (
        <p className="text-[11px] font-medium text-slate-500">Preparing photo…</p>
      )}
      {photoError && (
        <p className="text-[11px] font-medium text-rose-600">{photoError}</p>
      )}
      {showOptions && !compact && (
        <p className="text-[10px] font-mono text-slate-400">
          Snap a textbook page, drop an image, or paste a screenshot with Ctrl+V / Cmd+V.
        </p>
      )}
    </div>
  );
}

export function PhotoDropOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#0F172A]/55 backdrop-blur-[1px]">
      <div className="rounded-2xl border border-[#00D2B4]/50 bg-white px-5 py-4 text-center shadow-xl">
        <p className="text-sm font-extrabold text-[#0F172A]">Drop photo to solve or grade</p>
        <p className="mt-1 text-xs text-slate-500">JPEG, PNG, or WebP · Punjab or Federal Board</p>
      </div>
    </div>
  );
}
