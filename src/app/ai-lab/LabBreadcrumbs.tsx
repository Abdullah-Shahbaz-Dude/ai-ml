import Link from "next/link";

export type Crumb = { href?: string; label: string };

type Props = {
  items: Crumb[];
};

export default function LabBreadcrumbs({ items }: Props) {
  return (
    <nav
      className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500"
      aria-label="Breadcrumb"
    >
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="flex items-center gap-2">
          {i > 0 ? <span aria-hidden>/</span> : null}
          {item.href ? (
            <Link href={item.href} className="hover:text-emerald-600">
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-700">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
