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
    (parts[0] === "ai-ml" && parts.length >= 3) ||
    (parts[0] === "academy" && parts.length >= 4)
  );
}

export function isAcademyPath(pathname: string) {
  return pathname === "/academy" || pathname.startsWith("/academy/");
}

export function isRoadmapPath(pathname: string) {
  return pathname === "/roadmap" || pathname.startsWith("/roadmap/");
}

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const learn = isLearnPath(pathname);
  const academy = isAcademyPath(pathname);
  const roadmap = isRoadmapPath(pathname);
  const isReader = isLessonReaderPath(pathname);

  useEffect(() => {
    rememberNavPath(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!isReader) return;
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
  }, [isReader]);

  return (
    <>
      <Header />
      <main
        className={
          isReader
            ? "flex min-h-0 flex-1 flex-col overflow-hidden"
            : learn || academy || roadmap
              ? "flex min-h-0 flex-1 flex-col"
              : "mx-auto max-w-6xl px-4 py-10 sm:py-12"
        }
      >
        {children}
      </main>
      {isReader ? null : <Footer />}
      <FloatingChatWidget />
    </>
  );
}
