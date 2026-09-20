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

export type TabItem = {
  value: string;
  label: string;
  content: React.ReactNode;
};

type TabsProps = {
  defaultValue?: string;
  items?: TabItem[];
  children?: React.ReactNode;
};

function itemsFromChildren(children: React.ReactNode): TabItem[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement(child)) return [];
    const tabProps = child.props as Partial<TabProps>;
    if (tabProps.value == null || tabProps.label == null) return [];
    return [
      {
        value: tabProps.value,
        label: tabProps.label,
        content: tabProps.children,
      },
    ];
  });
}

export default function Tabs(props: TabsProps) {
  const items =
    props.items && props.items.length > 0
      ? props.items
      : itemsFromChildren(props.children);

  const initial =
    props.defaultValue && items.some((t) => t.value === props.defaultValue)
      ? props.defaultValue
      : items[0]?.value;

  const [active, setActive] = React.useState<string | undefined>(initial);

  const activeTab = items.find((t) => t.value === active);

  if (items.length === 0) return null;

  return (
    <div className="not-prose my-8 w-full">
      <div className="flex w-full items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {items.map((t) => {
          const isActive = t.value === active;
          return (
            <button
              key={t.value}
              type="button"
              onClick={() => setActive(t.value)}
              className={
                "flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition " +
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

      <div className="prose prose-slate mt-4 w-full max-w-none! rounded-2xl border border-slate-200 bg-white p-5 shadow-sm prose-base md:prose-lg prose-img:w-full">
        {activeTab?.content}
      </div>
    </div>
  );
}
