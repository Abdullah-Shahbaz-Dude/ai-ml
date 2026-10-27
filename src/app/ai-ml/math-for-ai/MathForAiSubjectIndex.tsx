import AcademySubjectIndexClient from "@/app/academy/components/AcademySubjectIndexClient";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtras } from "@/lib/content/courseExtras";
import { getLearnVideos } from "@/lib/content/learnVideos";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import {
  MATH_FOR_AI_GRADE,
  MATH_FOR_AI_SUBJECTS,
  getMathForAiModules,
  mathForAiSubjectHref,
} from "@/lib/content/mathForAi";

type Props = {
  subject: (typeof MATH_FOR_AI_SUBJECTS)[number];
  view: AcademyIndexView;
};

/** Per-subject lesson videos, falling back to the track's YouTube channel. */
function subjectVideos(slug: string) {
  const videos = getAcademyVideos(MATH_FOR_AI_GRADE, slug);
  return {
    ...videos,
    channelUrl: videos.channelUrl ?? getLearnVideos("math-for-ai").channelUrl,
  };
}

export default function MathForAiSubjectIndex({ subject, view }: Props) {
  // Legacy "exercise"/"examples" views map to the chapter directory, as in academy math.
  const activeView = view === "exercise" || view === "examples" ? "theory" : view;

  const subjectTabs = MATH_FOR_AI_SUBJECTS.map((s) => ({
    slug: s.slug,
    label: s.label,
    count: getMathForAiModules(s.slug).reduce((n, m) => n + m.lessons.length, 0),
    href: mathForAiSubjectHref(s.slug),
  }));

  return (
    <AcademySubjectIndexClient
      key={subject.slug}
      grade={MATH_FOR_AI_GRADE}
      subjectSlug={subject.slug}
      subjectKicker={subject.label}
      subjectTitle={`${subject.label} for AI`}
      heroLine="MATH FOR AI • FROM ZERO TO MODELS."
      baseHref={mathForAiSubjectHref(subject.slug)}
      subjectTabs={subjectTabs}
      modules={getMathForAiModules(subject.slug)}
      activeView={activeView}
      videos={activeView === "lectures" ? subjectVideos(subject.slug) : null}
      extras={
        isCourseExtraKind(activeView)
          ? getAcademyExtras(MATH_FOR_AI_GRADE, subject.slug, activeView)
          : null
      }
    />
  );
}
