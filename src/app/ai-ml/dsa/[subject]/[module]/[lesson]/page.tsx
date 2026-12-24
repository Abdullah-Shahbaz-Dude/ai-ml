import type { Metadata } from "next";
import { generateTrackLessonParams } from "@/lib/content/academyRouteIndex";
import TrackLessonPage, {
  type TrackLessonParams,
  trackLessonMetadata,
} from "@/app/ai-ml/components/TrackLessonPage";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return generateTrackLessonParams("dsa");
}

export async function generateMetadata(props: {
  params: Promise<TrackLessonParams>;
}): Promise<Metadata> {
  return trackLessonMetadata("dsa", await props.params);
}

export default async function Page(props: { params: Promise<TrackLessonParams> }) {
  return <TrackLessonPage trackId="dsa" params={await props.params} />;
}
