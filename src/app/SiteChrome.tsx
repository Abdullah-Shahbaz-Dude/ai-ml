"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";  
import { rememberNavPath } from "./components/SidebarBackLink";

export function isLearnPath(pathname: string) {
  return pathname === "/ai-ml" || pathname.startsWith("/ai-ml/");
}

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const learn = isLearnPath(pathname);

  useEffect(() => {
    rememberNavPath(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!learn) return;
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
  }, [learn]);

  return (
    <>
      <Header />
      <main
        className={
          learn
            ? "flex min-h-0 flex-1 flex-col overflow-hidden"
            : "mx-auto max-w-6xl px-4 py-10 sm:py-12"
        }
      >
        {children}
      </main>
      {learn ? null : <Footer />}
    </>
  );
}
