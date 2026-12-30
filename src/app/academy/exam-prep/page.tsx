import { Suspense } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { ExamPrepPortal } from "./ExamPrepPortal";
import { listPublishedMockPapers } from "@/lib/mock-papers/catalog";

export const metadata: Metadata = buildPageMetadata({
  title: "Board Exam Prep, Pairing Schemes & MCQs (Class 9–12)",
  description:
    "Prepare for FBISE Islamabad and Punjab Board exams (9th, 10th, 11th, 12th) with SLO MCQs, official pairing schemes, high-yield guess questions, and formula sheets.",
  path: "/academy/exam-prep",
  keywords: [
    "Board Exam Prep",
    "FBISE Pairing Schemes",
    "Class 9 Physics MCQs",
    "Class 11 Physics Guess Papers",
    "Punjab Board Past Papers",
    "SLO Exam Questions",
  ],
});

export default function ExamPrepPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#f7f9fb]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" />
        </div>
      }
    >
      <ExamPrepPortal hasOriginalMockPapers={listPublishedMockPapers().length > 0} />
    </Suspense>
  );
}
