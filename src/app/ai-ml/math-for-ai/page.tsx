import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function MathForAiPage() {
  return (
    <TrackSubjectIndex
      trackId="math-for-ai"
      subject={getTrack("math-for-ai").subjects[0]}
    />
  );
}
