import Link from "next/link";
import DashboardToolHeading from "./DashboardToolHeading";
import { dashboardMockPapersHref, type StudyScope } from "@/lib/dashboard/toolRoutes";
import { getPublishedMockPaper, listPublishedMockPapers } from "@/lib/mock-papers/catalog";
import AuthoredMockSession from "@/app/academy/exam-prep/mock-papers/[slug]/AuthoredMockSession";

const linkStyle = "rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold dark:border-neutral-800";
const primary = "rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-bold text-white dark:bg-[#00D2B4] dark:text-[#0F172A]";
const subjectLabel = (subject: string) => subject === "math" ? "Mathematics" : subject === "computer" ? "Computer Science" : subject === "physics" ? "Physics" : subject;

export default function DashboardMockPapers({ scope, paperSlug }: { scope: StudyScope; paperSlug?: string }) {
  const browseHref = dashboardMockPapersHref(scope);
  const backHref = "/dashboard/tools/test-session?" + new URLSearchParams({grade:scope.grade,board:scope.board});
  const boardLabel = scope.board === "fbise" ? "Federal Board (FBISE)" : "Punjab Boards (BISE)";
  const papers = listPublishedMockPapers().filter(p => p.board === scope.board && p.grade === scope.grade);

  if (paperSlug) {
    const record = papers.some(p => p.slug === paperSlug) ? getPublishedMockPaper(paperSlug) : null;
    if (record) return (
      <div className="space-y-5">
        <AuthoredMockSession key={record.paper.slug} paper={record.paper} paperPdfHref={record.paperPdfHref} keyPdfHref={record.keyPdfHref} dashboardBackHref={browseHref} />
      </div>
    );
    return <>
      <DashboardToolHeading title="Mock paper unavailable" description="This paper is not published for your selected class and board." actions={<Link href={browseHref} prefetch={false} className={linkStyle}>Back to papers</Link>} />
      <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-slate-400">Choose one of the available published papers for your class.</p>
    </>;
  }

  return <>
    <DashboardToolHeading title="Browse mock papers" description={`Class ${scope.grade.replace("th", "")} · ${boardLabel} · Printable PDFs and timed practice`} actions={<Link href={backHref} prefetch={false} className={linkStyle}>← Board test session</Link>} />
    <p className="mb-5 text-sm text-slate-600 dark:text-slate-400">Original, independently authored practice papers, not official papers or predicted questions. Each published paper includes a question PDF, worked marking key and timed online mock.</p>
    {papers.length === 0 ? <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-slate-400">No original mock papers have been published for this class and board yet. You can continue practising in Board Test Session.</p> : (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {papers.map(p => <article key={p.slug} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
          <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">{subjectLabel(p.subject)} · {p.year}</p>
          <h2 className="mt-2 flex-1 text-xl font-black tracking-tight">{p.title}</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{p.timeMinutes} minutes · {p.totalMarks} marks</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={dashboardMockPapersHref(scope, p.slug)} prefetch={false} aria-label={`Open ${p.title}`} className={primary}>Open mock →</Link>
            <a href={p.paperPdfHref} download className={linkStyle}>Question PDF</a>
          </div>
        </article>)}
      </div>
    )}
  </>;
}
