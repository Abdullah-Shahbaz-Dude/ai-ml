"use client";

import {
  CLIENT_MAX_IMAGE_DIMENSION,
  CLIENT_PREVIEW_DIMENSION,
  CLIENT_TARGET_IMAGE_BYTES,
  MAX_CHAT_IMAGE_BYTES,
  normalizeChatImageMimeType,
  type ChatImageMimeType,
  type PreparedChatImage,
} from "@/lib/ai/photoDoubt";

export const CHAT_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/*";

export class ChatImageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChatImageError";
  }
}

function loadHtmlImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ChatImageError("Could not read that image. Try a JPEG, PNG, or WebP photo."));
    };
    image.src = url;
  });
}

async function decodeImage(file: Blob): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  close?: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, width, height) => ctx.drawImage(bitmap, 0, 0, width, height),
        close: () => bitmap.close(),
      };
    } catch {
      // Fall through to HTMLImageElement for older mobile browsers.
    }
  }

  const image = await loadHtmlImage(file);
  return {
    width: image.naturalWidth || image.width,
    height: image.naturalHeight || image.height,
    draw: (ctx, width, height) => ctx.drawImage(image, 0, 0, width, height),
  };
}

function fitWithin(width: number, height: number, maxDimension: number) {
  const longest = Math.max(width, height);
  if (longest <= maxDimension) return { width, height };
  const scale = maxDimension / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: ChatImageMimeType,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new ChatImageError("Could not compress that image."));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality,
    );
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new ChatImageError("Could not encode that image."));
    reader.readAsDataURL(blob);
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new ChatImageError("Could not build an image preview."));
    };
    reader.onerror = () => reject(new ChatImageError("Could not build an image preview."));
    reader.readAsDataURL(blob);
  });
}

async function renderResizedBlob(
  source: Blob,
  maxDimension: number,
  mimeType: ChatImageMimeType,
  quality: number,
): Promise<{ blob: Blob; width: number; height: number }> {
  const decoded = await decodeImage(source);
  try {
    const size = fitWithin(decoded.width, decoded.height, maxDimension);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new ChatImageError("This browser cannot prepare images for upload.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size.width, size.height);
    decoded.draw(ctx, size.width, size.height);
    const blob = await canvasToBlob(canvas, mimeType, quality);
    return { blob, width: size.width, height: size.height };
  } finally {
    decoded.close?.();
  }
}

export function describeUnsupportedImage(file: File | Blob): string {
  const type = file.type || "unknown type";
  if (type === "image/heic" || type === "image/heif") {
    return "HEIC photos are not supported yet. Export or share the photo as JPEG, then try again.";
  }
  return `Unsupported image type (${type}). Use JPEG, PNG, or WebP.`;
}

export async function prepareChatImage(file: File | Blob): Promise<PreparedChatImage> {
  const declared = normalizeChatImageMimeType(file.type);
  const isHeic = file.type === "image/heic" || file.type === "image/heif";

  if (file.type && !declared && !file.type.startsWith("image/")) {
    throw new ChatImageError(describeUnsupportedImage(file));
  }

  if (file.type && !declared && !isHeic && file.type.startsWith("image/")) {
    throw new ChatImageError(describeUnsupportedImage(file));
  }

  try {
    let quality = 0.82;
    let dimension = CLIENT_MAX_IMAGE_DIMENSION;
    let rendered = await renderResizedBlob(file, dimension, "image/jpeg", quality);

    while (rendered.blob.size > CLIENT_TARGET_IMAGE_BYTES && quality > 0.55) {
      quality -= 0.1;
      rendered = await renderResizedBlob(file, dimension, "image/jpeg", quality);
    }

    while (rendered.blob.size > MAX_CHAT_IMAGE_BYTES && dimension > 960) {
      dimension -= 240;
      rendered = await renderResizedBlob(file, dimension, "image/jpeg", 0.7);
    }

    if (rendered.blob.size > MAX_CHAT_IMAGE_BYTES) {
      throw new ChatImageError("That photo is still too large after compression. Crop it and try again.");
    }

    const preview = await renderResizedBlob(
      rendered.blob,
      CLIENT_PREVIEW_DIMENSION,
      "image/jpeg",
      0.72,
    );

    return {
      mimeType: "image/jpeg",
      data: await blobToBase64(rendered.blob),
      previewUrl: await blobToDataUrl(preview.blob),
      byteSize: rendered.blob.size,
      width: rendered.width,
      height: rendered.height,
    };
  } catch (error) {
    if (isHeic) {
      throw new ChatImageError(describeUnsupportedImage(file));
    }
    throw error;
  }
}

export function fileFromClipboard(event: ClipboardEvent): File | null {
  const items = event.clipboardData?.items;
  if (!items) return null;
  for (const item of items) {
    if (item.kind === "file" && item.type.startsWith("image/")) {
      return item.getAsFile();
    }
  }
  return null;
}

export function fileFromDrop(event: DragEvent): File | null {
  const files = event.dataTransfer?.files;
  if (!files || files.length === 0) return null;
  return files[0] ?? null;
}
