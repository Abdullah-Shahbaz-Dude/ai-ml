import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function AiEngineeringPage() {
  return (
    <TrackSubjectIndex
      trackId="ai-engineering"
      subject={getTrack("ai-engineering").subjects[0]}
    />
  );
}
