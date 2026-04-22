import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import Header from "./Header";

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
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_#f8fafc_0,_#f1f5f9_40%,_#fff_100%)]" />
        <Header />
        <main className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
          {children}
        </main>
        <footer className="mt-4 border-t border-slate-200 py-4 text-center text-[11px] text-slate-500">
          Learning AI in public from first principles ·{" "}
          <Link
            href="/now"
            className="underline underline-offset-2 hover:text-slate-700"
          >
            what I&apos;m working on now
          </Link>
        </footer>
      </body>
    </html>
  );
}
