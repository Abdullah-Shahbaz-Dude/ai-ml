type Props = {
  params: { slug: string };
};

export default function VideoPage({ params }: Props) {
  const { slug } = params;
  return (
    <section className="space-y-3">
      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
        Videos
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
        {slug.replaceAll("-", " ")}
      </h1>
      <p className="max-w-2xl text-sm text-slate-300">
        Placeholder. Next step: render from MDX and embed YouTube (or local)
        video with a consistent layout.
      </p>
    </section>
  );
}

