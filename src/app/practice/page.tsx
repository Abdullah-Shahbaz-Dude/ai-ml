import {
  getCategories,
  getQuestions,
  getSections,
} from "@/lib/content/practice";
import PracticeList from "./PracticeList";

export const metadata = {
  title: "AI Practice Arena | Code Challenges & In-Browser Execution",
  description:
    "Master AI, ML, and computational Python bedrock through interactive hands-on coding challenges executed in-browser with Pyodide on Theory of Intelligence (TOI).",
};

export default function PracticePage() {
  const categories = getCategories();
  const sections = getSections();
  const questions = getQuestions();

  return (
    <div className="w-full bg-[#f7f9fb] text-slate-900 selection:bg-[#CCFBF1] selection:text-[#0F766E] pb-24">
      <PracticeList
        categories={categories}
        sections={sections}
        questions={questions}
      />
    </div>
  );
}
