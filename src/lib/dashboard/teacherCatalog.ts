import type { DashboardBoardId, DashboardGradeId } from "./types";

export type TeacherSubjectId = "physics" | "math" | "chemistry" | "biology" | "computer";

export const TEACHER_SUBJECTS: Array<{ id: TeacherSubjectId; label: string }> = [
  { id: "physics", label: "Physics" },
  { id: "math", label: "Mathematics" },
  { id: "chemistry", label: "Chemistry" },
  { id: "biology", label: "Biology" },
  { id: "computer", label: "Computer Science" },
];

const CHAPTERS: Record<string, string[]> = {
  "9th:physics": ["Physical Quantities", "Kinematics", "Dynamics", "Turning Effect of Forces", "Work and Energy"],
  "9th:math": ["Matrices and Determinants", "Real and Complex Numbers", "Logarithms", "Algebraic Expressions", "Linear Equations"],
  "9th:chemistry": ["Fundamentals of Chemistry", "Structure of Atoms", "Periodic Table", "Chemical Bonding", "States of Matter"],
  "9th:biology": ["Introduction to Biology", "Solving a Biological Problem", "Biodiversity", "Cells and Tissues", "Cell Cycle"],
  "9th:computer": ["Introduction to Computer", "Computer Components", "Storage Devices", "Operating System", "Computer Networks"],
  "10th:physics": ["Simple Harmonic Motion", "Sound", "Geometrical Optics", "Electrostatics", "Current Electricity"],
  "10th:math": ["Quadratic Equations", "Theory of Quadratic Equations", "Variations", "Partial Fractions", "Sets and Functions", "Vectors"],
  "10th:chemistry": ["Chemical Equilibrium", "Acids, Bases and Salts", "Organic Chemistry", "Hydrocarbons", "Chemical Industries"],
  "10th:biology": ["Gaseous Exchange", "Homeostasis", "Coordination and Control", "Support and Movement", "Reproduction", "Inheritance"],
  "10th:computer": ["Programming Basics", "Input/Output Handling", "Conditional Logic", "Data and Repetition", "Functions"],
  "11th:physics": ["Measurements", "Vectors and Equilibrium", "Motion and Force", "Work and Energy", "Circular Motion", "Waves"],
  "11th:math": ["Complex Numbers", "Matrices and Determinants", "Vectors", "Sequences and Series", "Functions and Graphs"],
  "11th:chemistry": ["Stoichiometry", "Atomic Structure", "Chemical Bonding", "States of Matter", "Chemical Equilibrium"],
  "11th:biology": ["Cell Structure", "Biological Molecules", "Enzymes", "Bioenergetics", "Acellular Life"],
  "11th:computer": ["Computer Systems", "Computational Thinking", "Programming Fundamentals", "Data and Analysis", "Applications of CS"],
  "12th:physics": ["Electrostatics", "Current Electricity", "Electromagnetism", "Electromagnetic Induction", "Electronics", "Dawn of Modern Physics"],
  "12th:math": ["Functions and Limits", "Differentiation", "Integration", "Differential Equations", "Analytic Geometry"],
  "12th:chemistry": ["s and p Block Elements", "Transition Elements", "Organic Chemistry", "Hydrocarbons", "Alkyl Halides"],
  "12th:biology": ["Homeostasis", "Support and Movement", "Coordination and Control", "Reproduction", "Inheritance", "Biotechnology"],
  "12th:computer": ["Data Structures", "Object Oriented Programming", "Database Systems", "Networks", "Software Engineering"],
};

export function chaptersFor(grade: DashboardGradeId, subject: TeacherSubjectId): string[] {
  return CHAPTERS[`${grade}:${subject}`] ?? ["Core chapter"];
}

export function assignmentHref(params: {
  board: DashboardBoardId;
  grade: DashboardGradeId;
  subject: TeacherSubjectId;
  kind: "chapter" | "mock";
  chapter: string;
  code: string;
}): string {
  const search = new URLSearchParams({
    board: params.board,
    grade: params.grade,
    subject: params.subject,
    assignment: params.code,
  });
  if (params.kind === "chapter") search.set("chapter", params.chapter);
  return `/test-session?${search.toString()}`;
}
