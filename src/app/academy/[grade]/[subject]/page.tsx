import Link from "next/link";
import PageHero, { PAGE_BODY } from "@/components/PageHero";

type Props = {
  params: Promise<{ grade: string; subject: string }>;
};

export default async function AcademySubjectPage({ params }: Props) {
  const { grade, subject } = await params;

  const title = `${grade.toUpperCase()} · ${subject
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ")}`;

  return (
    <>
      <PageHero
        eyebrow={
          <div className="flex items-center gap-2">
            <Link href="/academy" className="hover:text-[#0F172A] transition-colors">
              Academy
            </Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <Link href={`/academy/${grade}`} className="hover:text-[#0F172A] transition-colors">
              {grade}
            </Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span>{subject}</span>
          </div>
        }
        title={title}
        subtitle="Content will appear here."
      />

      <div className={PAGE_BODY}>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
          Coming soon.
        </div>
      </div>
    </>
  );
}
