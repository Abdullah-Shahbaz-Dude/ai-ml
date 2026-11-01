import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import {
  getCategories,
  getQuestions,
  getSections,
} from "@/lib/content/practice";
import PracticeList from "./PracticeList";

export const metadata: Metadata = buildPageMetadata({
  title: "AI & Python Practice Arena (Coding Challenges & Tests)",
  description:
    "Master AI, ML, and computational Python bedrock through interactive hands-on coding challenges executed in-browser with Pyodide on Theory of Intelligence (TOI).",
  path: "/practice",
  keywords: [
    "Python Coding Challenges",
    "Machine Learning Drills",
    "In-Browser Code Execution",
    "AI Practice Problems",
    "LeetCode for AI",
  ],
});

export default function PracticePage() {
  const categories = getCategories();
  const sections = getSections();
  const questions = getQuestions();

  return (
    <div className="w-full bg-[#f7f9fb] dark:bg-[#000000] text-slate-900 dark:text-[#E5E5E5] selection:bg-[#CCFBF1] selection:text-[#0F766E] pb-24 transition-colors">
      <PracticeList
        categories={categories}
        sections={sections}
        questions={questions}
      />
    </div>
  );
}
