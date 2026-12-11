import { notFound } from "next/navigation";
import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack, getTrackSubject } from "@/lib/content/academyTracks";

export const revalidate = 86400;

type Props = {
  params: Promise<{ subject: string }>;
};

export function generateStaticParams() {
  return getTrack("math-for-ai").subjects.map((s) => ({ subject: s.slug }));
}

export default async function MathForAiSubjectPage({ params }: Props) {
  const subject = getTrackSubject("math-for-ai", (await params).subject);
  if (!subject) notFound();
  return <TrackSubjectIndex trackId="math-for-ai" subject={subject} />;
}
