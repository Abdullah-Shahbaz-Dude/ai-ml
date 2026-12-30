import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import TestSessionExperience from "./TestSessionExperience";
import "./print.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Board Test Session & Past-Paper Frequency Predictor",
  description:
    "Preview high-yield FBISE and Punjab Board chapters for free, then generate a full BISE-format mock paper with timed marking, printable PDF, and a weak-topic report.",
  path: "/test-session",
  keywords: [
    "BISE mock paper",
    "FBISE test session",
    "past paper frequency",
    "board exam predictor",
    "Class 9 Physics guess paper",
    "FSc mock exam",
  ],
});

export default function TestSessionPage() {
  return <TestSessionExperience />;
}
