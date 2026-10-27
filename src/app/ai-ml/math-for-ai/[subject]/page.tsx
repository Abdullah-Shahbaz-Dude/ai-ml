import { notFound } from "next/navigation";
import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getTrack, getTrackSubject } from "@/lib/content/academyTracks";

type Props = {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ view?: string }>;
};

export function generateStaticParams() {
  return getTrack("math-for-ai").subjects.map((s) => ({ subject: s.slug }));
}

export default async function MathForAiSubjectPage({ params, searchParams }: Props) {
  const subject = getTrackSubject("math-for-ai", (await params).subject);
  if (!subject) notFound();
  const view = resolveAcademyIndexView(await searchParams);
  return <TrackSubjectIndex trackId="math-for-ai" subject={subject} view={view} />;
}
