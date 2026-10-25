import type { Metadata } from "next";
import { Suspense } from "react";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { academyPythonTopics } from "@/lib/content/learnPython";
import { getPythonLearnTopics } from "@/lib/content/learnPythonContent";
import { getLearnVideos } from "@/lib/content/learnVideos";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { buildPageMetadata } from "@/lib/seo";
import TrackPageSkeleton from "../components/TrackPageSkeleton";
import PythonClient from "./PythonClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Python Programming for AI & Systems Architecture",
  description:
    "Master Python from first principles: memory models, object internals, CPython execution, and data structures through 32+ interactive lessons and code challenges.",
  path: "/ai-ml/python",
  keywords: [
    "Python Tutorial",
    "Python for AI",
    "Python OOP",
    "CPython Memory",
    "Python First Principles",
  ],
});

type Props = {
  searchParams: Promise<{ view?: string; exercise?: string }>;
};

export default async function PythonPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const learnTopics = getPythonLearnTopics();
  const academyTopics = academyPythonTopics(
    getAcademySubjectTopics("11th", "computer"),
  );
  const videos = view === "lectures" ? getLearnVideos("python") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("python", view)
    : null;

  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <PythonClient
        view={view}
        learnTopics={learnTopics}
        academyTopics={academyTopics}
        videos={videos}
        extras={extras}
      />
    </Suspense>
  );
}
