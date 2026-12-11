import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function DataHandlingPage() {
  return (
    <TrackSubjectIndex
      trackId="data-handling"
      subject={getTrack("data-handling").subjects[0]}
    />
  );
}
