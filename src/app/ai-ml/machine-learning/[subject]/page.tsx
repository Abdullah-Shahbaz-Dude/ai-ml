import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack, getTrackSubject } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = {
  params: Promise<{ subject: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return trackSubjectMetadata("machine-learning", (await params).subject);
}

export function generateStaticParams() {
  return getTrack("machine-learning").subjects.map((s) => ({ subject: s.slug }));
}

export default async function MachineLearningSubjectPage({ params }: Props) {
  const subject = getTrackSubject("machine-learning", (await params).subject);
  if (!subject) notFound();
  return <TrackSubjectIndex trackId="machine-learning" subject={subject} />;
}
