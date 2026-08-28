"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  const pathParts = (pathname ?? "").split("/").filter(Boolean);
  if (pathParts[0] === "academy") {
    return null;
  }

  return (
    <footer className="border-t border-slate-200 bg-white/80 backdrop-blur-md py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 md:flex-row">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          © 2026 Theory of Intelligence. All rights reserved.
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
  );
}
