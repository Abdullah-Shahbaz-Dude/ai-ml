"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import logo from "./logo.png";

export default function Footer() {
  const pathname = usePathname();
  const pathParts = (pathname ?? "").split("/").filter(Boolean);

  // Hide footer on deep lesson reading pages with fixed viewport / pyodide sandbox
  if (pathParts[0] === "academy" && pathParts.length >= 4) {
    return null;
  }
  if (pathParts[0] === "ai-ml" && pathParts.length >= 3) {
    return null;
  }

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="w-full bg-[#0B0F19] text-slate-300 border-t border-slate-800/80 pt-16 pb-28 sm:pb-16 relative z-10 font-sans">
      <div className="mx-auto max-w-7xl px-6">
        {/* Top Section: Brand + Mission + Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800/80 items-start">
          <div className="lg:col-span-7 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3 group"
              aria-label="Theory of Intelligence"
            >
              <Image
                src={logo}
                alt="Theory of Intelligence"
                width={44}
                height={44}
                className="h-10 w-10 object-contain group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-1 text-lg font-black tracking-tight text-white leading-tight">
                  <span>Theory of</span>
                  <span className="text-[#00D2B4]">Intelligence</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[9px] text-slate-400 uppercase tracking-widest leading-none pt-0.5">
                  <span>First Principles</span>
                  <span className="text-slate-600">•</span>
                  <span>STEM Academy</span>
                </div>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-slate-400 font-sans leading-relaxed max-w-xl">
              The open, first-principles curriculum in artificial intelligence,
              mathematics, and core science. 100% free, client-side executable,
              and engineered for thinkers and builders worldwide.
            </p>
          </div>

          {/* Newsletter / Updates Subscription Form */}
          <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-7">
            <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#00D2B4] mb-1.5">
              Weekly First Principles
            </div>
            <h4 className="text-sm font-semibold text-white mb-2">
              Stay ahead of modern AI and science breakthroughs.
            </h4>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Curated mathematical derivations, interactive lab releases, and
              research breakdowns. No spam, ever.
            </p>

            {subscribed ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-[#00D2B4] bg-[#00D2B4]/10 border border-[#00D2B4]/30 px-4 py-2.5 rounded-xl">
                <span>✓</span>
                <span>You&apos;re subscribed to the weekly drop!</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  required
                  className="flex-1 bg-slate-950/80 border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00D2B4] transition-colors"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#00D2B4] hover:bg-[#00baa0] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A] transition-all shrink-0 cursor-pointer shadow-xs"
                >
                  Join Free
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Bar: Operational Status & Legal Colophon */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] font-mono text-slate-500">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <span>© 2026 Theory of Intelligence.</span>
            <span className="hidden sm:inline text-slate-700">•</span>
            <span>All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-slate-400">
            <Link
              href="/about"
              className="hover:text-[#00D2B4] transition-colors"
            >
              ABOUT
            </Link>
            <Link
              href="/roadmap"
              className="hover:text-[#00D2B4] transition-colors"
            >
              ROADMAP
            </Link>
            <Link
              href="/ai-lab"
              className="hover:text-[#00D2B4] transition-colors"
            >
              AI LAB
            </Link>
            <Link
              href="/academy"
              className="hover:text-[#00D2B4] transition-colors"
            >
              ACADEMY
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
