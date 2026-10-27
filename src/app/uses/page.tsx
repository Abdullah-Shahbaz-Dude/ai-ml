import PageHero, { PAGE_BODY } from "@/components/PageHero";
export default function UsesPage() {
  return (
    <>
      <PageHero title={<>Uses</>} subtitle={<>A simple page listing tools, setup, and learning resources.</>} />
    <section className={`${PAGE_BODY} space-y-6`}>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-900">Hardware</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Laptop: (add)</li>
            <li>CPU/GPU: (add)</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-900">Coding setup</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Editor: Cursor / VS Code</li>
            <li>Languages: Python, TypeScript</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-900">ML libraries</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>NumPy</li>
            <li>PyTorch</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-900">Learning</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Karpathy</li>
            <li>Raschka</li>
            <li>Professor Leonard</li>
          </ul>
        </div>
      </div>
    </section>
    </>
  );
}

