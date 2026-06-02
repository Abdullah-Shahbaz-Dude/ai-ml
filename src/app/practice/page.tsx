import {
  getCategories,
  getQuestions,
  getSections,
} from "@/lib/content/practice";
import PracticeList from "./PracticeList";
import CatalogShell from "../components/CatalogShell";

export default function PracticePage() {
  const categories = getCategories();
  const sections = getSections();
  const questions = getQuestions();

  return (
    <CatalogShell
      activeHref="/practice"
      title="Practice"
      subtitle="Exercises"
      icon="terminal"
    >
      <PracticeList
        categories={categories}
        sections={sections}
        questions={questions}
      />
    </CatalogShell>
  );
}
