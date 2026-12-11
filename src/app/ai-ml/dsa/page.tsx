import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const revalidate = 86400;

export default function DsaPage() {
  return (
    <TrackSubjectIndex
      trackId="dsa"
      subject={getTrack("dsa").subjects[0]}
    />
  );
}
