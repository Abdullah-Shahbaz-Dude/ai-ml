import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function DeepLearningPage() {
  return (
    <TrackSubjectIndex
      trackId="deep-learning"
      subject={getTrack("deep-learning").subjects[0]}
    />
  );
}
