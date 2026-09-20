import Link from "next/link";
import type { ReactNode } from "react";

type Item = {
  label: string;
  href: string;
  icon: string;
};

type Props = {
  activeHref: string;
  title: string;
  subtitle: string;
  icon: string;
  children: ReactNode;
  contained?: boolean;
  sidebarBackHref?: string;
};

const MAJOR_ITEMS: Item[] = [
  { label: "Learn", href: "/ai-ml", icon: "school" },
  { label: "AI Lab", href: "/ai-lab", icon: "science" },
  { label: "Papers", href: "/papers", icon: "article" },
  { label: "Practice", href: "/practice", icon: "terminal" },
];

export default function CatalogShell({
  activeHref,
  title,
  subtitle,
  icon,
  children,
  contained = false,
  sidebarBackHref,
}: Props) {
  return (
    <div
      className={
        contained
          ? "flex h-full min-h-0 flex-col overflow-hidden bg-[#f7f9fb] text-slate-900"
          : "relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 sm:-mt-12 bg-[#f7f9fb] text-slate-900"
      }
    >
      <div
        className={
          contained ? "flex min-h-0 flex-1" : "flex min-h-screen"
        }
      >
        <aside
          className={
            contained
              ? "fixed left-0 top-0 hidden h-screen w-64 flex-col gap-2 border-r border-slate-200 bg-slate-50 py-6 md:flex"
              : "fixed left-0 top-16 hidden h-[calc(100vh-64px)] w-64 flex-col gap-2 border-r border-slate-200 bg-slate-50 py-6 md:flex"
          }
        >
          <div className="mb-6 px-6">
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-700">
                <span
                  className="material-symbols-outlined text-white"
                  style={{ fontVariationSettings: '"FILL" 1' }}
                >
                  {icon}
                </span>
              </div>
              <div>
                <div className="text-xs font-black uppercase text-slate-500">
                  {title}
                </div>
                <div className="font-bold text-indigo-900">{subtitle}</div>
              </div>
            </div>
            {sidebarBackHref ? (
              <Link
                className="mt-4 flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
                href={sidebarBackHref}
              >
                <span className="material-symbols-outlined text-lg">
                  arrow_back
                </span>
                <span>Back</span>
              </Link>
            ) : null}
          </div>

          <nav className="flex-grow space-y-1">
            {MAJOR_ITEMS.map((item) => {
              const active = activeHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    active
                      ? "flex items-center gap-3 border-l-4 border-indigo-800 bg-indigo-50 px-6 py-3 font-semibold text-indigo-800 transition-colors duration-150"
                      : "flex items-center gap-3 px-6 py-3 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition-colors duration-150"
                  }
                >
                  <span className="material-symbols-outlined">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-1 px-6">
            <Link
              href="#"
              className="flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
            >
              <span className="material-symbols-outlined">settings</span>
              Settings
            </Link>
            <Link
              href="#"
              className="flex items-center gap-3 py-2 text-slate-600 hover:text-indigo-700 transition-colors duration-150"
            >
              <span className="material-symbols-outlined">contact_support</span>
              Support
            </Link>
          </div>
        </aside>

        <main
          className={
            contained
              ? "min-h-0 flex-1 overflow-y-auto p-4 md:ml-64 md:p-12"
              : "flex-grow p-4 md:ml-64 md:p-12"
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
