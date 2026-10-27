import { notFound } from "next/navigation";
import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getTrack, getTrackSubject } from "@/lib/content/academyTracks";

type Props = {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ view?: string }>;
};

export function generateStaticParams() {
  return getTrack("ai-specializations").subjects.map((s) => ({ subject: s.slug }));
}

export default async function AiSpecializationsSubjectPage({ params, searchParams }: Props) {
  const subject = getTrackSubject("ai-specializations", (await params).subject);
  if (!subject) notFound();
  const view = resolveAcademyIndexView(await searchParams);
  return <TrackSubjectIndex trackId="ai-specializations" subject={subject} view={view} />;
}
