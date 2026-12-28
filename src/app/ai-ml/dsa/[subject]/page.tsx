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
  return trackSubjectMetadata("dsa", (await params).subject);
}

export function generateStaticParams() {
  return getTrack("dsa").subjects.map((s) => ({ subject: s.slug }));
}

export default async function DsaSubjectPage({ params }: Props) {
  const subject = getTrackSubject("dsa", (await params).subject);
  if (!subject) notFound();
  return <TrackSubjectIndex trackId="dsa" subject={subject} />;
}
