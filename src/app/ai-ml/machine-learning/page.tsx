import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("machine-learning");

export default function MachineLearningPage() {
  return (
    <TrackSubjectIndex
      trackId="machine-learning"
      subject={getTrack("machine-learning").subjects[0]}
    />
  );
}
