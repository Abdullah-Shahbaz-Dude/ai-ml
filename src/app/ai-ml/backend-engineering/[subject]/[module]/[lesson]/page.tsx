import type { Metadata } from "next";
import TrackLessonPage, {
  type TrackLessonParams,
  trackLessonMetadata,
} from "@/app/ai-ml/components/TrackLessonPage";

export async function generateMetadata(props: {
  params: Promise<TrackLessonParams>;
}): Promise<Metadata> {
  return trackLessonMetadata("backend-engineering", await props.params);
}

export default async function Page(props: { params: Promise<TrackLessonParams> }) {
  return <TrackLessonPage trackId="backend-engineering" params={await props.params} />;
}
