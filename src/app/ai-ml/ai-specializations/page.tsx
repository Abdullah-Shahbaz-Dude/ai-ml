import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("ai-specializations");

export default function AiSpecializationsPage() {
  return (
    <TrackSubjectIndex
      trackId="ai-specializations"
      subject={getTrack("ai-specializations").subjects[0]}
    />
  );
}
