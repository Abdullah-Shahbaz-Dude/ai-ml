import Link from "next/link";
import PageHero, { PAGE_BODY } from "@/components/PageHero";

const videos = [
  {
    slug: "eigenvectors-intuition",
    title: "Eigenvectors: intuition-first",
    description: "Why eigenvectors are the ‘unmixed’ axes of a transformation.",
  },
];

export default function VideosIndexPage() {
  return (
    <>
      <PageHero title={<>Videos</>} subtitle={<>Short, focused explanations paired with posts and projects.</>} />
    <section className={`${PAGE_BODY} space-y-6`}>

      <div className="grid gap-4">
        {videos.map((v) => (
          <Link
            key={v.slug}
            href={`/videos/${v.slug}`}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm shadow-slate-200/60 transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-slate-100"
          >
            <h2 className="text-sm font-semibold text-slate-900">{v.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{v.description}</p>
          </Link>
        ))}
      </div>
    </section>
    </>
  );
}

