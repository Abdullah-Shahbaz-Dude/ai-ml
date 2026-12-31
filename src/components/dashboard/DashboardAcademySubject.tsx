import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, ChevronDown, ClipboardCheck, Layers } from "lucide-react";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { getAcademySubjectMeta } from "@/lib/content/academyMetadata";
import DashboardToolHeading from "./DashboardToolHeading";
import DashboardChapterHero from "./DashboardChapterHero";
import chapterHeroManifest from "./chapter-hero-manifest.json";

type Props = {
  grade: string;
  subject: string;
  /** Board- and class-scoped dashboard subject path, without a trailing slash. */
  baseHref: string;
  backHref?: string;
};

const chapterHeroes: Record<string,{src:string;alt:string}> = chapterHeroManifest;
const subjectArtwork: Record<string,{src:string;alt:string}> = {
  physics: {src:"/images/dashboard-subjects/physics.svg",alt:"Pendulum motion, prism refraction and a wave trace"},
  math: {src:"/images/dashboard-subjects/math.svg",alt:"A geometric right triangle, parabola and circle"},
  computer: {src:"/images/dashboard-subjects/computer.svg",alt:"A laptop displaying code, connected server, desktop and phone"},
};

const actionStyle = "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-500 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-500 dark:border-neutral-700 dark:text-slate-200 dark:hover:text-[#00D2B4]";

/** An authenticated dashboard index of the same curriculum used by the public academy. */
export default function DashboardAcademySubject({ grade, subject, baseHref, backHref }: Props) {
  const modules = getAcademySubjectModules(grade, subject, baseHref.replace(/\/$/, "")).filter(module => module.lessons.length > 0);
  const { title } = getAcademySubjectMeta(grade, subject);
  const lessonCount = modules.reduce((sum, module) => sum + module.lessons.length, 0);
  const overviewArt = subjectArtwork[subject];

  return (
    <section aria-label={`${title} curriculum`} className="space-y-4">
      <DashboardToolHeading
        eyebrow="Academy"
        title={title}
        description="Explore textbook lessons, worked examples and practice in chapter order."
        actions={<>{backHref && <Link href={backHref} prefetch={false} className={actionStyle}>← Academy subjects</Link>}<span data-dashboard-subject-summary className="inline-flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-slate-300"><span className="inline-flex min-w-0 items-center gap-2"><BookOpen size={16} className="shrink-0" aria-hidden />{modules.length} {modules.length === 1 ? "chapter" : "chapters"} · {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}</span>{overviewArt && <span className="ml-1 shrink-0 border-l border-slate-200 pl-2 dark:border-neutral-700"><Image src={overviewArt.src} alt={overviewArt.alt} width={360} height={132} unoptimized className="h-auto w-28 sm:w-36" data-dashboard-subject-hero /></span>}</span></>}
      />
      {modules.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
          <h2 className="font-extrabold">No lessons available yet</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">There are no listed chapters for this class and subject.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {modules.map((module, index) => {
            const moduleSlug = module.lessons[0]?.href.slice(baseHref.replace(/\/$/,"").length + 1).split("/")[0];
            const hero = moduleSlug ? chapterHeroes[`${grade}/${subject}/${moduleSlug}`] : undefined;
            return (
            <details key={module.numberLabel + module.title} open={index === 0} className="group overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0d]">
              <summary className="flex cursor-pointer list-none items-center gap-3 p-4 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500 dark:hover:bg-neutral-900 [&::-webkit-details-marker]:hidden">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#00D2B4] text-sm font-black text-[#0F172A]">{module.numberLabel}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-base font-extrabold">{module.title}</h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"}</p>
                </div>
                <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
              </summary>
              {hero && <DashboardChapterHero hero={hero} initiallyOpen={index === 0} />}
              <ul className="divide-y divide-slate-100 border-t border-slate-100 dark:divide-neutral-800 dark:border-neutral-800">
                {module.lessons.map(lesson => (
                  <li key={lesson.href} className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{lesson.label}</p>
                      <Link href={lesson.href} prefetch={false} className="mt-1 inline-block break-words text-sm font-bold text-slate-900 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-500 dark:text-white dark:hover:text-[#00D2B4]">{lesson.title}</Link>
                      {!!lesson.subtopics?.length && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{lesson.subtopics.length} {lesson.subtopics.length === 1 ? "topic" : "topics"}</p>}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {!!lesson.exampleCount && <Link href={`${lesson.href}?tab=examples`} prefetch={false} className={actionStyle}><Layers size={13} aria-hidden /> Examples ({lesson.exampleCount})</Link>}
                      {!!lesson.questionCount && <Link href={`${lesson.href}?tab=exercise`} prefetch={false} className={actionStyle}><ClipboardCheck size={13} aria-hidden /> Practice ({lesson.questionCount})</Link>}
                      <Link href={lesson.href} prefetch={false} className="inline-flex items-center gap-1.5 rounded-lg bg-[#00D2B4] px-3 py-2 text-xs font-bold text-[#0F172A] hover:bg-[#00BCA2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500">Read lesson <ArrowRight size={14} aria-hidden /></Link>
                    </div>
                  </li>
                ))}
              </ul>
            </details>
          );})}
        </div>
      )}
    </section>
  );
}
