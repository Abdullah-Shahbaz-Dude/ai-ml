import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("python");

export default function PythonPage() {
  return (
    <TrackSubjectIndex
      trackId="python"
      subject={getTrack("python").subjects[0]}
    />
  );
}
