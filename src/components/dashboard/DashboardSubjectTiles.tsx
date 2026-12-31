import Link from "next/link";
import { FlaskConical, Calculator, Monitor, Beaker, Dna } from "lucide-react";
import { dashboardAcademySubjectHref } from "@/lib/dashboard/toolRoutes";
import type { DashboardBoardId, DashboardGradeId } from "@/lib/dashboard/types";

const CORE_SUBJECTS = [
  { slug: "physics", title: "Physics", icon: FlaskConical, description: "Concepts, numericals, and solved exercises." },
  { slug: "math", title: "Mathematics", icon: Calculator, description: "Lessons, worked examples, and practice problems." },
  { slug: "computer", title: "Computer Science", icon: Monitor, description: "Fundamentals, theory, and practice questions." },
] as const;

const ADDITIONAL_SUBJECTS = [
  { slug: "chemistry", title: "Chemistry", icon: Beaker, description: "Explore available chemistry lessons and practice." },
  { slug: "biology", title: "Biology", icon: Dna, description: "Explore available biology lessons and practice." },
] as const;

type Tile = (typeof CORE_SUBJECTS)[number] | (typeof ADDITIONAL_SUBJECTS)[number];
function SubjectTileGroup({grade,board,subjects,title}: {grade:DashboardGradeId;board:DashboardBoardId;subjects:readonly Tile[];title:string}) {
  if (!subjects.length) return null;
  return (
    <section aria-label={title}>
      <h2 className="text-lg font-black">{title}</h2>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {subjects.map(subject => {
          const Icon = subject.icon;
          return (
            <Link
              key={subject.slug}
              data-dashboard-subject-tile={subject.slug}
              href={dashboardAcademySubjectHref({grade,board},subject.slug)}
              prefetch={false}
              className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#00D2B4] focus-visible:outline-2 focus-visible:outline-[#00D2B4] dark:border-neutral-800 dark:bg-[#0d0d0d]"
            >
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A] transition-colors group-hover:bg-[#0F172A] group-hover:text-[#00D2B4] dark:bg-[#161616] dark:text-white">
                <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h3 className="text-lg font-black tracking-tight">{subject.title}</h3>
              <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">{subject.description}</p>
              <span className="mt-4 text-sm font-bold text-teal-700 dark:text-[#00D2B4]">Open subject <span aria-hidden="true">→</span></span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/** The exact same subject tiles are shared by Overview and the Academy launcher. */
export default function DashboardSubjectTiles({grade,board,available}: {grade:DashboardGradeId;board:DashboardBoardId;available?:readonly string[]}) {
  const core = available ? CORE_SUBJECTS.filter(subject=>available.includes(subject.slug)) : CORE_SUBJECTS;
  const additional = available ? ADDITIONAL_SUBJECTS.filter(subject=>available.includes(subject.slug)) : [];
  return <>
    <SubjectTileGroup grade={grade} board={board} subjects={core} title="My subjects" />
    {additional.length > 0 && <div className="mt-6"><SubjectTileGroup grade={grade} board={board} subjects={additional} title="Other available subjects" /></div>}
  </>;
}
