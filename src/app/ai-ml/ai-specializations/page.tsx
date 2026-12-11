import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function AiSpecializationsPage() {
  return (
    <TrackSubjectIndex
      trackId="ai-specializations"
      subject={getTrack("ai-specializations").subjects[0]}
    />
  );
}
