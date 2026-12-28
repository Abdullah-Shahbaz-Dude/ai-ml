import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("ai-engineering");

export default function AiEngineeringPage() {
  return (
    <TrackSubjectIndex
      trackId="ai-engineering"
      subject={getTrack("ai-engineering").subjects[0]}
    />
  );
}
