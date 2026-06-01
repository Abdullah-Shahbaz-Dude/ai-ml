"use client";

import type { ReactNode } from "react";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f7f9fb] px-4 py-10 sm:py-12">
      <div className="mx-auto w-full max-w-4xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60 sm:p-10">
          <main className="prose prose-lg dark:prose-invert">{children}</main>
        </div>
      </div>
    </div>
  );
}
