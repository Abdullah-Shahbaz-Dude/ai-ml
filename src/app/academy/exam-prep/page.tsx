import { Suspense } from "react";
import { ExamPrepPortal } from "./ExamPrepPortal";

export const metadata = {
  title: "Pakistani Board Exam Prep & MCQs | FirstPrinciplesAI Academy",
  description:
    "Prepare for FBISE Islamabad and Punjab Board exams (9th, 10th, 11th, 12th) with SLO MCQs, official pairing schemes, high-yield guess questions, and formula sheets.",
};

export default function ExamPrepPage() {
  return (
    <div className="mx-auto max-w-5xl py-6">
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          </div>
        }
      >
        <ExamPrepPortal />
      </Suspense>
    </div>
  );
}
