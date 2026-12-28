import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("data-handling");

export default function DataHandlingPage() {
  return (
    <TrackSubjectIndex
      trackId="data-handling"
      subject={getTrack("data-handling").subjects[0]}
    />
  );
}
