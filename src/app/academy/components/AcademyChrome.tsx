"use client";

import { usePathname } from "next/navigation";
import AcademyShell from "./AcademyShell";

/**
 * Thin AcademyShell only for subject/lesson routes (`/academy/{grade}/{subject}/…`).
 * Landing + grade hubs use the site Header instead.
 */
export default function AcademyChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const parts = (pathname ?? "").split("/").filter(Boolean);
  const useShell = parts[0] === "academy" && parts.length >= 3;

  if (useShell) {
    return <AcademyShell>{children}</AcademyShell>;
  }

  return children;
}
