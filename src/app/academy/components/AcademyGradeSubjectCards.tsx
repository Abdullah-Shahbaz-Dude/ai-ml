import Link from "next/link";

type SubjectCard = {
  slug: string;
  title: string;
  description: string;
  icon: string;
  comingSoon?: boolean;
};

const SUBJECTS: SubjectCard[] = [
  {
    slug: "math",
    title: "Math",
    description: "Practice problems, formulas, and chapter-wise prep.",
    icon: "calculate",
  },
  {
    slug: "physics",
    title: "Physics",
    description: "Concepts, numericals, and solved exercises.",
    icon: "science",
  },
  {
    slug: "computer",
    title: "Computer",
    description: "Fundamentals, theory, and important questions.",
    icon: "computer",
  },
  {
    slug: "biology",
    title: "Biology",
    description: "Diagrams, definitions, and key questions.",
    icon: "biotech",
    comingSoon: true,
  },
  {
    slug: "chemistry",
    title: "Chemistry",
    description: "Reactions, notes, and solved book questions.",
    icon: "experiment",
    comingSoon: true,
  },
  {
    slug: "english",
    title: "English",
    description: "Reading, grammar, and composition.",
    icon: "menu_book",
    comingSoon: true,
  },
];

function SubjectCardBody({ subject }: { subject: SubjectCard }) {
  return (
    <>
      <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-[#0F172A]">
        <span className="material-symbols-outlined text-2xl">
          {subject.icon}
        </span>
      </div>
      <div className="mb-2 flex items-center gap-2">
        <h3 className="text-xl font-bold tracking-tight text-[#0F172A]">
          {subject.title}
        </h3>
        {subject.comingSoon ? (
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
            Coming soon
          </span>
        ) : null}
      </div>
      <p className="text-sm text-slate-600 leading-relaxed">{subject.description}</p>
    </>
  );
}

export default function AcademyGradeSubjectCards({ grade }: { grade: string }) {
  return (
    <div className="mx-auto max-w-[1280px]">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SUBJECTS.map((subject) =>
          subject.comingSoon ? (
            <div
              key={subject.slug}
              className="rounded-3xl border border-slate-200/60 bg-white p-7 opacity-50 shadow-2xs"
            >
              <SubjectCardBody subject={subject} />
            </div>
          ) : (
            <Link
              key={subject.slug}
              href={`/academy/${grade}/${subject.slug}`}
              className="group cursor-pointer rounded-3xl border border-slate-200/70 bg-white p-7 transition-all hover:border-slate-300 hover:shadow-xl hover:-translate-y-1"
            >
              <SubjectCardBody subject={subject} />
            </Link>
          ),
        )}
      </div>
    </div>
  );
}
