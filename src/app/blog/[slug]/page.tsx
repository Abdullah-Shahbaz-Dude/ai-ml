type Props = {
  params: Promise<{ slug: string }>;
};

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;

  return (
    <section className="space-y-3">
      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
        Blog
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        {slug.replaceAll("-", " ")}
      </h1>
      <p className="max-w-2xl text-sm text-slate-600">
        Placeholder. Next step: render from MDX with breadcrumbs, metadata row,
        series navigation, TOC sidebar, related posts, and newsletter signup.
      </p>
    </section>
  );
}

