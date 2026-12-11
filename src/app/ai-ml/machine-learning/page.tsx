import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function MachineLearningPage() {
  return (
    <TrackSubjectIndex
      trackId="machine-learning"
      subject={getTrack("machine-learning").subjects[0]}
    />
  );
}
