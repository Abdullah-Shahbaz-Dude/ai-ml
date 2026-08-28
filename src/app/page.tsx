import Image from "next/image";
import Link from "next/link";
import logo from "./logo.png";

export default function Home() {
  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 -mb-10 overflow-x-hidden sm:-mt-12 sm:-mb-12">
      <main className="relative">
        <section className="relative flex min-h-[93vh] flex-col items-center justify-center overflow-hidden bg-slate-50 py-12 md:h-[93vh] md:py-0">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-slate-50 to-fuchsia-50" />
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden
          >
            {/* <Image
              src={logo}
              alt=""
              className="absolute right-[-20%] bottom-[-5%] h-[min(120vh,1000px)] w-auto max-w-none object-contain opacity-[0.16]"
              priority
            /> */}
          </div>
          <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
            <h1 className="mb-6 text-4xl font-semibold leading-none tracking-tight text-slate-900 sm:text-6xl md:mb-8 md:text-8xl">
              Master the{" "}
              <span className="italic font-serif text-indigo-600">Theory</span>{" "}
              of Intelligence.
            </h1>
            <h1 className="mx-auto mt-10 max-w-2xl text-base font-bold leading-relaxed text-indigo-900 sm:text-xl md:mt-20 md:text-2xl">
              Explore Learning Paths
            </h1>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Comprehensive AI education from fundamentals to production. Choose
              your learning journey.
            </p>
          </div>

          <div className="relative z-10 mx-auto mt-10 w-full max-w-7xl px-6">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 md:grid-cols-8">
              <Link
                href="/learn/python"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(249,115,22,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-orange-200 bg-orange-100 text-orange-600">
                    <span className="material-symbols-outlined text-[20px]">
                      code
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      Python
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Foundation
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/learn/math-for-ai"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(236,72,153,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-pink-200 bg-pink-100 text-pink-600">
                    <span className="material-symbols-outlined text-[20px]">
                      functions
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      Math for AI
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Foundation
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/learn/data-handling"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(37,99,235,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-100 text-blue-600">
                    <span className="material-symbols-outlined text-[20px]">
                      dataset
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      Data Handling
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Processing
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/learn/machine-learning"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(16,185,129,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-100 text-emerald-600">
                    <span className="material-symbols-outlined text-[20px]">
                      smart_toy
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      Machine
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Learning
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/learn/deep-learning"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(244,63,94,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-100 text-rose-600">
                    <span className="material-symbols-outlined text-[20px]">
                      bolt
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      Deep
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Learning
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/learn/ai-specializations"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(147,51,234,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-200 bg-purple-100 text-purple-600">
                    <span className="material-symbols-outlined text-[20px]">
                      memory
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      AI
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Specializations
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/learn/generative-ai-llms"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(220,38,38,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-red-100 text-red-600">
                    <span className="material-symbols-outlined text-[20px]">
                      auto_awesome
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      Generative AI
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      LLMs & GPT
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/learn/ai-engineering"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-100/60 p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(71,85,105,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300/70 bg-white text-slate-900">
                    <span className="material-symbols-outlined text-[20px]">
                      engineering
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      AI Engineering
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Production
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
