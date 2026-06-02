import Link from "next/link";
import { getCategories } from "@/lib/ai-lab/catalog";
import CatalogShell from "../components/CatalogShell";

export default function AiLabPage() {
  const categories = getCategories();

  return (
    <CatalogShell
      activeHref="/ai-lab"
      title="AI Lab"
      subtitle="Experiments"
      icon="science"
    >
      <section className="space-y-8">
        <header className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
            AI LAB
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            AI LAB – interactive intuition
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            A sandbox for visualizing the math and mechanics behind machine
            learning and AI. Browse by category, then topic, to open each
            visualization.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Categories</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/ai-lab/${cat.slug}`}
                  className="block rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
                >
                  <h3 className="text-sm font-semibold text-slate-900">
                    {cat.title}
                  </h3>
                  {cat.description ? (
                    <p className="mt-1 text-xs text-slate-600">
                      {cat.description}
                    </p>
                  ) : null}
                  <p className="mt-2 text-[11px] font-medium text-emerald-600">
                    Open topics →
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </section>
    </CatalogShell>
  );
}
