"use client";

import Link from "next/link";
import { useId, useState } from "react";
import publicStyles from "../../academy/components/PublicSubjectTabs.module.css";
import type {
  SyllabusAccent,
  SyllabusNode,
  SyllabusPhase,
  SyllabusTrack,
} from "@/lib/content/syllabusFromModules";

export type { SyllabusNode, SyllabusPhase, SyllabusTrack, SyllabusAccent };

type Props = {
  title: string;
  description: string;
  tracks: SyllabusTrack[];
  activeTrackId?: string;
  /** Base path for track tab links, e.g. `/learn/python?view=syllabus` */
  trackHrefBase?: string;
  continuous?: boolean;
  publicBrand?: boolean;
  publicArt?: Record<string, { src: string; alt: string }>;
};

const ACCENT: Record<
  SyllabusAccent,
  {
    shell: string;
    title: string;
    section: string;
    sectionTitle: string;
  }
> = {
  blue: {
    shell: "border-blue-300 bg-blue-50/80",
    title: "text-blue-800",
    section: "border-blue-200 bg-blue-100/60",
    sectionTitle: "text-blue-800",
  },
  green: {
    shell: "border-green-300 bg-green-50/80",
    title: "text-green-800",
    section: "border-green-300 bg-green-100/70",
    sectionTitle: "text-green-800",
  },
  rose: {
    shell: "border-rose-300 bg-rose-50/80",
    title: "text-rose-800",
    section: "border-rose-300 bg-rose-100/70",
    sectionTitle: "text-rose-800",
  },
  indigo: {
    shell: "border-indigo-300 bg-indigo-50/80",
    title: "text-indigo-900",
    section: "border-indigo-200 bg-indigo-100/60",
    sectionTitle: "text-indigo-900",
  },
  amber: {
    shell: "border-amber-300 bg-amber-50/80",
    title: "text-amber-900",
    section: "border-amber-200 bg-amber-100/70",
    sectionTitle: "text-amber-900",
  },
};

function NodeChip({ node }: { node: SyllabusNode }) {
  const className =
    "inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm font-medium text-slate-800 shadow-xs transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-900";
  if (node.href) {
    return (
      <Link href={node.href} prefetch={false} className={className}>
        {node.label}
      </Link>
    );
  }
  return <span className={className}>{node.label}</span>;
}

function FlowArrow({ publicBrand = false, direction = "down" }: { publicBrand?: boolean; direction?: "down" | "right" } = {}) {
  if (publicBrand) return <svg aria-hidden="true" className={direction === "right" ? publicStyles.roadmapRight : publicStyles.roadmapDown} width="30" height="30" viewBox="0 0 30 30" fill="none"><path d="M15 3v24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="15" cy="15" r="2" fill="currentColor"/></svg>;
  return (
    <span
      className="material-symbols-outlined shrink-0 text-slate-400"
      aria-hidden
    >
      arrow_downward
    </span>
  );
}

function PhaseBlock({ phase, publicBrand = false, publicArt }: { phase: SyllabusPhase; publicBrand?: boolean; publicArt?: Record<string, { src: string; alt: string }> }) {
  const a = ACCENT[phase.accent];
  const [activeChapter, setActiveChapter] = useState(0);
  const roadmapId = useId();
  return (
    <section
      className={`w-full overflow-hidden rounded-2xl border-2 ${a.shell} p-5 sm:p-6`}
    >
      <h2 className={`mb-5 text-center text-lg font-bold sm:text-xl ${a.title}`}>
        {phase.title}
      </h2>

      {phase.flow ? (
        <div className="mx-auto flex max-w-xs flex-col items-center gap-3">
          {phase.flow.map((node, i) => (
            <div
              key={`${phase.id}-${node.label}-${i}`}
              className="flex w-full flex-col items-center gap-3"
            >
              {i > 0 ? <FlowArrow publicBrand={publicBrand} /> : null}
              <div className="w-full [&_a]:w-full [&_a]:justify-center [&_span]:w-full [&_span]:justify-center">
                <NodeChip node={node} />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {phase.sections.length > 0 ? (
        <div className="flex flex-col gap-4">
          {phase.sections.map((section, sIdx) => {
            const key = section.nodes[0]?.href?.split("/").slice(2, 5).join("/") ?? "";
            const artwork = publicBrand ? publicArt?.[key] : undefined;
            return (
            <div
              key={`${phase.id}-${section.number}-${section.title}`}
              className="flex flex-col items-center gap-3"
            >
              {sIdx > 0 ? <FlowArrow publicBrand={publicBrand} /> : null}
              <div className={`w-full rounded-xl border ${a.section} p-4 ${publicBrand ? publicStyles.roadmapChapter : ""}`}>
                <h3
                  className={`mb-3 text-center text-sm font-bold sm:text-base ${a.sectionTitle}`}
                >
                  {publicBrand ? <button type="button" className={publicStyles.roadmapChapterToggle} aria-expanded={activeChapter === sIdx} aria-controls={`${roadmapId}-${sIdx}`} onClick={() => setActiveChapter(activeChapter === sIdx ? -1 : sIdx)}><span className={publicStyles.roadmapTitle}><span className={publicStyles.roadmapNumber}>{section.number}</span>{section.title}</span>{artwork && <img className={publicStyles.roadmapArt} src={artwork.src.replace("/dashboard-chapters/", "/curriculum-chapters/")} alt={artwork.alt} width="220" height="74" loading="lazy" decoding="async" />}<svg className={publicStyles.roadmapChevron} width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2"/></svg></button> : <>{section.number}. {section.title}</>}
                </h3>
                <div id={publicBrand ? `${roadmapId}-${sIdx}` : undefined} hidden={publicBrand && activeChapter !== sIdx} className={publicBrand ? publicStyles.roadmapNodes : "flex flex-wrap items-center justify-center gap-2"}>
                  {section.nodes.map((node, nIdx) => (
                    <div
                      key={`${section.number}-${node.label}-${nIdx}`}
                      className={publicBrand ? publicStyles.roadmapStep : "flex flex-wrap items-center gap-2"}
                    >
                      {nIdx > 0 ? (publicBrand ? <FlowArrow publicBrand direction="right" /> :
                        <span
                          className="material-symbols-outlined text-base text-slate-400"
                          aria-hidden
                        >
                          arrow_forward
                        </span>
                      ) : null}
                      <NodeChip node={node} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ); })}
        </div>
      ) : null}
    </section>
  );
}

export default function CourseSyllabusView({
  title,
  description,
  tracks,
  activeTrackId,
  trackHrefBase,
  continuous = false,
  publicBrand = false,
  publicArt,
}: Props) {
  if (continuous) {
    return (
      <div className="w-full max-w-4xl space-y-12">
        <header className="pb-4 border-b border-slate-200">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {description}
          </p>
        </header>

        <div className="flex flex-col items-stretch gap-12">
          {tracks.map((track, trackIdx) => (
            <div key={track.id} className="space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white shrink-0">
                  {trackIdx + 1}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{track.label} Track</h3>
                  <p className="text-xs text-slate-500">{track.description}</p>
                </div>
              </div>
              <div className="flex flex-col items-stretch gap-6">
                {track.phases.map((phase, phaseIdx) => (
                  <div key={phase.id} className="flex flex-col items-center gap-3">
                    {phaseIdx > 0 ? <FlowArrow /> : null}
                    <PhaseBlock phase={phase} />
                  </div>
                ))}
              </div>
              {trackIdx < tracks.length - 1 ? (
                <div className="flex justify-center py-4">
                  <span className="material-symbols-outlined text-2xl text-blue-500">
                    arrow_downward
                  </span>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const active =
    tracks.find((t) => t.id === activeTrackId) ?? tracks[0] ?? null;
  if (!active) return null;

  const showTabs = tracks.length > 1;

  return (
    <div className={publicBrand ? publicStyles.syllabusWireframe : "w-full max-w-4xl animate-[academy-video-in_0.4s_ease-out_both]"} data-public-syllabus={publicBrand || undefined}>
      <header className="mb-8">
        {showTabs ? (
          <div
            className="mb-5 flex flex-wrap gap-2"
            role="tablist"
            aria-label="Syllabus tracks"
          >
            {tracks.map((track) => {
              const isActive = track.id === active.id;
              const href = trackHrefBase
                ? `${trackHrefBase}${trackHrefBase.includes("?") ? "&" : "?"}track=${track.id}`
                : undefined;
              const className = isActive
                ? "rounded-lg bg-indigo-950 px-4 py-2 text-sm font-bold tracking-wide text-white"
                : "rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-900";
              if (href) {
                return (
                  <Link
                    key={track.id}
                    href={href}
                    role="tab"
                    aria-selected={isActive}
                    className={className}
                  >
                    {track.label}
                  </Link>
                );
              }
              return (
                <span key={track.id} className={className} role="tab">
                  {track.label}
                </span>
              );
            })}
          </div>
        ) : (
          <div className="mb-3 inline-flex items-center rounded-lg bg-indigo-950 px-4 py-2 text-sm font-bold tracking-wide text-white">
            {active.label}
          </div>
        )}
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {active.title || title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          {active.description || description}
        </p>
      </header>

      <div className="flex flex-col items-stretch gap-6">
        {active.phases.map((phase, phaseIdx) => (
          <div key={phase.id} className="flex flex-col items-center gap-3">
            {phaseIdx > 0 ? <FlowArrow publicBrand={publicBrand} /> : null}
            <PhaseBlock phase={phase} publicBrand={publicBrand} publicArt={publicArt} />
          </div>
        ))}
      </div>
    </div>
  );
}
