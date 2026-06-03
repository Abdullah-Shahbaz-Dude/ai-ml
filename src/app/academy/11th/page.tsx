import Link from "next/link";

export default function EleventhClassPage() {
  return (
    <div className="py-6">
      <div className="mb-10">
        <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-400">
          <Link
            href="/academy"
            className="hover:text-indigo-600 transition-colors"
          >
            Accedmy
          </Link>
          <span className="material-symbols-outlined text-[14px]">
            chevron_right
          </span>
          <span className="text-indigo-700">11th</span>
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Class 11th
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          Choose a subject to view theory and solved book questions.
        </p>
      </div>

      <div className="mx-auto max-w-[1280px]">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/academy/11th/physics",
              title: "Physics",
              description: "Concepts, numericals, and solved exercises.",
              icon: "science",
            },
            {
              href: "/academy/11th/math",
              title: "Math",
              description:
                "Practice problems, formulas, and chapter-wise prep.",
              icon: "calculate",
            },
            {
              href: "/academy/11th/biology",
              title: "Biology",
              description: "Diagrams, definitions, and key questions.",
              icon: "biotech",
            },
            {
              href: "/academy/11th/chemistry",
              title: "Chemistry",
              description: "Reactions, notes, and solved book questions.",
              icon: "experiment",
            },
            {
              href: "/academy/11th/computer",
              title: "Computer",
              description: "Fundamentals, theory, and important questions.",
              icon: "computer",
            },
          ].map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-8 transition-all hover:border-indigo-300"
            >
              <span className="material-symbols-outlined mb-6 block text-3xl text-indigo-800">
                {s.icon}
              </span>
              <h3 className="mb-2 text-[24px] font-medium leading-[1.4] text-slate-900">
                {s.title}
              </h3>
              <p className="text-sm text-slate-600">{s.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
