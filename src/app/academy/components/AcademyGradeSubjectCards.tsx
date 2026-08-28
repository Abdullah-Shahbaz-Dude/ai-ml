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
      <span className="material-symbols-outlined mb-6 block text-3xl text-indigo-800">
        {subject.icon}
      </span>
      <div className="mb-2 flex items-center gap-2">
        <h3 className="text-[24px] font-medium leading-[1.4] text-slate-900">
          {subject.title}
        </h3>
        {subject.comingSoon ? (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
            Coming soon
          </span>
        ) : null}
      </div>
      <p className="text-sm text-slate-600">{subject.description}</p>
    </>
  );
}

export default function AcademyGradeSubjectCards({ grade }: { grade: string }) {
  return (
    <div className="mx-auto max-w-[1280px]">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SUBJECTS.map((subject) =>
          subject.comingSoon ? (
            <div
              key={subject.slug}
              className="rounded-2xl border border-slate-200 bg-white p-8 opacity-50"
            >
              <SubjectCardBody subject={subject} />
            </div>
          ) : (
            <Link
              key={subject.slug}
              href={`/academy/${grade}/${subject.slug}`}
              className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-8 transition-all hover:border-indigo-300"
            >
              <SubjectCardBody subject={subject} />
            </Link>
          ),
        )}
      </div>
    </div>
  );
}
