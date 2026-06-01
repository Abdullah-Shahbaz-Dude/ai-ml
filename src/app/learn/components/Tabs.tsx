"use client";

import React from "react";

type TabProps = {
  value: string;
  label: string;
  children: React.ReactNode;
};

export function Tab(_props: TabProps) {
  return null;
}

type TabsProps = {
  defaultValue?: string;
  children: React.ReactNode;
};

export default function Tabs(props: TabsProps) {
  const items = React.Children.toArray(props.children).flatMap((child) => {
    if (!React.isValidElement(child)) return [];
    if (child.type !== Tab) return [];

    const tabProps = child.props as TabProps;
    return [
      {
        value: tabProps.value,
        label: tabProps.label,
        content: tabProps.children,
      },
    ];
  });

  const initial =
    props.defaultValue && items.some((t) => t.value === props.defaultValue)
      ? props.defaultValue
      : items[0]?.value;

  const [active, setActive] = React.useState<string | undefined>(initial);

  const activeTab = items.find((t) => t.value === active);

  if (items.length === 0) return null;

  return (
    <div className="not-prose my-6">
      <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {items.map((t) => {
          const isActive = t.value === active;
          return (
            <button
              key={t.value}
              type="button"
              onClick={() => setActive(t.value)}
              className={
                "rounded-lg px-3 py-1.5 text-sm font-medium transition " +
                (isActive
                  ? "bg-slate-900 text-white shadow"
                  : "text-slate-700 hover:bg-slate-100")
              }
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {activeTab?.content}
      </div>
    </div>
  );
}
