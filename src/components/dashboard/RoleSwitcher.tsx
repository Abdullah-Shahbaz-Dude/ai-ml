"use client";

import { ROLE_OPTIONS, type DashboardRole } from "@/lib/dashboard/roles";

export default function RoleSwitcher({
  role,
  onChange,
}: {
  role: DashboardRole;
  onChange: (role: DashboardRole) => void;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-2 shadow-sm dark:border-neutral-800 dark:bg-[#0d0d0d]">
      <p className="px-3 pt-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
        Who is using this hub?
      </p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {ROLE_OPTIONS.map((option) => {
          const active = option.id === role;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              className={`rounded-2xl px-3 py-3 text-left transition ${
                active
                  ? "bg-[#0F172A] text-white shadow-md dark:bg-[#00D2B4] dark:text-[#0F172A]"
                  : "bg-slate-50 text-slate-700 hover:bg-teal-50 dark:bg-neutral-900 dark:text-slate-300"
              }`}
            >
              <span className="block text-sm font-black">{option.label}</span>
              <span className={`mt-0.5 block text-[11px] ${active ? "text-slate-300 dark:text-[#0F172A]/70" : "text-slate-500"}`}>
                {option.hint}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
