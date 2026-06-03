import Link from "next/link";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";

export type ExerciseQuestionPart = {
  label: string;
  text: string;
};

export type ExerciseQuestion = {
  number: number;
  statement: string;
  parts?: ExerciseQuestionPart[];
};

type Props = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  questions: ExerciseQuestion[];
};

export default function ExerciseQuestionList({
  grade,
  subject,
  module,
  lesson,
  questions,
}: Props) {
  return (
    <div className="not-prose">
      <div className="rounded-2xl border border-slate-200 bg-white shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-slate-500">
            Questions
          </h2>
        </div>

        <ol className="divide-y divide-slate-200">
          {questions.map((q) => {
            const questionHref = `/academy/${grade}/${subject}/${module}/${lesson}/q/${q.number}`;
            const theoryHref = `${questionHref}/theory`;

            return (
              <li key={q.number} className="px-6 py-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-slate-500">
                      Question {q.number}
                    </div>

                    <Link
                      href={questionHref}
                      className="mt-1 block text-[16px] font-semibold text-slate-900 hover:text-indigo-700"
                    >
                      {q.statement}
                    </Link>

                    {q.parts && q.parts.length > 0 ? (
                      <div className="mt-3 space-y-1 text-[14px] text-slate-700">
                        {q.parts.map((p) => (
                          <Link
                            key={p.label}
                            href={`${questionHref}/p/${encodeURIComponent(p.label)}`}
                            className="flex gap-2 rounded-lg px-2 py-1 -mx-2 hover:bg-indigo-50/50"
                            aria-label={`Open Question ${q.number} part ${p.label} solution`}
                          >
                            <span className="w-10 shrink-0 font-semibold text-slate-500">
                              ({p.label})
                            </span>
                            <span className="min-w-0">
                              <AcademyLessonMarkdownClient
                                markdown={String(p.text ?? "").trim()}
                              />
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={questionHref}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Solution
                    </Link>
                    <Link
                      href={theoryHref}
                      className="inline-flex items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-100"
                    >
                      Theory
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
