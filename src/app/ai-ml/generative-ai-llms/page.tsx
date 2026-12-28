import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("generative-ai-llms");

export default function GenerativeAiLlmsPage() {
  return (
    <TrackSubjectIndex
      trackId="generative-ai-llms"
      subject={getTrack("generative-ai-llms").subjects[0]}
    />
  );
}
