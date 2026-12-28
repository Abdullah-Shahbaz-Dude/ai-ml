import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("math-for-ai");

export default function MathForAiPage() {
  return (
    <TrackSubjectIndex
      trackId="math-for-ai"
      subject={getTrack("math-for-ai").subjects[0]}
    />
  );
}
