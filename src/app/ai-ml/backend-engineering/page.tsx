import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function BackendEngineeringPage() {
  return (
    <TrackSubjectIndex
      trackId="backend-engineering"
      subject={getTrack("backend-engineering").subjects[0]}
    />
  );
}
