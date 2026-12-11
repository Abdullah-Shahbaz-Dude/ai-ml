import { notFound } from "next/navigation";
import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack, getTrackSubject } from "@/lib/content/academyTracks";

export const revalidate = 86400;

type Props = {
  params: Promise<{ subject: string }>;
};

export function generateStaticParams() {
  return getTrack("generative-ai-llms").subjects.map((s) => ({ subject: s.slug }));
}

export default async function GenerativeAiLlmsSubjectPage({ params }: Props) {
  const subject = getTrackSubject("generative-ai-llms", (await params).subject);
  if (!subject) notFound();
  return <TrackSubjectIndex trackId="generative-ai-llms" subject={subject} />;
}
