import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import RevisionHubClient from "./RevisionHubClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Smart Revision Flashcards & 3-Minute Audio Recaps",
  description:
    "Generate board-exam flashcards and English + Urdu 3-minute chapter recaps from academy notes or a photo of class work. Spaced repetition for Matric, FSc, and Cambridge STEM.",
  path: "/revision",
  keywords: [
    "revision flashcards",
    "FSc physics flashcards",
    "Urdu audio recap",
    "spaced repetition board exam",
    "class notes photo flashcards",
  ],
});

export default function RevisionPage() {
  return <RevisionHubClient />;
}
