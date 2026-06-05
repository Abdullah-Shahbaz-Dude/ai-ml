import Link from "next/link";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";

function romanToInt(raw: string): number | null {
  const s = String(raw ?? "")
    .trim()
    .toUpperCase();
  if (!s) return null;
  if (!/^[IVXLCDM]+$/.test(s)) return null;

  const map: Record<string, number> = {
    I: 1,
    V: 5,
    X: 10,
    L: 50,
    C: 100,
    D: 500,
    M: 1000,
  };

  let total = 0;
  for (let i = 0; i < s.length; i += 1) {
    const cur = map[s[i]];
    const next = i + 1 < s.length ? map[s[i + 1]] : 0;
    if (!cur) return null;
    if (next > cur) total -= cur;
    else total += cur;
  }
  return total > 0 ? total : null;
}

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
            const questionHref = `/academy/${grade}/${subject}/${module}/${lesson}/q${q.number}`;
            const theoryHref = `${questionHref}/theory`;
            const parts = q.parts ?? [];

            const firstPartHref = (() => {
              const first = parts[0];
              const labelRaw = String(first?.label ?? "").trim();
              if (!labelRaw) return null;
              const roman = romanToInt(labelRaw);
              const numeric = Number(labelRaw);
              const partSeg = Number.isFinite(numeric)
                ? `p${numeric}`
                : typeof roman === "number"
                  ? `p${roman}`
                  : `p${encodeURIComponent(labelRaw)}`;
              return `${questionHref}/${partSeg}`;
            })();

            const solutionHref = firstPartHref ?? questionHref;

            return (
              <li
                key={q.number}
                id={`question-${q.number}`}
                className="px-6 py-5 scroll-mt-16"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-slate-500">
                      Question {q.number}
                    </div>

                    <div className="mt-1 text-[16px] font-semibold leading-snug text-indigo-900 [&_*]:!text-indigo-900">
                      <AcademyLessonMarkdownClient
                        markdown={String(q.statement ?? "").trim()}
                      />
                    </div>

                    {parts.length > 0 ? (
                      <div className="mt-3 space-y-1 text-[14px] text-slate-700">
                        {parts.map((p) => {
                          const labelRaw = String(p.label ?? "").trim();
                          const roman = romanToInt(labelRaw);
                          const numeric = Number(labelRaw);

                          const partSeg = Number.isFinite(numeric)
                            ? `p${numeric}`
                            : typeof roman === "number"
                              ? `p${roman}`
                              : `p${encodeURIComponent(labelRaw)}`;

                          return (
                            <Link
                              key={p.label}
                              href={`${questionHref}/${partSeg}`}
                              className="flex items-baseline gap-2 rounded-lg px-2 py-1 -mx-2 no-underline hover:no-underline hover:bg-indigo-50/50"
                              aria-label={`Open Question ${q.number} part ${p.label} solution`}
                            >
                              <span className="w-10 shrink-0 font-semibold text-slate-500">
                                ({p.label})
                              </span>
                              <span className="min-w-0 [&_p]:m-0 [&_p]:inline [&_p]:leading-snug">
                                <AcademyLessonMarkdownClient
                                  markdown={String(p.text ?? "").trim()}
                                />
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={solutionHref}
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
