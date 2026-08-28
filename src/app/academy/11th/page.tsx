import Link from "next/link";
import AcademyGradeSubjectCards from "../components/AcademyGradeSubjectCards";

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

      <AcademyGradeSubjectCards grade="11th" />
    </div>
  );
}
