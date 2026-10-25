import { Suspense } from "react";
import { ExamPrepPortal } from "./ExamPrepPortal";

export const metadata = {
  title: "Pakistani Board Exam Prep & MCQs | Theory of Intelligence",
  description:
    "Prepare for FBISE Islamabad and Punjab Board exams (9th, 10th, 11th, 12th) with SLO MCQs, official pairing schemes, high-yield guess questions, and formula sheets.",
};

export default function ExamPrepPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#f7f9fb]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" />
        </div>
      }
    >
      <ExamPrepPortal />
    </Suspense>
  );
}
