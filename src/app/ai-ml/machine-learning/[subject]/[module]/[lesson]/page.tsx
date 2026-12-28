import type { Metadata } from "next";
import { generateTrackLessonParams } from "@/lib/content/academyRouteIndex";
import TrackLessonPage, {
  type TrackLessonParams,
  trackLessonMetadata,
} from "@/app/ai-ml/components/TrackLessonPage";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return generateTrackLessonParams("machine-learning");
}

export async function generateMetadata(props: {
  params: Promise<TrackLessonParams>;
}): Promise<Metadata> {
  return trackLessonMetadata("machine-learning", await props.params);
}

export default async function Page(props: { params: Promise<TrackLessonParams> }) {
  return <TrackLessonPage trackId="machine-learning" params={await props.params} />;
}
