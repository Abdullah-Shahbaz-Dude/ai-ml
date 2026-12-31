"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type ChapterHero = {src: string; alt: string};

/** Mount art only while this native chapter disclosure is expanded. */
export default function DashboardChapterHero({hero, initiallyOpen}: {hero:ChapterHero; initiallyOpen:boolean}) {
  const container = useRef<HTMLDivElement>(null);
  const [open,setOpen] = useState(initiallyOpen);
  useEffect(() => {
    const details = container.current?.closest("details");
    if (!details) return;
    const sync = () => setOpen(details.open);
    sync();
    details.addEventListener("toggle",sync);
    return () => details.removeEventListener("toggle",sync);
  },[]);
  return (
    <div ref={container} data-dashboard-chapter-hero={open ? "visible" : "closed"} className={open ? "border-t border-slate-100 dark:border-neutral-800" : "hidden"}>
      {open && (
        <Image
          src={hero.src}
          alt={hero.alt}
          width={1200}
          height={340}
          unoptimized
          loading="lazy"
          className="block h-auto w-full"
        />
      )}
    </div>
  );
}
