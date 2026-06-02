const sections = [
  {
    title: "Optimization",
    papers: [
      {
        title: "SGD and variants",
        summary:
          "How simple stochastic gradient descent and its momentum-based cousins actually move on a loss surface.",
      },
    ],
  },
  {
    title: "Architectures (CNNs / Transformers)",
    papers: [
      {
        title: "Attention Is All You Need",
        summary:
          "The original transformer paper — sequence modeling with attention instead of recurrence.",
      },
    ],
  },
  {
    title: "Generative Models",
    papers: [
      {
        title: "Diffusion Models",
        summary:
          "Turning noise into structure with a forward noising process and a learned denoiser.",
      },
    ],
  },
  {
    title: "RAG & LLM Systems",
    papers: [
      {
        title: "Retrieval-Augmented Generation",
        summary:
          "Combining parametric knowledge in an LLM with non-parametric retrieval over external data.",
      },
    ],
  },
];

import CatalogShell from "../components/CatalogShell";

export default function PapersPage() {
  return (
    <CatalogShell
      activeHref="/papers"
      title="Papers"
      subtitle="Research"
      icon="article"
    >
      <section className="space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Research Papers
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            A place to collect paper breakdowns by theme. Each entry will
            eventually link to a full blog post that explains the paper from
            first principles.
          </p>
        </header>

        <div className="space-y-4">
          {sections.map((section) => (
            <div
              key={section.title}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <h2 className="text-sm font-semibold text-slate-900">
                {section.title}
              </h2>
              <ul className="mt-2 space-y-2 text-sm text-slate-600">
                {section.papers.map((paper) => (
                  <li key={paper.title}>
                    <p className="font-medium text-slate-900">{paper.title}</p>
                    <p className="text-xs text-slate-500">{paper.summary}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      (Later this will link to a /blog/[slug] breakdown.)
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </CatalogShell>
  );
}
