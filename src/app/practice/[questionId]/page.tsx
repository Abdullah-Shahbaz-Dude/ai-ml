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

      <div className="grid gap-6 lg:grid-cols-2 h-[calc(100vh-12rem)]">
        <div className="min-w-0 rounded-xl border border-slate-200 bg-gray-50 p-4 overflow-y-auto">
          {/* Header */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-semibold text-slate-900">
              {question.title}
            </h1>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${DIFFICULTY_CLASSES[question.difficulty] ?? DIFFICULTY_CLASSES.beginner}`}
            >
              {DIFFICULTY_LABELS[question.difficulty]}
            </span>
          </div>

          <div className="space-y-4">
            {/* Problem Description Section */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <h3 className="font-semibold text-sm text-gray-900">Problem Description</h3>
              </div>
              <div className="text-sm text-gray-700 leading-relaxed">
                <ReactMarkdown className="prose prose-sm max-w-none prose-p:text-gray-700 prose-strong:text-gray-900 prose-p:mb-2">
                  {question.description}
                </ReactMarkdown>
              </div>
            </div>

            {/* Input/Output Format Section */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <h3 className="font-semibold text-sm text-gray-900">Input & Output Format</h3>
              </div>
              <div className="grid gap-3">
                <div>
                  <div className="text-xs font-medium text-gray-600 mb-1">INPUT:</div>
                  <div className="bg-gray-50 border border-gray-200 rounded p-2 text-xs font-mono text-gray-700">
                    Two lines. First line: space-separated numbers for vector a.<br/>
                    Second line: space-separated numbers for vector b.
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-600 mb-1">OUTPUT:</div>
                  <div className="bg-gray-50 border border-gray-200 rounded p-2 text-xs font-mono text-gray-700">
                    A single number (the dot product).
                  </div>
                </div>
              </div>
            </div>

            {/* Example Section */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <h3 className="font-semibold text-sm text-gray-900">Example</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-medium text-gray-600 mb-1">Input:</div>
                  <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs font-mono text-blue-800">
                    1 2 3<br/>
                    4 5 6
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-600 mb-1">Output:</div>
                  <div className="bg-green-50 border border-green-200 rounded p-2 text-xs font-mono text-green-800">
                    32
                  </div>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded p-2">
                  <div className="text-xs text-amber-800">
                    <span className="font-medium">Explanation:</span> 1×4 + 2×5 + 3×6 = 4 + 10 + 18 = 32
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <PracticeIDE question={question} />
        </div>
      </div>
    </section>
  );
}
