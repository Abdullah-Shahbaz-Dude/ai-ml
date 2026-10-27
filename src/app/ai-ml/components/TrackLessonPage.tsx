import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AcademyLessonView from "@/app/academy/components/AcademyLessonView";
import {
  type AcademyTrackId,
  getTrack,
  getTrackSubject,
  trackSubjectHref,
} from "@/lib/content/academyTracks";
import { buildPageMetadata } from "@/lib/seo";

export type TrackLessonParams = {
  subject: string;
  module: string;
  lesson: string;
};

function titleCase(slug: string) {
  return slug.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function trackLessonMetadata(
  trackId: AcademyTrackId,
  { subject, module, lesson }: TrackLessonParams,
): Metadata {
  const track = getTrack(trackId);
  const subjectLabel = getTrackSubject(trackId, subject)?.label ?? titleCase(subject);
  const lessonClean = titleCase(lesson);
  return buildPageMetadata({
    title: `${lessonClean} – ${subjectLabel} | ${track.label}`,
    description: `${track.lessonBlurb} for ${lessonClean} (${titleCase(module)}) in ${subjectLabel}.`,
    path: `${trackSubjectHref(track, subject)}/${module}/${lesson}`,
    type: "article",
    keywords: [lessonClean, subjectLabel, ...track.keywords],
  });
}

/** Lesson reader for an academy-format AI & ML track. */
export default function TrackLessonPage({
  trackId,
  params: { subject, module, lesson },
}: {
  trackId: AcademyTrackId;
  params: TrackLessonParams;
}) {
  const track = getTrack(trackId);
  if (!getTrackSubject(trackId, subject)) notFound();
  return (
    <AcademyLessonView
      grade={track.grade}
      subject={subject}
      module={module}
      lesson={lesson}
      baseHref={trackSubjectHref(track, subject)}
      gradeLabel={track.label}
      parentCrumbs={[
        { name: "Home", path: "/" },
        { name: "AI & ML", path: "/ai-ml" },
        { name: track.label, path: track.base },
      ]}
      educationalLevel={track.label}
    />
  );
}
