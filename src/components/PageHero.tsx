import type { ReactNode } from "react";

/**
 * Shared hero typography and layout, matching the Home page.
 * Custom heroes use these class strings directly; simple pages render <PageHero>.
 */
export const HERO_SECTION =
  "relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28";
export const HERO_CONTAINER = "mx-auto max-w-7xl";
export const HERO_TITLE =
  "text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] break-words";
export const HERO_TITLE_MUTED =
  "text-4xl sm:text-6xl md:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 uppercase leading-[0.9] break-words";
export const HERO_ACCENT =
  "font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal";
export const HERO_EYEBROW =
  "mb-6 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0F766E]";
export const HERO_SUBTITLE =
  "text-xl sm:text-2xl font-medium text-slate-700 leading-snug max-w-2xl";
export const HERO_DIVIDER_ROW =
  "mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 pt-8 sm:pt-10";
/** Content area under a hero on simple pages. */
export const PAGE_BODY = "mx-auto w-full max-w-7xl px-6 py-12 sm:py-16";

type Props = {
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Teal serif word shown after the title on the same line. */
  accent?: ReactNode;
  /** Grey second headline line. */
  muted?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
};

export default function PageHero({ eyebrow, title, accent, muted, subtitle, actions, children }: Props) {
  return (
    <section className={HERO_SECTION}>
      <div className={HERO_CONTAINER}>
        {eyebrow ? <div className={HERO_EYEBROW}>{eyebrow}</div> : null}
        <h1 className="space-y-1 sm:space-y-2 max-w-6xl">
          <span className={`${HERO_TITLE} flex flex-wrap items-baseline gap-x-4`}>
            <span>{title}</span>
            {accent ? <span className={HERO_ACCENT}>{accent}</span> : null}
          </span>
          {muted ? <span className={`${HERO_TITLE_MUTED} block`}>{muted}</span> : null}
        </h1>
        {subtitle || actions ? (
          <div className={HERO_DIVIDER_ROW}>
            <div className="lg:col-span-7">
              {subtitle ? <div className={HERO_SUBTITLE}>{subtitle}</div> : null}
            </div>
            {actions ? (
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">{actions}</div>
            ) : null}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}
