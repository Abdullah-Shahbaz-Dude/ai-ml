"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import logo from "./logo.png";
import { Search, Menu, Sun, Moon, ChevronDown } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SEARCH_DATA } from "./headerSearch";

const PUBLIC_LINKS = [
  { label: "STEM Academy", href: "/academy" },
  { label: "AI & ML", href: "/ai-ml" },
  { label: "Pricing", href: "/pricing" },
];
const MORE_LINKS = [
  { label: "Revision", href: "/revision" },
  { label: "Research blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Online classes", href: "/live-classes" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const pathname = usePathname();
  const isDashboard = pathname === "/dashboard";
  const { resolvedTheme, toggleTheme } = useTheme();
  const ThemeIcon = resolvedTheme === "dark" ? Sun : Moon;
  const themeButton = (className: string) => <button type="button" className={`rounded-lg p-2 text-slate-500 hover:text-teal-600 dark:text-slate-300 ${className}`} aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme}><ThemeIcon size={19} aria-hidden /></button>;
  const parts = pathname.split("/").filter(Boolean);
  const hidden = ((parts[0] === "academy" || parts[0] === "ai-ml") && parts.length >= 4) || parts[0] === "learn";
  const [panel, setPanel] = useState<"more" | "menu" | "search" | null>(null);
  const [query, setQuery] = useState("");
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const header = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (!res.ok) throw new Error("Session unavailable");
        const data = await res.json();
        if (active) setUser(data.user);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setSessionLoading(false);
      }
    };
    void load();
    window.addEventListener("aiml_auth_changed", load);
    return () => { active = false; window.removeEventListener("aiml_auth_changed", load); };
  }, [pathname]);

  useEffect(() => {
    const outside = (event: MouseEvent) => { if (!header.current?.contains(event.target as Node)) setPanel(null); };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setPanel("search");
      }
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", key); };
  }, []);
  useEffect(() => { if (panel === "search") searchInput.current?.focus(); }, [panel]);
  const close = () => { setPanel(null); setQuery(""); };
  const matches = query.trim() ? SEARCH_DATA.filter(item => query.toLowerCase().trim().split(/\s+/).every(word =>
    [item.title, item.description, item.category, ...item.keywords].join(" ").toLowerCase().includes(word)
  )).slice(0, 8) : [];
  const navClass = (href: string) => `rounded-lg px-2.5 py-2 text-sm font-semibold transition hover:text-teal-600 dark:hover:text-[#00D2B4] ${href && (pathname === href || pathname.startsWith(href + "/")) ? "text-teal-700 dark:text-[#00D2B4]" : "text-slate-600 dark:text-slate-300"}`;
  const signOut = async () => {
    const res = await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    if (res?.ok) { setUser(null); window.dispatchEvent(new Event("aiml_auth_changed")); window.location.assign("/dashboard"); }
  };

  if (hidden) return null;
  return (
    <header ref={header} className={`sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-[#090c10]/95 ${isDashboard ? "dark" : ""}`}>
      <div className="mx-auto flex min-h-16 max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-6">
        <Link href="/" onClick={close} className="flex min-w-0 items-center gap-2" aria-label="Theory of Intelligence home">
          <Image src={logo} alt="" width={42} height={42} priority className="h-10 w-10 shrink-0 object-contain"/>
          <span className="hidden whitespace-nowrap text-sm font-black tracking-tight text-slate-900 min-[420px]:block dark:text-white">Theory of <span className="text-[#00A890] dark:text-[#00D2B4]">Intelligence</span></span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {PUBLIC_LINKS.map(link => <Link key={link.href} href={link.href} onClick={close} className={navClass(link.href)}>{link.label}</Link>)}
          <div className="relative">
            <button className={navClass("")} type="button" aria-expanded={panel === "more"} onClick={() => setPanel(panel === "more" ? null : "more")}><span className="inline-flex items-center gap-1">More <ChevronDown size={15} aria-hidden /></span></button>
            {panel === "more" && <div className="absolute right-0 top-full mt-2 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-neutral-800 dark:bg-[#14191e]">
              {MORE_LINKS.map(link => <Link key={link.href} href={link.href} onClick={close} className={`block ${navClass(link.href)}`}>{link.label}</Link>)}
            </div>}
          </div>
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button type="button" aria-label="Search website" aria-expanded={panel === "search"} onClick={() => setPanel(panel === "search" ? null : "search")} className="rounded-lg p-2 text-slate-500 hover:text-teal-600 dark:text-slate-300"><Search size={20} aria-hidden /></button>
          {!isDashboard && themeButton("hidden sm:inline-flex")}
          <Link href="/dashboard" onClick={close} className="rounded-lg bg-[#00D2B4] px-3 py-2 text-xs font-bold text-[#09221f] hover:bg-[#02bfa6]">Dashboard</Link>
          {sessionLoading ? <span className="hidden h-8 w-16 animate-pulse rounded-lg bg-slate-100 lg:block dark:bg-neutral-800" aria-label="Loading account" /> : user ? (
            <div className="hidden items-center gap-2 lg:flex">
              <Link href="/account" className="flex max-w-36 items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-slate-700 dark:text-slate-200"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-800">{(user.name || "U").charAt(0).toUpperCase()}</span><span className="truncate">{user.name}</span></Link>
              <button type="button" className="text-xs text-slate-500 hover:text-rose-500" onClick={() => void signOut()}>Sign out</button>
            </div>
          ) : <Link href="/login" onClick={close} className="hidden rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold lg:block dark:border-neutral-700 dark:text-white">Sign in</Link>}
          <button type="button" aria-label="Navigation menu" aria-expanded={panel === "menu"} className="rounded-lg p-2 lg:hidden dark:text-white" onClick={() => setPanel(panel === "menu" ? null : "menu")}><Menu size={22} aria-hidden /></button>
        </div>
      </div>
      {panel === "menu" && <nav aria-label="Mobile navigation" className="absolute inset-x-0 top-full grid gap-1 border-b border-slate-200 bg-white p-4 shadow-lg lg:hidden dark:border-neutral-800 dark:bg-[#14191e]">
        {[...PUBLIC_LINKS, ...MORE_LINKS].map(link => <Link key={link.href} href={link.href} className={navClass(link.href)} onClick={close}>{link.label}</Link>)}
        <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-neutral-800">
          {user ? <><Link href="/account" onClick={close} className={navClass("/account")}>{user.name}</Link><button onClick={() => void signOut()} className="text-sm font-semibold text-slate-500">Sign out</button></> : <Link href="/login" onClick={close} className={navClass("/login")}>Sign in</Link>}
          {!isDashboard && themeButton("")}
        </div>
      </nav>}
      {panel === "search" && <div className="absolute inset-x-0 top-full mx-auto max-w-xl rounded-b-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-neutral-800 dark:bg-[#14191e]">
        <input ref={searchInput} aria-label="Search topics and tools" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search topics, tools and lessons…" className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 text-sm dark:border-neutral-700 dark:text-white"/>
        <div className="mt-2 max-h-[60vh] overflow-y-auto">
          {matches.map(item => <Link key={item.title + item.url} href={item.url} onClick={close} className="block rounded-lg px-3 py-2 hover:bg-slate-50 dark:hover:bg-neutral-800"><span className="block text-sm font-semibold dark:text-white">{item.title}</span><span className="block text-xs text-slate-500">{item.description}</span></Link>)}
          {query.trim() && !matches.length && <p className="p-3 text-sm text-slate-500">No results found.</p>}
          {!query.trim() && <p className="p-3 text-xs text-slate-500">Find lessons, study tools, research and practice.</p>}
        </div>
      </div>}
    </header>
  );
}
