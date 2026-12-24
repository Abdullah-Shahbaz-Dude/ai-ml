import TrackSubjectIndex, {
  trackSubjectMetadata,
} from "@/app/ai-ml/components/TrackSubjectIndex";
import { getTrack } from "@/lib/content/academyTracks";

export const dynamic = "force-static";
export const metadata = trackSubjectMetadata("dsa");

export default function DsaPage() {
  return (
    <TrackSubjectIndex
      trackId="dsa"
      subject={getTrack("dsa").subjects[0]}
    />
  );
}
