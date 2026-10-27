import TrackSubjectIndex from "@/app/ai-ml/components/TrackSubjectIndex";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getTrack } from "@/lib/content/academyTracks";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function BackendEngineeringPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  return (
    <TrackSubjectIndex
      trackId="backend-engineering"
      subject={getTrack("backend-engineering").subjects[0]}
      view={view}
    />
  );
}
