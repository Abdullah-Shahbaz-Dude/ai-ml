import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "YAML for AI Engineering & MLOps Configuration",
  description:
    "Master YAML syntax, anchors, Kubernetes manifests, and ML pipeline configuration files for production AI engineering.",
  path: "/ai-ml/ai-engineering/yaml",
  keywords: ["YAML", "AI Engineering", "MLOps Config", "Kubernetes YAML"],
});

export default function GeminiStyleTutorial() {
  return (
    <div className="min-h-screen bg-[#fbfbfa] text-slate-900 antialiased selection:bg-emerald-100">
      <main className="mx-auto max-w-3xl px-6 py-10 pb-32">
        {/* AI Response Content */}
        <div className="mb-8 flex items-center justify-end gap-2">
          <button className="rounded-full p-2 transition-colors hover:bg-slate-100">
            <svg
              className="h-5 w-5 text-slate-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
              />
            </svg>
          </button>
          <button className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
            Share
          </button>
          <button className="rounded-full p-2 transition-colors hover:bg-slate-100">
            <svg
              className="h-5 w-5 text-slate-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
          </button>
        </div>

        <header className="mb-10 space-y-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-emerald-700">
            Learn / AI Engineering &amp; Production
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            YAML Practice Problems
          </h1>
          <p className="text-base leading-7 text-slate-600">
            A reading-friendly set of exercises you can use like a workbook.
          </p>
          <div className="h-px w-full bg-slate-200" />
        </header>

        <article className="prose prose-slate max-w-none text-[15px] leading-8 sm:text-[16px] lg:prose-lg prose-headings:tracking-tight prose-headings:text-slate-900 prose-h2:mt-10 prose-h2:mb-3 prose-h3:mt-7 prose-h3:mb-2 prose-a:text-emerald-700 prose-a:no-underline hover:prose-a:underline prose-strong:text-slate-900 prose-code:rounded prose-code:bg-slate-100 prose-code:px-1 prose-code:py-0.5 prose-code:text-slate-800 prose-code:before:content-none prose-code:after:content-none prose-pre:rounded-xl prose-pre:border prose-pre:border-slate-200 prose-pre:bg-slate-950 prose-pre:p-4 prose-pre:text-slate-100">
          <p>
            Here is a curated list of <strong>100 YAML problems</strong>{" "}
            tailored for{" "}
            <strong>Software Engineering, DevOps, and AI Infrastructure</strong>
            . They progress from <strong>beginner</strong> (syntax, keys) to{" "}
            <strong>basic intermediate</strong> (nesting, lists, anchors) to{" "}
            <strong>advanced</strong> (Kubernetes manifests, complex CI/CD
            workflows, performance tuning).
          </p>

          <p>
            These problems focus on operations that are{" "}
            <strong>all-time useful</strong> in production: container
            orchestration, deployment pipelines, infrastructure as code, and
            multi-service environment configuration.
          </p>

          <div className="not-prose rounded-xl border border-slate-200 bg-white/70 p-4 shadow-sm">
            <div className="flex items-start gap-2">
              <span className="font-semibold text-slate-900">Tip:</span>
              <div>
                <p>
                  Validate your YAML using{" "}
                  <code className="bg-[#f0f4f9] px-1.5 py-0.5 rounded text-[#d93025]">
                    yamllint
                  </code>{" "}
                  for all problems. Practice by writing the structure manually
                  first, then verify with a parser. Many are inspired by
                  real-world industry standards like OpenAPI and CloudFormation.
                </p>
              </div>
            </div>
          </div>

          <section>
            <h2>Beginner Level (1-30): Fundamentals &amp; Syntax</h2>
            <ol>
              <li>
                Create a basic key-value pair for an application name and
                version.
              </li>
              <li>Write a YAML comment and explain its purpose.</li>
              <li>Construct a simple list of three programming languages.</li>
              <li>
                Define a nested object representing a user with name, email, and
                role.
              </li>
              {/* Add more as needed */}
            </ol>
          </section>
        </article>
      </main>
    </div>
  );
}
