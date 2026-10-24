import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import DSAClient from "./DSAClient";

type Props = {
  searchParams?: Promise<{ view?: string }>;
};

export default async function DSAPage({ searchParams }: Props) {
  const resolvedParams = searchParams ? await searchParams : {};
  const view = resolveAcademyIndexView(resolvedParams);

  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <DSAClient view={view} />
    </Suspense>
  );
}
