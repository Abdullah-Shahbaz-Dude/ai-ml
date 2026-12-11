import { notFound } from "next/navigation";
import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack, getTrackSubject } from "@/lib/content/academyTracks";

export const revalidate = 86400;

type Props = {
  params: Promise<{ subject: string }>;
};

export function generateStaticParams() {
  return getTrack("data-handling").subjects.map((s) => ({ subject: s.slug }));
}

export default async function DataHandlingSubjectPage({ params }: Props) {
  const subject = getTrackSubject("data-handling", (await params).subject);
  if (!subject) notFound();
  return <TrackSubjectIndex trackId="data-handling" subject={subject} />;
}
