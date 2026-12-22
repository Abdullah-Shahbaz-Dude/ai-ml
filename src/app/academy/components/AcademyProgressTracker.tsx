"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { recordAcademyPath } from "@/lib/parent-report/progressStore";

export default function AcademyProgressTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    recordAcademyPath(pathname);
  }, [pathname]);

  return null;
}
