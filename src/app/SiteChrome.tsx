"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import Header from "./Header";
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

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAiTutor = isAiTutorPath(pathname);
  const isDashboard = pathname === "/dashboard";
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
      <Header />
      <main
        className={
          isFullScreenApp
            ? "flex min-h-0 w-full flex-1 flex-col overflow-hidden"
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
