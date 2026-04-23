import type { Metadata } from "next";
import Link from "next/link";
import { Lexend, Newsreader } from "next/font/google";
import "./globals.css";
import Header from "./Header";

const uiFont = Lexend({ subsets: ["latin"], variable: "--font-ui" });
const articleFont = Newsreader({
  subsets: ["latin"],
  variable: "--font-article",
});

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
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${uiFont.variable} ${articleFont.variable} min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased`}
      >
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_#f8fafc_0,_#f1f5f9_40%,_#fff_100%)]" />
        <Header />
        <main className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-slate-50 pt-20 pb-10">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 mb-20 md:grid-cols-4">
            <div className="md:col-span-1">
              <span className="mb-6 block text-2xl font-bold tracking-tighter text-indigo-900">
                First Principles AI
              </span>
              <p className="text-sm leading-relaxed text-slate-500">
                Elevating the standard of AI education through academic rigour
                and minimalist design.
              </p>
            </div>

            <div>
              <h4 className="mb-6 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Resources
              </h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li>
                  <Link
                    className="hover:text-indigo-700 transition-colors"
                    href="/learn"
                  >
                    Learning Paths
                  </Link>
                </li>
                <li>
                  <Link
                    className="hover:text-indigo-700 transition-colors"
                    href="/papers"
                  >
                    Research Papers
                  </Link>
                </li>
                <li>
                  <Link
                    className="hover:text-indigo-700 transition-colors"
                    href="/projects"
                  >
                    Projects
                  </Link>
                </li>
                <li>
                  <Link
                    className="hover:text-indigo-700 transition-colors"
                    href="/blog"
                  >
                    Blog
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-6 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Institution
              </h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li>
                  <Link
                    className="hover:text-indigo-700 transition-colors"
                    href="/about"
                  >
                    Our Philosophy
                  </Link>
                </li>
                <li>
                  <Link
                    className="hover:text-indigo-700 transition-colors"
                    href="/roadmap"
                  >
                    Roadmap
                  </Link>
                </li>
                <li>
                  <Link
                    className="hover:text-indigo-700 transition-colors"
                    href="/practice"
                  >
                    Practice
                  </Link>
                </li>
                <li>
                  <Link
                    className="hover:text-indigo-700 transition-colors"
                    href="/now"
                  >
                    What I&apos;m Working On
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-6 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Subscribe
              </h4>
              <p className="mb-4 text-sm text-slate-500">
                Get monthly insights and learning notes.
              </p>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Email address"
                  className="w-full rounded-l-lg border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  className="rounded-r-lg bg-indigo-700 px-4 text-white transition-colors hover:bg-indigo-800"
                >
                  Send
                </button>
              </div>
            </div>
          </div>

          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-slate-200 px-6 pt-8 md:flex-row">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              © 2026 First Principles AI. All rights reserved.
            </div>
            <div className="flex gap-6 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              <Link
                className="hover:text-indigo-700 transition-colors"
                href="/about"
              >
                Privacy
              </Link>
              <Link
                className="hover:text-indigo-700 transition-colors"
                href="/about"
              >
                Terms
              </Link>
              <Link
                className="hover:text-indigo-700 transition-colors"
                href="/about"
              >
                Cookies
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
