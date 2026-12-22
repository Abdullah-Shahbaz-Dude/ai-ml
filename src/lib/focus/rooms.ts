import {
  FOCUS_ROOM_IDS,
  type FocusCycleKind,
  type FocusRoomDefinition,
  type FocusRoomId,
} from "./types";

export const FOCUS_ROOMS: FocusRoomDefinition[] = [
  {
    id: "matric",
    gradeGroup: "matric",
    title: "Matric Focus Hall",
    subtitle: "Class 9 and 10 board prep, numericals, and short questions.",
    groupLabel: "Matric (9th & 10th)",
    defaultCycle: "classic",
  },
  {
    id: "fsc1",
    gradeGroup: "fsc1",
    title: "FSc Part 1 Hall",
    subtitle: "Class 11 Physics, Chemistry, Math, Biology, and Computer.",
    groupLabel: "FSc Part 1 (11th)",
    defaultCycle: "classic",
  },
  {
    id: "fsc2",
    gradeGroup: "fsc2",
    title: "FSc Part 2 Hall",
    subtitle: "Class 12 derivations, past papers, and deep revision blocks.",
    groupLabel: "FSc Part 2 (12th)",
    defaultCycle: "deep",
  },
  {
    id: "stem",
    gradeGroup: "stem",
    title: "General STEM Focus",
    subtitle: "Open room for AI, math, and mixed STEM study sessions.",
    groupLabel: "General STEM Focus",
    defaultCycle: "classic",
  },
];

export function isFocusRoomId(value: string): value is FocusRoomId {
  return (FOCUS_ROOM_IDS as readonly string[]).includes(value);
}

export function getFocusRoom(id: string): FocusRoomDefinition | null {
  return FOCUS_ROOMS.find((room) => room.id === id) ?? null;
}

export function cycleDurations(kind: FocusCycleKind): {
  focusMinutes: number;
  breakMinutes: number;
} {
  if (kind === "deep") {
    return { focusMinutes: 50, breakMinutes: 10 };
  }
  return { focusMinutes: 25, breakMinutes: 5 };
}

export function focusChannelName(roomId: FocusRoomId): string {
  return `focus-room:${roomId}`;
}
