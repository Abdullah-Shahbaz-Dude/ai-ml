export const EXAM_BOARDS = ["punjab", "federal", "general"] as const;
export type ExamBoard = (typeof EXAM_BOARDS)[number];

export const PHOTO_SOLVER_MODES = ["solve", "grade"] as const;
export type PhotoSolverMode = (typeof PHOTO_SOLVER_MODES)[number];

export const ALLOWED_CHAT_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export type ChatImageMimeType = (typeof ALLOWED_CHAT_IMAGE_MIME_TYPES)[number];

/** Decoded image bytes accepted by `/api/chat`. */
export const MAX_CHAT_IMAGE_BYTES = 1_500_000;
/** Base64 payload ceiling, including optional data-URL prefix slack. */
export const MAX_CHAT_IMAGE_BASE64_CHARS = Math.ceil((MAX_CHAT_IMAGE_BYTES * 4) / 3) + 128;
/** Whole JSON body ceiling so photo requests stay under Vercel limits. */
export const MAX_CHAT_REQUEST_BYTES = 3_500_000;

export const CLIENT_MAX_IMAGE_DIMENSION = 1600;
export const CLIENT_TARGET_IMAGE_BYTES = 900_000;
export const CLIENT_PREVIEW_DIMENSION = 320;

export interface ChatImagePayload {
  mimeType: ChatImageMimeType;
  data: string;
}

export interface PreparedChatImage extends ChatImagePayload {
  previewUrl: string;
  byteSize: number;
  width: number;
  height: number;
}

export const BOARD_OPTIONS: Array<{
  id: ExamBoard;
  label: string;
  shortLabel: string;
  hint: string;
}> = [
  {
    id: "punjab",
    label: "Punjab Board (BISE)",
    shortLabel: "Punjab",
    hint: "Strict step-wise marking: given data, formula, substitution, SI units.",
  },
  {
    id: "federal",
    label: "Federal Board (FBISE)",
    shortLabel: "Federal",
    hint: "SLO-style marking with conceptual clarity plus method and accuracy.",
  },
  {
    id: "general",
    label: "General / Standard",
    shortLabel: "General",
    hint: "Clear structured solution without board-specific mark allocation.",
  },
];

export const SOLVER_MODE_OPTIONS: Array<{
  id: PhotoSolverMode;
  label: string;
  hint: string;
}> = [
  {
    id: "solve",
    label: "Solve Question",
    hint: "Photo of a printed or handwritten question.",
  },
  {
    id: "grade",
    label: "Grade My Attempt",
    hint: "Photo of the student's handwritten solution.",
  },
];

export function isExamBoard(value: unknown): value is ExamBoard {
  return typeof value === "string" && (EXAM_BOARDS as readonly string[]).includes(value);
}

export function isPhotoSolverMode(value: unknown): value is PhotoSolverMode {
  return typeof value === "string" && (PHOTO_SOLVER_MODES as readonly string[]).includes(value);
}

export function isChatImageMimeType(value: unknown): value is ChatImageMimeType {
  return (
    typeof value === "string" &&
    (ALLOWED_CHAT_IMAGE_MIME_TYPES as readonly string[]).includes(value)
  );
}

export function normalizeChatImageMimeType(value: unknown): ChatImageMimeType | null {
  if (typeof value !== "string") return null;
  const mime = value.trim().toLowerCase();
  if (mime === "image/jpg") return "image/jpeg";
  return isChatImageMimeType(mime) ? mime : null;
}

export function defaultPhotoPrompt(mode: PhotoSolverMode, board: ExamBoard): string {
  const boardLabel =
    BOARD_OPTIONS.find((option) => option.id === board)?.label ?? "General / Standard";
  if (mode === "grade") {
    return `Grade my handwritten attempt in the attached photo using the ${boardLabel} marking scheme. Show the estimated mark breakdown, the exact step where marks were lost, and the corrected step.`;
  }
  return `Solve the question in the attached photo as a board-exam-ready solution for ${boardLabel}. Structure the answer as Given Data, To Find, Formula, Step-by-step Substitution, and Final Answer with SI Units.`;
}

export function boardLabel(board: ExamBoard): string {
  return BOARD_OPTIONS.find((option) => option.id === board)?.label ?? "General / Standard";
}
