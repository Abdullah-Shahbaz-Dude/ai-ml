"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import Header from "./Header";
import SiteSearch from "@/components/search/SiteSearch";
import {DashboardSearchScopeSetter} from "@/components/dashboard/DashboardSearchScope";
import type {StudyScope} from "@/lib/dashboard/toolRoutes";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import logo from "./logo.png";
import Footer from "./Footer";  
import { rememberNavPath } from "./components/SidebarBackLink";
import { FloatingChatWidget } from "@/components/FloatingChatWidget";
import { DASHBOARD_READER_FOCUS_EVENT } from "@/components/dashboard/DashboardReaderFocus";
import "@/components/dashboard/dashboard-theme.css";

export function isLearnPath(pathname: string) {
  return pathname === "/ai-ml" || pathname.startsWith("/ai-ml/");
}

export function isLessonReaderPath(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  return (
    (parts[0] === "ai-ml" && parts.length >= 4) ||
    (parts[0] === "academy" && parts.length >= 4)
  );
}

export function isAcademyPath(pathname: string) {
  return pathname === "/academy" || pathname.startsWith("/academy/");
}

export function isSubjectIndexPath(pathname: string) {
  const parts = (pathname ?? "").split("/").filter(Boolean);
  return (
    (parts[0] === "academy" && parts.length === 3) ||
    (parts[0] === "ai-ml" && parts.length === 2)
  );
}

export function isRoadmapPath(pathname: string) {
  return pathname === "/roadmap" || pathname.startsWith("/roadmap/");
}

export function isPracticePath(pathname: string) {
  return pathname === "/practice" || pathname.startsWith("/practice/");
}

export function isPracticeIDEPath(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  return parts[0] === "practice" && parts.length >= 2;
}

export function isAiLabPath(pathname: string) {
  return pathname === "/ai-lab" || pathname.startsWith("/ai-lab/");
}

export function isBlogPath(pathname: string) {
  return pathname === "/blog" || pathname.startsWith("/blog/");
}

export function isPapersPath(pathname: string) {
  return pathname === "/papers" || pathname.startsWith("/papers/");
}

export function isAboutPath(pathname: string) {
  return pathname === "/about" || pathname.startsWith("/about/");
}

export function isAiTutorPath(pathname: string) {
  return pathname === "/ai-tutor" || pathname.startsWith("/ai-tutor/");
}

export function isLoginPath(pathname: string) {
  return (
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/signup" ||
    pathname.startsWith("/signup/")
  );
}

function DashboardHeader({readingFocused = false, animateReading = false,searchScope}: {readingFocused?:boolean; animateReading?:boolean;searchScope?:StudyScope}) {
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    setLogoutError(false);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Sign out failed");
      window.dispatchEvent(new Event("aiml_auth_changed"));
      window.location.assign("/");
    } catch {
      setLogoutError(true);
      setSigningOut(false);
    }
  };

  return (
    <header data-dashboard-topbar data-dashboard-chrome aria-hidden={readingFocused || undefined} inert={readingFocused} className={`sticky top-0 z-[60] shrink-0 border-slate-200 bg-[#f7f9fb] dark:border-neutral-800 dark:bg-black ${animateReading ? "motion-safe:transition-[height,opacity] motion-safe:duration-200 motion-reduce:transition-none" : ""} ${readingFocused ? "h-0 overflow-hidden border-b-0 pointer-events-none opacity-0" : "h-12 border-b"}`}>
      <div className="flex h-full min-w-0 items-center justify-between gap-2 px-3 sm:px-5">
        <Link href="/" aria-label="Theory of Intelligence" className="group flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
          <Image src={logo} alt="Theory of Intelligence logo" width={34} height={34} className="h-8 w-8 shrink-0 object-contain transition-transform group-hover:scale-105" />
          <div className="flex flex-col items-start gap-0 text-xs font-black leading-tight tracking-tight text-[#0F172A] sm:flex-row sm:items-center sm:gap-1 sm:text-sm dark:text-white">
            <span>Theory of</span>
            <span className="text-[#00D2B4]">Intelligence</span>
          </div>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <SiteSearch dashboard scope={searchScope}/>
          <ThemeToggle className="!h-8 !w-8" />
          <button type="button" title="Sign out" aria-label="Sign out" onClick={handleSignOut} disabled={signingOut} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#00D2B4] focus-visible:outline-2 focus-visible:outline-[#00D2B4] disabled:opacity-60 dark:border-neutral-800 dark:bg-[#121212] dark:text-slate-200">
            <LogOut size={14} aria-hidden="true" />
            <span className="hidden sm:inline">{signingOut ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </div>
      {logoutError && <p role="alert" className="absolute right-3 top-full mt-2 rounded-lg border border-rose-200 bg-white p-2 text-xs text-rose-700 shadow-sm dark:bg-[#121212] dark:text-rose-300">Could not sign out. Try again.</p>}
    </header>
  );
}

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [dashboardSearchScope,setDashboardSearchScope]=useState<StudyScope|undefined>();
  const isDashboardReader = /^\/dashboard\/tools\/academy\/[^/]+\/[^/]+\/[^/]+\/[^/]+\/[^/]+/.test(pathname);
  const [readerState, setReaderState] = useState(() => ({inReader:isDashboardReader, active:isDashboardReader, animate:false}));
  // Reset before rendering a newly entered reader, rather than collapsing the
  // prior dashboard chrome after the first frame. Manual toggles animate.
  if (readerState.inReader !== isDashboardReader) {
    setReaderState({inReader:isDashboardReader, active:isDashboardReader, animate:false});
  }
  const sameReader = readerState.inReader === isDashboardReader;
  const readingFocused = sameReader ? readerState.active : isDashboardReader;
  const animateReading = isDashboardReader && sameReader && readerState.animate;
  useLayoutEffect(() => {
    const onFocus = (event:Event) => {
      const active = Boolean((event as CustomEvent<{active:boolean}>).detail?.active);
      setReaderState(previous => previous.active === active ? previous : {...previous, active});
    };
    window.addEventListener(DASHBOARD_READER_FOCUS_EVENT,onFocus);
    return () => window.removeEventListener(DASHBOARD_READER_FOCUS_EVENT,onFocus);
  },[]);
  useEffect(() => {
    if (!isDashboardReader) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setReaderState(previous =>
        previous.inReader ? {...previous, animate:true} : previous));
    });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  },[isDashboardReader]);
  const isAiTutor = isAiTutorPath(pathname);
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isReader = isLessonReaderPath(pathname);
  const isPracticeIDE = isPracticeIDEPath(pathname);
  const isFullScreenApp = isReader || isPracticeIDE || isAiTutor;

  useEffect(() => {
    rememberNavPath(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!isFullScreenApp) return;
    const html = document.documentElement;
    const { body } = document;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.classList.add("h-full");
    body.classList.add("h-screen", "overflow-hidden");
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.classList.remove("h-full");
      body.classList.remove("h-screen", "overflow-hidden");
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };
  }, [isFullScreenApp]);

  return (
    <DashboardSearchScopeSetter.Provider value={setDashboardSearchScope}>
      {isDashboard ? <DashboardHeader key={pathname} readingFocused={isDashboardReader && readingFocused} animateReading={animateReading} searchScope={dashboardSearchScope}/> : <Header />}
      <main
        className={
          isFullScreenApp
            ? "flex min-h-0 w-full flex-1 flex-col overflow-hidden"
            : isDashboardReader
              ? `flex min-h-0 w-full flex-none flex-col overflow-hidden ${animateReading ? "motion-safe:transition-[height] motion-safe:duration-200 motion-reduce:transition-none" : ""} ${readingFocused ? "h-dvh" : "h-[calc(100dvh-3rem)]"}`
              : isDashboard
                ? "flex min-h-0 w-full flex-1 flex-col lg:h-[calc(100dvh-3rem)] lg:flex-none lg:overflow-hidden"
                : "flex min-h-0 w-full flex-1 flex-col"
        }
      >
        {children}
      </main>
      {isFullScreenApp || isDashboard || isSubjectIndexPath(pathname) ? null : <Footer />}
      {isAiTutor || isDashboard ? null : <FloatingChatWidget />}
    </DashboardSearchScopeSetter.Provider>
  );
}
