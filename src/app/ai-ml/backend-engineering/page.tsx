import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("backend-engineering");

export default function BackendEngineeringPage() {
  return (
    <TrackSubjectIndex
      trackId="backend-engineering"
      subject={getTrack("backend-engineering").subjects[0]}
    />
  );
}
