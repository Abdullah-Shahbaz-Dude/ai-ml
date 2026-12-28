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
  return trackSubjectMetadata("ai-engineering", (await params).subject);
}

export function generateStaticParams() {
  return getTrack("ai-engineering").subjects.map((s) => ({ subject: s.slug }));
}

export default async function AiEngineeringSubjectPage({ params }: Props) {
  const subject = getTrackSubject("ai-engineering", (await params).subject);
  if (!subject) notFound();
  return <TrackSubjectIndex trackId="ai-engineering" subject={subject} />;
}
