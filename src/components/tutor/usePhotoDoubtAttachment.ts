"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import {
  ChatImageError,
  fileFromClipboard,
  fileFromDrop,
  prepareChatImage,
} from "@/lib/ai/imageClient";
import type { ExamBoard, PhotoSolverMode, PreparedChatImage } from "@/lib/ai/photoDoubt";

export function usePhotoDoubtAttachment(enabled: boolean = true) {
  const [attachment, setAttachment] = useState<PreparedChatImage | null>(null);
  const [board, setBoard] = useState<ExamBoard>("punjab");
  const [solverMode, setSolverMode] = useState<PhotoSolverMode>("solve");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragDepthRef = useRef(0);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const clearAttachment = useCallback(() => {
    setAttachment(null);
    setPhotoError(null);
  }, []);

  const attachFile = useCallback(async (file: File | Blob | null) => {
    if (!file) return;
    setIsPreparing(true);
    setPhotoError(null);
    try {
      const prepared = await prepareChatImage(file);
      setAttachment(prepared);
    } catch (error) {
      const message =
        error instanceof ChatImageError
          ? error.message
          : "Could not prepare that photo. Try a JPEG, PNG, or WebP image.";
      setPhotoError(message);
    } finally {
      setIsPreparing(false);
    }
  }, []);

  const onCameraChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0] ?? null;
      event.target.value = "";
      void attachFile(file);
    },
    [attachFile],
  );

  const onGalleryChange = onCameraChange;

  useEffect(() => {
    if (!enabled) return;

    const handlePaste = (event: ClipboardEvent) => {
      const file = fileFromClipboard(event);
      if (!file) return;
      event.preventDefault();
      void attachFile(file);
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [attachFile, enabled]);

  const dragHandlers = {
    onDragEnter: (event: DragEvent) => {
      if (!enabled) return;
      event.preventDefault();
      event.stopPropagation();
      dragDepthRef.current += 1;
      setIsDragging(true);
    },
    onDragOver: (event: DragEvent) => {
      if (!enabled) return;
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (event: DragEvent) => {
      if (!enabled) return;
      event.preventDefault();
      event.stopPropagation();
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) setIsDragging(false);
    },
    onDrop: (event: DragEvent) => {
      if (!enabled) return;
      event.preventDefault();
      event.stopPropagation();
      dragDepthRef.current = 0;
      setIsDragging(false);
      const file = fileFromDrop(event.nativeEvent);
      void attachFile(file);
    },
  };

  return {
    attachment,
    board,
    setBoard,
    solverMode,
    setSolverMode,
    photoError,
    isPreparing,
    isDragging,
    cameraInputRef,
    galleryInputRef,
    attachFile,
    clearAttachment,
    onCameraChange,
    onGalleryChange,
    dragHandlers,
  };
}
