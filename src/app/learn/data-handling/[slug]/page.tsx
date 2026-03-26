import { notFound } from "next/navigation";

type Params = { slug: string };

export function generateStaticParams() {
  // Temporarily disable all data-handling routes - new section
  return [];
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  
  // Temporarily disabled to avoid MDX processing
  // const topics = getLearnSectionTopics("data-handling");
  // const meta = topics.find((t) => t.slug === slug);
  // if (!meta) notFound();

  return (
    <div className="p-8 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Content Coming Soon</h1>
      <p className="mt-4 text-slate-600">Data Handling for AI content is being developed. Check back soon!</p>
    </div>
  );
}
