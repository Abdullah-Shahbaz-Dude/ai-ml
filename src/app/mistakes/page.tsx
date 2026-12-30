import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { MistakeBankClient } from "./MistakeBankClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Personal Mistake Bank & Weak-Topic Tracker",
  description:
    "Save board-exam mistakes, tag why marks were lost, and run a 10-minute spaced-repetition drill for FBISE and Punjab BISE Matric and FSc students.",
  path: "/mistakes",
  noIndex: true,
  follow: false,
  keywords: [
    "Mistake Bank",
    "weak topics",
    "BISE exam mistakes",
    "FBISE MCQ review",
    "spaced repetition board exam",
    "Class 9 Physics mistakes",
  ],
});

export default function MistakesPage() {
  return <MistakeBankClient />;
}
