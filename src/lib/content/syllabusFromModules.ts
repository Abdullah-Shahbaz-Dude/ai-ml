import type { CourseIndexModule } from "@/app/ai-ml/components/CourseIndexClient";

export type SyllabusNode = {
  label: string;
  href?: string;
};

export type SyllabusSection = {
  number: string;
  title: string;
  nodes: SyllabusNode[];
};

export type SyllabusAccent = "blue" | "green" | "rose" | "indigo" | "amber";

export type SyllabusPhase = {
  id: string;
  title: string;
  accent: SyllabusAccent;
  sections: SyllabusSection[];
  /** Flat flow nodes (Phase 0 style) */
  flow?: SyllabusNode[];
};

export type SyllabusTrack = {
  id: string;
  label: string;
  title: string;
  description: string;
  phases: SyllabusPhase[];
};

const ACCENTS: SyllabusAccent[] = ["blue", "green", "rose", "indigo", "amber"];

/**
 * Build a single syllabus track from course index modules.
 * Each module becomes one section; each lesson becomes a chip.
 */
export function syllabusTrackFromModules(
  modules: CourseIndexModule[],
  meta: {
    id?: string;
    label?: string;
    title: string;
    description: string;
    phaseTitle?: string;
  },
): SyllabusTrack {
  const sections: SyllabusSection[] = modules
    .filter((m) => m.lessons.length > 0)
    .map((m) => ({
      number: m.numberLabel.replace(/^0+/, "") || m.numberLabel,
      title: m.title,
      nodes: m.lessons.map((l) => ({
        label: l.title,
        href: l.href,
      })),
    }));

  return {
    id: meta.id ?? "main",
    label: meta.label ?? "Syllabus",
    title: meta.title,
    description: meta.description,
    phases: [
      {
        id: "modules",
        title: meta.phaseTitle ?? meta.title,
        accent: "indigo",
        sections,
      },
    ],
  };
}

/** One module per phase (useful for long course outlines). */
export function syllabusTrackFromModulesAsPhases(
  modules: CourseIndexModule[],
  meta: {
    id?: string;
    label?: string;
    title: string;
    description: string;
  },
): SyllabusTrack {
  const phases: SyllabusPhase[] = modules
    .filter((m) => m.lessons.length > 0)
    .map((m, i) => ({
      id: `mod-${m.numberLabel}`,
      title: `${m.numberLabel} · ${m.title}`,
      accent: ACCENTS[i % ACCENTS.length]!,
      sections: [
        {
          number: m.numberLabel.replace(/^0+/, "") || m.numberLabel,
          title: m.title,
          nodes: m.lessons.map((l) => ({
            label: l.title,
            href: l.href,
          })),
        },
      ],
    }));

  return {
    id: meta.id ?? "main",
    label: meta.label ?? "Syllabus",
    title: meta.title,
    description: meta.description,
    phases,
  };
}
