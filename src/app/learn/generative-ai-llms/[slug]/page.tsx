import { notFound } from "next/navigation";

type Params = { slug: string };

export function generateStaticParams() {
  // Temporarily disable all generative-ai-llms routes - new section
  return [];
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  
  // Temporarily return simple content to fix build
  return (
    <div className="p-8 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Content Coming Soon</h1>
      <p className="mt-4 text-slate-600">Generative AI & LLMs content is being prepared.</p>
    </div>
  );
}
