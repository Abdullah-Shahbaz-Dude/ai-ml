import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import {
  getCategories,
  getQuestionById,
  getQuestions,
  getSections,
} from "@/lib/content/practice";
import PracticeWorkstation from "./PracticeWorkstation";

type Props = { params: Promise<{ questionId: string }> };

export function generateStaticParams() {
  return getQuestions().map((q) => ({ questionId: q.id }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { questionId } = await props.params;
  const question = getQuestionById(questionId);

  if (!question) {
    return {
      title: "Practice Challenge Not Found",
    };
  }

  const difficultyCap =
    question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1);

  return buildPageMetadata({
    title: `${question.title} in Python (${difficultyCap}) – Coding Exercise`,
    description: `Solve ${question.title} in Python (${difficultyCap} level). In-browser test runner, algorithmic verification, and solution hints on Theory of Intelligence.`,
    path: `/practice/${questionId}`,
    keywords: [
      question.title,
      question.categoryId,
      "Python AI practice",
      "Machine Learning coding challenge",
      "Algorithms",
    ],
  });
}

export default async function PracticeQuestionPage(props: Props) {
  const { questionId } = await props.params;
  const question = getQuestionById(questionId);
  if (!question) notFound();

  const allQuestions = getQuestions();
  const categories = getCategories();
  const sections = getSections();

  return (
    <PracticeWorkstation
      question={question}
      allQuestions={allQuestions}
      categories={categories}
      sections={sections}
    />
  );
}
