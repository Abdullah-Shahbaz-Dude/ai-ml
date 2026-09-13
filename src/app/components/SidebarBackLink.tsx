"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

const NAV_CURR = "toi:nav-curr";
const NAV_PREV = "toi:nav-prev";

export function rememberNavPath(pathname: string) {
  try {
    const stored = sessionStorage.getItem(NAV_CURR);
    if (stored && stored !== pathname) {
      sessionStorage.setItem(NAV_PREV, stored);
    }
    sessionStorage.setItem(NAV_CURR, pathname);
  } catch {
    // sessionStorage can be blocked
  }
}

function previousPath() {
  try {
    return sessionStorage.getItem(NAV_PREV);
  } catch {
    return null;
  }
}

type Props = {
  href: string;
  className?: string;
  children: ReactNode;
};

export default function SidebarBackLink({ href, className, children }: Props) {
  const router = useRouter();

  return (
    <Link
      href={href}
      className={className}
      onClick={(event) => {
        const from = previousPath();
        if (!from || !from.startsWith("/") || from === window.location.pathname) {
          return;
        }
        event.preventDefault();
        router.push(from);
      }}
    >
      {children}
    </Link>
  );
}
