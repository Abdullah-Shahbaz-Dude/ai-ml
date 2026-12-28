import type { DashboardBoardId, DashboardGradeId } from "./types";
import type { TeacherSubjectId } from "./teacherCatalog";

export const TEACHER_CLASS_KEY = "toi_teacher_class_v1";
export const TEACHER_ASSIGNMENTS_KEY = "toi_teacher_assignments_v1";

export type TeacherStudent = {
  id: string;
  name: string;
  streakDays: number;
  recentMockPercent: number | null;
  weakTopics: string[];
};

export type TeacherClass = {
  id: string;
  name: string;
  board: DashboardBoardId;
  grade: DashboardGradeId;
  students: TeacherStudent[];
  sample: boolean;
};

export type TeacherAssignment = {
  id: string;
  code: string;
  classId: string;
  board: DashboardBoardId;
  grade: DashboardGradeId;
  subject: TeacherSubjectId;
  kind: "chapter" | "mock";
  chapter: string;
  dueDate: string;
  href: string;
  createdAt: string;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be disabled.
  }
}

export const SAMPLE_TEACHER_CLASS: TeacherClass = {
  id: "sample-10a",
  name: "Class 10-A · Punjab Physics",
  board: "punjab",
  grade: "10th",
  sample: true,
  students: [
    { id: "s1", name: "Ayesha Khan", streakDays: 6, recentMockPercent: 78, weakTopics: ["Vectors", "Current Electricity"] },
    { id: "s2", name: "Hassan Ali", streakDays: 2, recentMockPercent: 61, weakTopics: ["Acids, Bases and Salts", "Sound"] },
    { id: "s3", name: "Fatima Noor", streakDays: 9, recentMockPercent: 84, weakTopics: ["Inheritance"] },
    { id: "s4", name: "Bilal Ahmed", streakDays: 0, recentMockPercent: 54, weakTopics: ["Quadratic Equations", "Electrostatics"] },
    { id: "s5", name: "Zainab Raza", streakDays: 4, recentMockPercent: 72, weakTopics: ["Geometrical Optics"] },
    { id: "s6", name: "Omar Sheikh", streakDays: 3, recentMockPercent: 67, weakTopics: ["Chemical Equilibrium", "Vectors"] },
  ],
};

const accountKey = (key: string, userId?: string) => userId ? key + ":" + userId : key;

export function readTeacherClass(userId?: string): TeacherClass | null {
  const stored = readJson<TeacherClass | null>(accountKey(TEACHER_CLASS_KEY, userId), null);
  if (!stored || !stored.id || !Array.isArray(stored.students)) return null;
  return { ...stored, sample: false };
}

export function writeTeacherClass(next: TeacherClass, userId?: string) {
  writeJson(accountKey(TEACHER_CLASS_KEY, userId), { ...next, sample: false });
  return next;
}

export function createTeacherClass(input: {
  name: string;
  board: DashboardBoardId;
  grade: DashboardGradeId;
}, userId?: string): TeacherClass {
  const next: TeacherClass = {
    id: `class-${Date.now()}`,
    name: input.name.trim() || "My board class",
    board: input.board,
    grade: input.grade,
    students: [],
    sample: false,
  };
  return writeTeacherClass(next, userId);
}

export function addTeacherStudent(classroom: TeacherClass, name: string, userId?: string): TeacherClass {
  const trimmed = name.trim();
  if (!trimmed) return classroom;
  const next: TeacherClass = {
    ...classroom,
    sample: false,
    students: [
      ...classroom.students,
      {
        id: `stu-${Date.now()}`,
        name: trimmed,
        streakDays: 0,
        recentMockPercent: null,
        weakTopics: [],
      },
    ],
  };
  return writeTeacherClass(next, userId);
}

export function readAssignments(userId?: string): TeacherAssignment[] {
  const items = readJson<TeacherAssignment[]>(accountKey(TEACHER_ASSIGNMENTS_KEY, userId), []);
  return Array.isArray(items) ? items : [];
}

export function saveAssignment(assignment: TeacherAssignment, userId?: string) {
  const next = [assignment, ...readAssignments(userId)].slice(0, 20);
  writeJson(accountKey(TEACHER_ASSIGNMENTS_KEY, userId), next);
  return next;
}

export function makeAssignmentCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "TOI-";
  for (let i = 0; i < 4; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

export function findAssignment(code: string | null): TeacherAssignment | null {
  if (!code) return null;
  return readAssignments().find((item) => item.code.toLowerCase() === code.toLowerCase()) ?? null;
}
