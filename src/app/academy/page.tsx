import type { Metadata } from "next";
import { Suspense } from "react";
import AcademyHubClient from "./components/AcademyHubClient";

export const metadata: Metadata = {
  title: "Academy & Board Exam Prep | Theory of Intelligence",
  description:
    "Master high-school and college sciences from first principles. Complete curriculum across Class 9th, 10th, 11th, 12th, FBISE, and Punjab Boards with solved textbook exercises and past-paper MCQs.",
};

export default function AcademyHomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#f7f9fb]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" />
        </div>
      }
    >
      <AcademyHubClient />
    </Suspense>
  );
}
