const stages = [
  {
    number: 1,
    name: "Math Foundations",
    status: "In Progress",
    description:
      "Vectors, dot product, chain rule, and linear algebra intuition that every later post links back to.",
  },
  {
    number: 2,
    name: "Neural Networks",
    status: "Upcoming",
    description:
      "Perceptrons, activations, backpropagation, and the first full training loops.",
  },
  {
    number: 3,
    name: "Optimization",
    status: "Upcoming",
    description:
      "Gradient descent series, momentum, Adam, and the geometry of loss landscapes.",
  },
  {
    number: 4,
    name: "Classic ML",
    status: "Upcoming",
    description:
      "Linear models, trees, SVMs, and evaluation — the toolkit that still matters.",
  },
  {
    number: 5,
    name: "CNNs",
    status: "Upcoming",
    description:
      "Convolution as a linear operator and why locality + weight sharing works.",
  },
  {
    number: 6,
    name: "Transformers",
    status: "Upcoming",
    description:
      "Attention mechanisms, scaling, and modern sequence models.",
  },
  {
    number: 7,
    name: "RAG & LLM Systems",
    status: "Upcoming",
    description:
      "Retrieval, reranking, evaluation, and building reliable LLM products.",
  },
  {
    number: 8,
    name: "Projects",
    status: "Upcoming",
    description:
      "End-to-end projects with theory first: autograd, nano-nets, and interactive demos.",
  },
  {
    number: 9,
    name: "AI Engineering",
    status: "Upcoming",
    description:
      "Shipping, monitoring, and maintaining models in production with real constraints.",
  },
];

function badgeClasses(status: string) {
  if (status === "Completed") return "border-emerald-300 bg-emerald-50 text-emerald-700";
  if (status === "In Progress") return "border-amber-300 bg-amber-50 text-amber-700";
  return "border-slate-200 bg-slate-100 text-slate-600";
}

export default function RoadmapPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Roadmap</h1>
        <p className="text-sm text-slate-600">
          <span className="font-medium text-slate-700">
            Currently in Stage 1 — week 1 of vectors.
          </span>{" "}
          Update this line weekly.
        </p>
      </header>

      <div className="space-y-4">
        {stages.map((s) => (
          <div
            key={s.number}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm shadow-slate-200/60"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-800">
                  {s.number}
                </span>
                <h2 className="text-sm font-semibold text-slate-900">{s.name}</h2>
              </div>
              <span className={`rounded-full border px-3 py-1 text-[11px] ${badgeClasses(s.status)}`}>
                {s.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{s.description}</p>
            <p className="mt-3 text-[11px] text-slate-500">
              Links to articles + projects will appear here once the MDX content system is connected.
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

