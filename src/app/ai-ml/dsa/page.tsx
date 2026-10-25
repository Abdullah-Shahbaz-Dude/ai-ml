import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import TrackPageSkeleton from "../components/TrackPageSkeleton";
import DSAClient from "./DSAClient";

type Props = {
  searchParams?: Promise<{ view?: string }>;
};

export default async function DSAPage({ searchParams }: Props) {
  const resolvedParams = searchParams ? await searchParams : {};
  const view = resolveAcademyIndexView(resolvedParams);

  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <DSAClient view={view} />
    </Suspense>
  );
}
