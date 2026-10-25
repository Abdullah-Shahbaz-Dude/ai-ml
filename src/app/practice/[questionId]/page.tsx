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
