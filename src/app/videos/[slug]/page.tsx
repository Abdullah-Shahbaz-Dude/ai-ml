import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Video Explanation",
  robots: { index: false, follow: true },
};

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function VideoPage({ params }: Props) {
  const { slug } = await params;
  return (
    <section className="space-y-3">
      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
        Videos
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        {slug.replaceAll("-", " ")}
      </h1>
      <p className="max-w-2xl text-sm text-slate-600">
        Placeholder. Next step: render from MDX and embed YouTube (or local)
        video with a consistent layout.
      </p>
    </section>
  );
}

