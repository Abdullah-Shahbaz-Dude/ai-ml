import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getTrack } from "@/lib/content/academyTracks";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function DsaPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  return (
    <TrackSubjectIndex
      trackId="dsa"
      subject={getTrack("dsa").subjects[0]}
      view={view}
    />
  );
}
