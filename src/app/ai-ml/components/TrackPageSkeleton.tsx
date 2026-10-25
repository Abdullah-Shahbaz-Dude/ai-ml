export default function TrackPageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#f7f9fb] text-[#0F172A]">
      <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="space-y-3 sm:space-y-4 max-w-5xl">
            <div className="h-14 sm:h-20 md:h-24 w-3/4 rounded-2xl bg-slate-200/70" />
            <div className="h-12 sm:h-18 md:h-20 w-1/2 rounded-2xl bg-slate-200/50" />
            <div className="h-10 sm:h-16 md:h-18 w-2/3 rounded-2xl bg-slate-200/30" />
          </div>
          <div className="mt-10 sm:mt-14 border-t border-slate-200/60 pt-8 sm:pt-10 flex flex-col sm:flex-row justify-between gap-6">
            <div className="h-6 w-72 rounded-lg bg-slate-200/50" />
            <div className="flex gap-3">
              <div className="h-12 w-36 rounded-xl bg-slate-200/60" />
              <div className="h-12 w-32 rounded-xl bg-slate-200/40" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
