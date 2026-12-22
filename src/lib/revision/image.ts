const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_INPUT_BYTES = 12 * 1024 * 1024;
const MAX_EDGE = 1280;
const JPEG_QUALITY = 0.74;

export type CompressedNoteImage = {
  mimeType: "image/jpeg";
  dataUrl: string;
  width: number;
  height: number;
};

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image. Try a JPG, PNG, or WebP photo."));
    };
    image.src = url;
  });
}

export function validateNoteImage(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type)) {
    return "Upload a JPG, PNG, or WebP photo of your notes or textbook page.";
  }
  if (file.size > MAX_INPUT_BYTES) {
    return "That photo is larger than 12 MB. Compress it or take a closer crop.";
  }
  return null;
}

export async function compressNoteImage(file: File): Promise<CompressedNoteImage> {
  const validationError = validateNoteImage(file);
  if (validationError) throw new Error(validationError);

  const image = await loadImage(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot compress images.");
  ctx.drawImage(image, 0, 0, width, height);

  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  if (dataUrl.length > 2_400_000) {
    throw new Error("The compressed photo is still too large. Crop closer to the notes.");
  }

  return { mimeType: "image/jpeg", dataUrl, width, height };
}

export function fileFromClipboard(event: ClipboardEvent): File | null {
  const items = event.clipboardData?.items;
  if (!items) return null;
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      return item.getAsFile();
    }
  }
  return null;
}
