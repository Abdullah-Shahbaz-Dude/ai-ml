import AcademySubjectIndexClient from "@/app/academy/components/AcademySubjectIndexClient";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtras } from "@/lib/content/courseExtras";
import { getLearnVideos } from "@/lib/content/learnVideos";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import {
  type AcademyTrackId,
  type TrackSubject,
  getTrack,
  getTrackModules,
  trackSubjectHref,
} from "@/lib/content/academyTracks";
import { getTrackSubjectConcepts } from "@/lib/content/concepts";

type Props = {
  trackId: AcademyTrackId;
  subject: TrackSubject;
  view: AcademyIndexView;
};

/** Per-subject lesson videos, falling back to the track's YouTube channel. */
function subjectVideos(trackId: AcademyTrackId, slug: string) {
  const videos = getAcademyVideos(getTrack(trackId).grade, slug);
  return {
    ...videos,
    channelUrl: videos.channelUrl ?? getLearnVideos(trackId).channelUrl,
  };
}

/** Chapter/topic index for one subject of an academy-format AI & ML track. */
export default async function TrackSubjectIndex({ trackId, subject, view }: Props) {
  const track = getTrack(trackId);
  // Legacy "exercise"/"examples" views map to the chapter directory, as in academy math.
  const activeView = view === "exercise" || view === "examples" ? "theory" : view;

  const subjectTabs = track.subjects.map((s) => ({
    slug: s.slug,
    label: s.label,
    count: getTrackModules(trackId, s.slug).reduce((n, m) => n + m.lessons.length, 0),
    href: trackSubjectHref(track, s.slug),
  }));

  const concepts = await getTrackSubjectConcepts(trackId, subject.slug);

  return (
    <AcademySubjectIndexClient
      key={subject.slug}
      grade={track.grade}
      subjectSlug={subject.slug}
      subjectKicker={subject.label}
      subjectTitle={`${subject.label} (${track.label})`}
      heroLine={track.heroLine}
      baseHref={trackSubjectHref(track, subject.slug)}
      subjectTabs={subjectTabs}
      modules={getTrackModules(trackId, subject.slug)}
      activeView={activeView}
      videos={activeView === "lectures" ? subjectVideos(trackId, subject.slug) : null}
      extras={
        isCourseExtraKind(activeView)
          ? getAcademyExtras(track.grade, subject.slug, activeView)
          : null
      }
      concepts={concepts}
    />
  );
}
