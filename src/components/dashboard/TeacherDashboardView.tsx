"use client";

import { useMemo, useState } from "react";
import {
  TEACHER_SUBJECTS,
  assignmentHref,
  chaptersFor,
  type TeacherSubjectId,
} from "@/lib/dashboard/teacherCatalog";
import {
  SAMPLE_TEACHER_CLASS,
  addTeacherStudent,
  createTeacherClass,
  makeAssignmentCode,
  readAssignments,
  readTeacherClass,
  saveAssignment,
  type TeacherAssignment,
  type TeacherClass,
} from "@/lib/dashboard/teacherStore";
import type { DashboardBoardId, DashboardGradeId } from "@/lib/dashboard/types";

function scoreTone(score: number | null): string {
  if (score === null) return "bg-slate-100 text-slate-600";
  if (score >= 75) return "bg-emerald-50 text-emerald-800";
  if (score >= 60) return "bg-amber-50 text-amber-800";
  return "bg-rose-50 text-rose-800";
}

export default function TeacherDashboardView({ userId, preview = false }: { userId: string; preview?: boolean }) {
  const [classroom, setClassroom] = useState<TeacherClass | null>(() => preview ? null : readTeacherClass(userId));
  const [assignments, setAssignments] = useState<TeacherAssignment[]>(() => preview ? [] : readAssignments(userId));
  const [className, setClassName] = useState("Class 10-A");
  const [studentName, setStudentName] = useState("");
  const [board, setBoard] = useState<DashboardBoardId>("punjab");
  const [grade, setGrade] = useState<DashboardGradeId>("10th");
  const [subject, setSubject] = useState<TeacherSubjectId>("physics");
  const [kind, setKind] = useState<"chapter" | "mock">("chapter");
  const [chapter, setChapter] = useState(chaptersFor("10th", "physics")[0] ?? "Core chapter");
  const [dueDate, setDueDate] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const showingSample = !classroom;
  const visibleClass = classroom ?? SAMPLE_TEACHER_CLASS;
  const scores = visibleClass.students.flatMap(student => student.recentMockPercent === null ? [] : [student.recentMockPercent]);
  const classAverage = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const chapters = useMemo(() => chaptersFor(grade, subject), [grade, subject]);

  const createClass = () => {
    if (preview) return;
    const next = createTeacherClass({ name: className, board, grade }, userId);
    setClassroom(next);
  };

  const addStudent = () => {
    if (preview || !classroom) return;
    setClassroom(addTeacherStudent(classroom, studentName, userId));
    setStudentName("");
  };

  const assignWholeClass = () => {
    if (preview || !classroom) return;
    const code = makeAssignmentCode();
    const href = assignmentHref({ board, grade, subject, kind, chapter, code });
    const next = saveAssignment({
      id: `asg-${Date.now()}`,
      code,
      classId: visibleClass.id,
      board,
      grade,
      subject,
      kind,
      chapter: kind === "mock" ? "Full mock paper" : chapter,
      dueDate: dueDate || "No due date",
      href,
      createdAt: new Date().toISOString(),
    }, userId);
    setAssignments(next);
  };

  const copyAssignment = async (assignment: TeacherAssignment) => {
    const link = `${window.location.origin}${assignment.href}`;
    const text = `Class assignment ${assignment.code}: ${assignment.chapter} · due ${assignment.dueDate}\n${link}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(assignment.code);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-sans text-xs font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">Teacher class hub</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">See the class, then assign once</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Roster, streaks, mock scores, and weak-topic pills stay on one screen. Assign a chapter or full mock to the whole class and copy a WhatsApp-ready link.
        </p>
      </div>

      {showingSample ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Sample class only. Create your own roster below. Real classes and assignments are saved on this device for this account, not synchronized across devices.
        </p>
      ) : null}

      {!showingSample && <p className="text-xs text-slate-500 dark:text-slate-400">This roster is stored on this device. Student progress is not automatically linked or synced.</p>}
      <section aria-label="Class statistics" className="grid gap-3 sm:grid-cols-3">
        {[["Students", visibleClass.students.length.toString()], ["Average mock score", classAverage === null ? "—" : classAverage + "%"], ["Assignments", assignments.length.toString()]].map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#14212b] p-4"><p className="text-xs text-slate-500 dark:text-slate-400">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>)}
      </section>
      <section id="class-roster" className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Class roster</p>
            <h2 className="mt-1 text-xl font-black">{visibleClass.name}</h2>
          </div>
          <p className="text-xs font-semibold text-slate-500">{visibleClass.students.length} student{visibleClass.students.length === 1 ? "" : "s"}</p>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="pb-2 pr-4">Student</th>
                <th className="pb-2 pr-4">Streak</th>
                <th className="pb-2 pr-4">Recent mock</th>
                <th className="pb-2">Weak topics</th>
              </tr>
            </thead>
            <tbody>
              {visibleClass.students.map((student) => (
                <tr key={student.id} className="border-t border-slate-100 dark:border-neutral-800">
                  <td className="py-3 pr-4 font-bold">{student.name}</td>
                  <td className="py-3 pr-4">{student.streakDays}d</td>
                  <td className="py-3 pr-4">
                    <span className={`rounded-full px-2 py-1 text-xs font-black ${scoreTone(student.recentMockPercent)}`}>
                      {student.recentMockPercent === null ? "—" : `${student.recentMockPercent}%`}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {student.weakTopics.length === 0 ? (
                        <span className="text-xs text-slate-500 dark:text-slate-400">No flags yet</span>
                      ) : (
                        student.weakTopics.map((topic) => (
                          <span key={topic} className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                            {topic}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="class-management" className="scroll-mt-24 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
          <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Class management</p>
          <h2 className="mt-1 text-xl font-black">{classroom ? "Add a student" : "Create your class"}</h2>
          {!classroom ? (
            <div className="mt-4 space-y-3">
              <input
                value={className}
                onChange={(event) => setClassName(event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-black"
                placeholder="Class name"
              />
              <button type="button" onClick={createClass} disabled={preview} className="rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white">
                Create class
              </button>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                value={studentName}
                onChange={(event) => setStudentName(event.target.value)}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-black"
                placeholder="Student name"
              />
              <button type="button" onClick={addStudent} className="rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white">
                Add student
              </button>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
          <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Assign to whole class</p>
          <h2 className="mt-1 text-xl font-black">One click, one WhatsApp link</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <select value={board} onChange={(event) => setBoard(event.target.value as DashboardBoardId)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-black">
              <option value="punjab">Punjab BISE</option>
              <option value="fbise">FBISE</option>
            </select>
            <select
              value={grade}
              onChange={(event) => {
                const next = event.target.value as DashboardGradeId;
                setGrade(next);
                setChapter(chaptersFor(next, subject)[0] ?? "Core chapter");
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-black"
            >
              <option value="9th">Matric 9th</option>
              <option value="10th">Matric 10th</option>
              <option value="11th">FSc Part 1</option>
              <option value="12th">FSc Part 2</option>
            </select>
            <select
              value={subject}
              onChange={(event) => {
                const next = event.target.value as TeacherSubjectId;
                setSubject(next);
                setChapter(chaptersFor(grade, next)[0] ?? "Core chapter");
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-black"
            >
              {TEACHER_SUBJECTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <select value={kind} onChange={(event) => setKind(event.target.value as "chapter" | "mock")} className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-black">
              <option value="chapter">Chapter</option>
              <option value="mock">Full mock paper</option>
            </select>
            {kind === "chapter" ? (
              <select value={chapter} onChange={(event) => setChapter(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-black sm:col-span-2">
                {chapters.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            ) : null}
            <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-black sm:col-span-2" />
          </div>
          <button type="button" onClick={assignWholeClass} disabled={!classroom} className="mt-4 rounded-xl bg-[#00D2B4] px-4 py-2 text-sm font-black text-slate-950 disabled:opacity-40">
            Assign to whole class
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
        <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 scroll-mt-24" id="class-assignments">Recent assignments</p>
        <div className="mt-3 space-y-3">
          {assignments.length === 0 ? (
            <p className="text-sm text-slate-500">No assignments yet. Create one above to get a copyable class code.</p>
          ) : (
            assignments.map((assignment) => (
              <div key={assignment.id} className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-4 dark:bg-neutral-900 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-black">{assignment.chapter}</p>
                  <p className="text-xs text-slate-500">
                    {assignment.code} · due {assignment.dueDate} · {assignment.kind === "mock" ? "Full mock" : "Chapter"}
                  </p>
                </div>
                <button type="button" onClick={() => void copyAssignment(assignment)} className="rounded-xl bg-[#0F172A] px-3 py-2 text-xs font-bold text-white">
                  {copied === assignment.code ? "Copied" : "Copy WhatsApp link"}
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
