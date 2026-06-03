import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import Header from "./Header";

const uiFont = Inter({ subsets: ["latin"], variable: "--font-ui" });
const articleFont = Inter({ subsets: ["latin"], variable: "--font-article" });

function normalizeSiteUrl(input: string) {
  const trimmed = input.trim().replace(/\/+$/, "");
  if (!trimmed) return trimmed;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL
      ? normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000",
  ),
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
        <footer className="border-t border-slate-200 bg-white/80 backdrop-blur-md py-6">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 md:flex-row">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              © 2026 First Principles AI. All rights reserved.
            </div>
            <div className="flex gap-6 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              <Link
                className="hover:text-indigo-700 transition-colors"
                href="/about"
              >
                About
              </Link>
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
