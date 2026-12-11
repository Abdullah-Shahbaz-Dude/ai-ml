import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function GenerativeAiLlmsPage() {
  return (
    <TrackSubjectIndex
      trackId="generative-ai-llms"
      subject={getTrack("generative-ai-llms").subjects[0]}
    />
  );
}
