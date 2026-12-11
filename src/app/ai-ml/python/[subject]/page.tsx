import { notFound } from "next/navigation";
import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack, getTrackSubject } from "@/lib/content/academyTracks";

export const revalidate = 86400;

type Props = {
  params: Promise<{ subject: string }>;
};

export function generateStaticParams() {
  return getTrack("python").subjects.map((s) => ({ subject: s.slug }));
}

export default async function PythonSubjectPage({ params }: Props) {
  const subject = getTrackSubject("python", (await params).subject);
  if (!subject) notFound();
  return <TrackSubjectIndex trackId="python" subject={subject} />;
}
