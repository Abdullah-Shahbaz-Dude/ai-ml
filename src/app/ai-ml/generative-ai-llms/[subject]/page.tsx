import { notFound } from "next/navigation";
import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getTrack, getTrackSubject } from "@/lib/content/academyTracks";

type Props = {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ view?: string }>;
};

export function generateStaticParams() {
  return getTrack("generative-ai-llms").subjects.map((s) => ({ subject: s.slug }));
}

export default async function GenerativeAiLlmsSubjectPage({ params, searchParams }: Props) {
  const subject = getTrackSubject("generative-ai-llms", (await params).subject);
  if (!subject) notFound();
  const view = resolveAcademyIndexView(await searchParams);
  return <TrackSubjectIndex trackId="generative-ai-llms" subject={subject} view={view} />;
}
