import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { getQuestionById, getQuestions } from "@/lib/content/practice";
import { DIFFICULTY_LABELS } from "@/lib/content/practice-types";
import PracticeIDE from "./PracticeIDE";

const DIFFICULTY_CLASSES: Record<string, string> = {
  beginner: "bg-slate-100 text-slate-700 border-slate-200",
  easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  hard: "bg-red-50 text-red-700 border-red-200",
};

type Props = { params: Promise<{ questionId: string }> };

export function generateStaticParams() {
  return getQuestions().map((q) => ({ questionId: q.id }));
}

export default async function PracticeQuestionPage(props: Props) {
  const { questionId } = await props.params;
  const question = getQuestionById(questionId);
  if (!question) notFound();

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <Link href="/practice" className="hover:text-emerald-600">
          Practice
        </Link>
        <span>/</span>
        <span className="text-slate-700">{question.title}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-semibold text-slate-900">
              {question.title}
            </h1>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${DIFFICULTY_CLASSES[question.difficulty] ?? DIFFICULTY_CLASSES.beginner}`}
            >
              {DIFFICULTY_LABELS[question.difficulty]}
            </span>
          </div>
          <div className="prose prose-slate max-w-none text-sm prose-p:text-slate-600 prose-strong:text-slate-900">
            <ReactMarkdown>{question.description}</ReactMarkdown>
          </div>
        </div>

        <div className="min-w-0">
          <PracticeIDE question={question} />
        </div>
      </div>
    </section>
  );
}
