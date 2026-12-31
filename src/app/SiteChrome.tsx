"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import Header from "./Header";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ChevronDown, PanelTop } from "lucide-react";
import Footer from "./Footer";  
import { rememberNavPath } from "./components/SidebarBackLink";
import { FloatingChatWidget } from "@/components/FloatingChatWidget";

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

function DashboardHeader() {
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    const dismiss=(event:KeyboardEvent)=>{if(event.key==="Escape") setOpen(false);};
    window.addEventListener("keydown",dismiss);
    return ()=>window.removeEventListener("keydown",dismiss);
  },[]);
  return <div className="sticky top-0 z-[60] h-12 shrink-0 border-b border-slate-200 bg-white dark:border-neutral-800 dark:bg-black">
    <div className="flex h-full items-center justify-between px-3 sm:px-5">
      <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Theory of Intelligence <span className="ml-2 hidden text-xs font-medium text-slate-500 sm:inline">Workspace</span></span>
      <div className="flex items-center gap-2"><ThemeToggle className="!h-8 !w-8"/><button type="button" aria-expanded={open} aria-controls="dashboard-website-nav" onClick={()=>setOpen(!open)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-neutral-800 dark:text-slate-200 dark:hover:bg-neutral-800"><PanelTop size={15} aria-hidden/>Website menu<ChevronDown size={13} className={open?"rotate-180":""} aria-hidden/></button></div>
    </div>
    <div id="dashboard-website-nav" className={open?"absolute inset-x-0 top-full shadow-lg":"hidden"}><Header/></div>
  </div>;
}

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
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
    <>
      {isDashboard ? <DashboardHeader key={pathname} /> : <Header />}
      <main
        className={
          isFullScreenApp
            ? "flex min-h-0 w-full flex-1 flex-col overflow-hidden"
            : isDashboard
              ? "flex min-h-0 w-full flex-1 flex-col lg:h-[calc(100dvh-3rem)] lg:flex-none lg:overflow-hidden"
              : "flex min-h-0 w-full flex-1 flex-col"
        }
      >
        {children}
      </main>
      {isFullScreenApp || isDashboard || isSubjectIndexPath(pathname) ? null : <Footer />}
      {isAiTutor || isDashboard ? null : <FloatingChatWidget />}
    </>
  );
}
