import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "First Principles AI",
  description:
    "A first-principles learning path for Machine Learning, Deep Learning, and AI engineering.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-50 antialiased">
        <div className="pointer-events-none fixed inset-0 -z-10 bg[radial-gradient(circle_at_top,_#0f172a_0,_#020617_55%,_#000_100%)]" />
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:py-4">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-md border border-slate-800/80 bg-slate-900/80 px-2 py-1 text-xs font-semibold tracking-tight text-slate-100 shadow-sm shadow-slate-900/40"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-linear-to-tr from-emerald-400/80 via-emerald-300/70 to-cyan-300/70 text-[11px] font-bold text-slate-900">
                λ
              </span>
              <span className="hidden sm:inline">First Principles AI</span>
              <span className="inline sm:hidden">FPAI</span>
            </Link>
            <nav className="flex items-center gap-4 text-[11px] font-medium text-slate-300 sm:gap-6">
              <Link href="/learn" className="hover:text-emerald-200">
                Learn
              </Link>
              <Link href="/blog" className="hover:text-emerald-200">
                Blog
              </Link>
              <Link href="/projects" className="hover:text-emerald-200">
                Projects
              </Link>
              <Link href="/ai-lab" className="hover:text-emerald-200">
                AI LAB
              </Link>
              <Link href="/practice" className="hover:text-emerald-200">
                Practice
              </Link>
              <Link href="/papers" className="hover:text-emerald-200">
                Papers
              </Link>
              <Link href="/roadmap" className="hover:text-emerald-200">
                Roadmap
              </Link>
              <Link href="/about" className="hover:text-emerald-200">
                About
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8 sm:py-10">{children}</main>
        <footer className="mt-4 border-t border-slate-800/80 py-4 text-center text-[11px] text-slate-500">
          Learning AI in public from first principles ·{" "}
          <Link href="/now" className="underline underline-offset-2">
            what I&apos;m working on now
          </Link>
        </footer>
      </body>
    </html>
  );
}
