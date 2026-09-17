"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AcademyHeaderLabelContext = createContext<{
  label: string | null;
  setLabel: (label: string | null) => void;
}>({
  label: null,
  setLabel: () => {},
});

export function useAcademyHeaderLabel(label: string) {
  const { setLabel } = useContext(AcademyHeaderLabelContext);

  useEffect(() => {
    setLabel(label);
    return () => setLabel(null);
  }, [label, setLabel]);
}

function sectionBackHref(
  pathname: string,
  section: "academy" | "learn",
): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== section) return "/";
  if (parts.length <= 1) return "/";
  if (parts.length === 2) return `/${section}`;
  return `/${section}/${parts[1]}`;
}

type Props = {
  children: React.ReactNode;
  brandLabel?: string;
  brandHref?: string;
  showGradeNav?: boolean;
  section?: "academy" | "learn";
};

export default function AcademyShell({
  children,
  brandLabel = "Academy",
  brandHref = "/academy",
  showGradeNav = true,
  section = "academy",
}: Props) {
  const [label, setLabel] = useState<string | null>(null);
  const value = useMemo(() => ({ label, setLabel }), [label]);
  const pathname = usePathname();
  const pathParts = (pathname ?? "").split("/").filter(Boolean);
  const fullBleed =
    pathParts[0] === section &&
    (section === "academy" ? pathParts.length >= 3 : pathParts.length >= 2);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = {
      htmlOverflow: html.style.overflow,
      htmlHeight: html.style.height,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverflow: body.style.overflow,
      bodyHeight: body.style.height,
      bodyOverscroll: body.style.overscrollBehavior,
    };

    html.style.overflow = "hidden";
    html.style.height = "100%";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.height = "100%";
    body.style.overscrollBehavior = "none";

    return () => {
      html.style.overflow = prev.htmlOverflow;
      html.style.height = prev.htmlHeight;
      html.style.overscrollBehavior = prev.htmlOverscroll;
      body.style.overflow = prev.bodyOverflow;
      body.style.height = prev.bodyHeight;
      body.style.overscrollBehavior = prev.bodyOverscroll;
    };
  }, []);

  return (
    <AcademyHeaderLabelContext.Provider value={value}>
      <div className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-[#f7f9fb] [--academy-header-h:2.75rem]">
        <header className="relative z-50 flex h-[var(--academy-header-h)] shrink-0 items-center border-b border-slate-200 bg-white/80 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-4 lg:px-8">
            <div className="flex items-center gap-3">
              <Link
                href={sectionBackHref(pathname ?? "", section)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-800"
              >
                <span className="material-symbols-outlined text-[18px] leading-none">
                  arrow_back
                </span>
                <span>Back</span>
              </Link>
              {label ? (
                <span className="text-sm font-semibold uppercase tracking-[0.08em] text-slate-500">
                  {label}
                </span>
              ) : (
                <Link
                  href={brandHref}
                  className="flex items-center gap-2 text-sm font-bold tracking-tight text-indigo-800"
                >
                  <span className="material-symbols-outlined text-[18px] leading-none">
                    school
                  </span>
                  <span>{brandLabel}</span>
                </Link>
              )}
            </div>
            {showGradeNav ? (
              <nav className="hidden items-center gap-6 sm:flex">
                <div className="relative group">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-indigo-800"
                  >
                    <span>Matric</span>
                    <span className="material-symbols-outlined text-[18px] leading-none">
                      expand_more
                    </span>
                  </button>
                  <div className="invisible absolute right-0 top-full z-50 mt-0 w-44 rounded-2xl border border-slate-200 bg-white p-1 shadow-[0_10px_24px_rgba(15,23,42,0.10)] opacity-0 transition group-hover:visible group-hover:opacity-100">
                    <Link
                      href="/academy/9th"
                      className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                    >
                      9th
                    </Link>
                    <Link
                      href="/academy/10th"
                      className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                    >
                      10th
                    </Link>
                  </div>
                </div>

                <div className="relative group">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-indigo-800"
                  >
                    <span>FSc / ICS</span>
                    <span className="material-symbols-outlined text-[18px] leading-none">
                      expand_more
                    </span>
                  </button>
                  <div className="invisible absolute right-0 top-full z-50 mt-0 w-44 rounded-2xl border border-slate-200 bg-white p-1 shadow-[0_10px_24px_rgba(15,23,42,0.10)] opacity-0 transition group-hover:visible group-hover:opacity-100">
                    <Link
                      href="/academy/11th"
                      className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                    >
                      11th
                    </Link>
                    <Link
                      href="/academy/12th"
                      className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                    >
                      12th
                    </Link>
                  </div>
                </div>
              </nav>
            ) : null}
          </div>
        </header>
        <div
          id="academy-scroll"
          className={
            fullBleed
              ? "flex h-full min-h-0 flex-1 flex-col overflow-y-auto overscroll-none"
              : "min-h-0 flex-1 overflow-y-auto overscroll-none"
          }
        >
          {fullBleed ? (
            children
          ) : (
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-12">
              {children}
            </div>
          )}
        </div>
      </div>
    </AcademyHeaderLabelContext.Provider>
  );
}
