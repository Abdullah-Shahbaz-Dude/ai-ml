import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function PythonPage() {
  return (
    <TrackSubjectIndex
      trackId="python"
      subject={getTrack("python").subjects[0]}
    />
  );
}
