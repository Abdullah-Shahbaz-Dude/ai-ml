import PageHero, { PAGE_BODY } from "@/components/PageHero";
export default function MatrixMixingEigenvectorsPage() {
  return (
    <>
      <PageHero eyebrow={<>Learn / Math for AI</>} title={<>Matrix mixing &amp; eigenvectors (interactive)</>} subtitle={<>This is your original `matrix.html` embedded as a demo. Move the sliders to see how a symmetric matrix stretches space and how eigenvectors align with the ellipse axes.</>} />
    <section className={`${PAGE_BODY} space-y-4`}>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-lg shadow-slate-200/60">
        <div className="aspect-[16/11] w-full overflow-hidden rounded-xl border border-slate-200 bg-black">
          <iframe
            src="/demos/matrix.html"
            title="Matrix Mixing & Eigenvectors"
            className="h-full w-full"
          />
        </div>
        <p className="mt-3 text-[11px] text-slate-500">
          Tip: set mixing <b className="text-slate-700">b</b> → 0 to watch the
          mixing disappear.
        </p>
      </div>
    </section>
    </>
  );
}

