import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

  return {
    title: `Solve: ${question.title} (${difficultyCap}) • Practice`,
    description: `Interactive Python challenge: ${question.title}. Category: ${question.categoryId}. ${
      question.description
        ? question.description.slice(0, 140) + "..."
        : "Master first-principles algorithmic implementation and test cases."
    }`,
    keywords: [
      question.title,
      question.categoryId,
      "Python AI practice",
      "Machine Learning coding challenge",
      "Algorithms",
      "Theory of Intelligence",
    ],
    openGraph: {
      title: `${question.title} (${difficultyCap}) • AI Practice Challenge`,
      description: `Solve this ${difficultyCap} coding challenge on Theory of Intelligence: ${question.title}.`,
      type: "website",
    },
  };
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
