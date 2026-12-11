import AcademySubjectIndexClient from "@/app/academy/components/AcademySubjectIndexClient";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtrasAll } from "@/lib/content/courseExtras";
import { getLearnVideos } from "@/lib/content/learnVideos";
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
export default async function TrackSubjectIndex({ trackId, subject }: Props) {
  const track = getTrack(trackId);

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
      allModules={getTrackModules(trackId, subject.slug)}
      videos={subjectVideos(trackId, subject.slug)}
      extrasAll={getAcademyExtrasAll(track.grade, subject.slug)}
      concepts={concepts}
    />
  );
}
