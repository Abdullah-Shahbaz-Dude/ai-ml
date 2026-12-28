import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("deep-learning");

export default function DeepLearningPage() {
  return (
    <TrackSubjectIndex
      trackId="deep-learning"
      subject={getTrack("deep-learning").subjects[0]}
    />
  );
}
