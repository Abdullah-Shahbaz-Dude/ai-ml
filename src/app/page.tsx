import Link from "next/link";

export default function Home() {
  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 sm:-mt-12">
      <main className="relative">
        <section className="relative flex h-[921px] items-center justify-center overflow-hidden bg-slate-950">
          <div className="absolute inset-0 opacity-40">
            <img
              alt="Master the Theory of Intelligence"
              className="h-full w-full object-cover grayscale"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDfPq-5VGZtgD1XDJtRfGe5oekSqYrVkK8UIMZukiwmO4Q0iZFOcwbfxvmp8zfx9HClig3gtjonb7jGnWUy2sC7lzi9_nx8BVoVrNI_qXhTag2-sD102ZYKhzmbK5nSGYPZVStzcHaX-57Vdz1SYkjzfnhxFR1jPCfepZJhzCBDGRMC4a8ylHRALCSQxS8qhTtJvgpA3uANxctV3DoxUJUKKkgFA1sDSmrcO7WF0-KDhslQozxTDlNl-JSR0tyvu6KLgzvOqRikKzkJ"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/50" />
          <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
            <span className="mb-6 block text-[12px] font-semibold uppercase tracking-[0.2em] text-indigo-200/80">
              Advanced Research Hub
            </span>
            <h1 className="mb-8 text-6xl font-semibold tracking-tight text-white md:text-8xl leading-none">
              Master the{" "}
              <span className="italic font-serif text-indigo-300">Theory</span>{" "}
              of Intelligence.
            </h1>
            <p className="mx-auto mb-12 max-w-2xl text-xl leading-relaxed text-slate-300 md:text-2xl">
              A sanctuary for deep learning, exploring the intersection of
              biological cognitive science and synthetic architectures.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/learn"
                className="rounded-full bg-indigo-700 px-8 py-4 text-lg font-medium text-white shadow-xl shadow-indigo-700/20 transition-all hover:scale-105 active:scale-95"
              >
                Explore Tracks
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-white/20 bg-white/10 px-8 py-4 text-lg font-medium text-white backdrop-blur-md transition-all hover:bg-white/20"
              >
                Join the Lab
              </Link>
            </div>
          </div>
          <div className="absolute bottom-12 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-white/40">
            <span className="text-[10px] font-semibold uppercase tracking-widest">
              Scroll to Discover
            </span>
            <div className="h-12 w-px bg-gradient-to-b from-white/40 to-transparent" />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid auto-rows-[240px] grid-cols-1 gap-6 md:grid-cols-12">
            <div className="glass-card group relative overflow-hidden rounded-xl md:col-span-8 md:row-span-2">
              <div className="absolute inset-0">
                <img
                  alt="Core Curriculum"
                  className="h-full w-full object-cover opacity-10 transition-transform duration-700 group-hover:scale-110"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuD_8fRPH4wOYCZ7NlUHVQYe0FwI-T_HNNHweYD4HFEdwhJlv6RSh8XaW2gKPwPb13WAWK0T_L7Y509O4DZtY3hT2aVD6Z3IsQl-c2CeA-h-aAPDngoU2w4EtnD-thc-JVLnI1tCIKs0kg4qBEEB38VgXVyh_3Af-01PUGBkM4gTiqIPOEytwKGHTcoyfr_tZHm_Vjkqd9E4jRSqt5e-bq9HIAFrbOfEhu8yTxgFAxoOFAhOGf7fkW3ugs95hDAsyaSI2DekOcf3oMaD"
                />
              </div>
              <div className="relative flex h-full flex-col justify-end p-10">
                <div className="mb-auto">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-indigo-700">
                    Pathways 01
                  </span>
                </div>
                <h2 className="mb-4 text-4xl font-semibold tracking-tight text-slate-900">
                  Neural Architectures
                </h2>
                <p className="mb-6 max-w-md text-lg leading-relaxed text-slate-600">
                  From perceptrons to transformers. A comprehensive journey
                  through the structural foundations of modern cognition.
                </p>
                <Link
                  href="/learn/deep-learning"
                  className="flex items-center gap-2 text-sm font-semibold text-indigo-700 transition-transform group-hover:translate-x-2"
                >
                  View Syllabus <span aria-hidden>→</span>
                </Link>
              </div>
            </div>

            <div className="glass-card flex flex-col justify-between rounded-xl p-8 md:col-span-4">
              <div>
                <div className="mb-4 text-indigo-700">science</div>
                <h3 className="mb-2 text-xl font-semibold text-slate-900">
                  Research Lab
                </h3>
                <p className="text-sm text-slate-500">
                  Collaborative sandboxes for testing experimental models.
                </p>
              </div>
              <div className="flex items-center -space-x-2">
                <div className="h-8 w-8 overflow-hidden rounded-full border-2 border-white bg-slate-200">
                  <img
                    alt="Researcher 1"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAbgllG_PG7kLTEY9M7M4o-eyfV5sAQdsOH5BNg6KFfDZAA4i7mAhTvQUS1yOra_0wHIFcRKq5XvLyV3n0038_ILENODTgbOE3gq2MJ4gzvkE6hxFSZxTwEy5zr6e9TM40j-KM2Yk181UQva2upzpmqi17BBqVCRiD9IkcipRT_rtEV28xh1Yb-Boyc4J9VaCzTgpgFoS8OtLNn7uNLM22SfOvH9U7OLSC-73rCO76i6BLehphSoCTSsDpPIE0EeLtD2j1AhpwNT-HX"
                  />
                </div>
                <div className="h-8 w-8 overflow-hidden rounded-full border-2 border-white bg-slate-200">
                  <img
                    alt="Researcher 2"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDpO3IrwG80bg3X75rDRMaLE8vBK1MwjCI2eBGqAKCiGYSh0c--RJzzhhGT7n1LXQdKGqHCz-aoyRoxWZrC_jRinNULnRd6m_7weqC062SQf4FVhMd7PW6V3W4BNJjNQ8VHm-xdxYWf4HJ5KE5txewLo9h-y5cCI_-1SQrm6URzrxnewZ9GljRWUi1szd02Q_jMIfDO22o4GoUJE8rh8Y0Ul0yg1Nn717mPyaXfP3CrOzyeq6uxhw99zHSiUKj4EFOKBKZyWIz7SwVw"
                  />
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-[10px] font-bold text-indigo-700">
                  +12
                </div>
              </div>
            </div>

            <div className="glass-card flex flex-col justify-between rounded-xl p-8 md:col-span-4">
              <div>
                <div className="mb-4 text-indigo-700">auto_stories</div>
                <h3 className="mb-2 text-xl font-semibold text-slate-900">
                  Lexicon
                </h3>
                <p className="text-sm text-slate-500">
                  An exhaustive database of terminology and mathematical
                  definitions.
                </p>
              </div>
              <Link
                href="/papers"
                className="w-full rounded-lg border border-slate-200 py-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-700 transition-colors hover:bg-slate-50"
              >
                Open Library
              </Link>
            </div>

            <div className="relative flex flex-col justify-center overflow-hidden rounded-xl bg-indigo-700 p-8 text-white md:col-span-4">
              <div className="absolute -bottom-8 -right-8 opacity-10">
                school
              </div>
              <h3 className="mb-2 text-2xl font-semibold">Scholar Program</h3>
              <p className="mb-6 text-sm text-indigo-100">
                Apply for the 2024 Fellowship in Synthetic Intelligence.
              </p>
              <Link
                href="/roadmap"
                className="text-sm underline decoration-indigo-300 underline-offset-4"
              >
                Learn More
              </Link>
            </div>

            <div className="glass-card flex items-center gap-10 rounded-xl p-8 md:col-span-8">
              <div className="hidden h-32 w-32 flex-shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:block">
                <img
                  alt="Algorithm Spotlight"
                  className="h-full w-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAzDLTfGtEN458__ds03YF4OVBg2qQjN-07t0nfwL__1gg_YpBMYv7F8r7I9C-U8bF_9La9mp7bK1BN9h1UoDbtIwx_LZgZrfmeP7MxuBiUrghJdGqgroN0lfz5kVFEBmekzVl9_2gHkGnr5WfXGVD_UbPcs7ZLt2tavZn7mGyd3kqPcVM-cSsFiH6EAbPfuYJxZCeoGzLcnZDcMOo9Q2apBAd4mpfR3j272qYkdwHuLXgl9ucC8G1QkYL7i7vJYtTa4ENX9Uny3Hae"
                />
              </div>
              <div>
                <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Daily Insight
                </span>
                <h3 className="mb-2 text-2xl font-semibold text-slate-900">
                  The Geometry of Latent Space
                </h3>
                <p className="line-clamp-2 text-sm text-slate-600">
                  Exploring how high-dimensional vectors organize conceptual
                  relationships in modern large language models.
                </p>
                <div className="mt-4 flex items-center gap-4 text-xs font-semibold text-slate-400">
                  <span>12 min read</span>
                  <span>4.2k scholars</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 py-12">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 text-center md:grid-cols-4">
            <div>
              <div className="text-3xl font-semibold text-indigo-700">
                850k+
              </div>
              <div className="mt-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Papers Indexed
              </div>
            </div>
            <div>
              <div className="text-3xl font-semibold text-indigo-700">120+</div>
              <div className="mt-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Active Tracks
              </div>
            </div>
            <div>
              <div className="text-3xl font-semibold text-indigo-700">42</div>
              <div className="mt-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Global Labs
              </div>
            </div>
            <div>
              <div className="text-3xl font-semibold text-indigo-700">15k</div>
              <div className="mt-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Certifications
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-20 text-center">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 text-4xl font-semibold tracking-tight text-slate-900">
              Ready to advance human knowledge?
            </h2>
            <p className="mb-10 text-xl leading-relaxed text-slate-600">
              Join a global collective of scholars, engineers, and philosophers
              dedicated to the rigorous study of intelligence in all its forms.
            </p>
            <div className="inline-flex flex-col gap-6 sm:flex-row">
              <Link
                href="/learn"
                className="rounded-full bg-indigo-700 px-12 py-4 font-semibold text-white shadow-lg shadow-indigo-700/30 transition-transform hover:-translate-y-1"
              >
                Create Account
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-slate-200 px-12 py-4 font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                Request a Demo
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
