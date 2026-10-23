import type { CourseIndexModule } from "@/app/ai-ml/components/CourseIndexClient";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import {
  ADVANCED_LESSON_ORDER,
  INTERMEDIATE_CATEGORIES,
  advancedLearnTopics,
  intermediateLearnTopics,
  learnLessonHref,
} from "@/lib/content/learnPython";
import type {
  SyllabusPhase,
  SyllabusTrack,
} from "@/lib/content/syllabusFromModules";
import { syllabusTrackFromModules } from "@/lib/content/syllabusFromModules";

export const PYTHON_BASIC_PHASES: SyllabusPhase[] = [
  {
    id: "phase-0",
    title: "Phase 0: Setup & Fundamentals",
    accent: "blue",
    sections: [],
    flow: [
      {
        label: "Install Latest Python",
        href: "/learn/python/basic/environment-setup-installation",
      },
      {
        label: "VS Code + Python Extension",
        href: "/learn/python/basic/environment-setup-installation",
      },
      {
        label: "Basic Terminal Commands",
        href: "/learn/python/basic/introduction-to-python-programming",
      },
    ],
  },
  {
    id: "phase-1",
    title: "Phase 1: Core Basics",
    accent: "green",
    sections: [
      {
        number: "1",
        title: "Data Types & Variables",
        nodes: [
          {
            label: "int, float, str, bool, None",
            href: "/learn/python/basic/basic-python-syntax-and-structure",
          },
          {
            label: "TypeCasting",
            href: "/learn/python/basic/basic-python-syntax-and-structure",
          },
          { label: "f-strings", href: "/learn/python/basic/f-string" },
          {
            label: "Basic Operators",
            href: "/learn/python/basic/operators-and-expressions",
          },
          {
            label: "User Input",
            href: "/learn/python/basic/introduction-to-python-programming",
          },
        ],
      },
      {
        number: "2",
        title: "Data Structures Basic",
        nodes: [
          {
            label: "Lists, Tuples, Strings — indexing, slicing, methods",
            href: "/learn/python/basic/built-in-data-structures",
          },
          {
            label: "Dictionaries basic",
            href: "/learn/python/basic/built-in-data-structures",
          },
          {
            label: "Sets basic",
            href: "/learn/python/basic/built-in-data-structures",
          },
        ],
      },
      {
        number: "3",
        title: "Control Flow",
        nodes: [
          {
            label: "if/elif/else",
            href: "/learn/python/basic/control-structures",
          },
          {
            label: "for loops",
            href: "/learn/python/basic/control-structures",
          },
          {
            label: "while loops",
            href: "/learn/python/basic/control-structures",
          },
          {
            label: "break, continue",
            href: "/learn/python/basic/control-structures",
          },
        ],
      },
      {
        number: "4",
        title: "Functions Basic",
        nodes: [
          {
            label: "Defining Functions",
            href: "/learn/python/basic/modular-programming-in-python",
          },
          {
            label: "Parameters & Return",
            href: "/learn/python/basic/modular-programming-in-python",
          },
          {
            label: "Default Arguments",
            href: "/learn/python/args-kwargs/argskwargs",
          },
          {
            label: "DocString",
            href: "/learn/python/basic/modular-programming-in-python",
          },
        ],
      },
    ],
  },
  {
    id: "phase-2",
    title: "Phase 2: Core Programming",
    accent: "rose",
    sections: [
      {
        number: "5",
        title: "Modules & Packages",
        nodes: [
          {
            label: "Import Variations",
            href: "/learn/python/basic/python-modules-and-built-in-data-structures",
          },
          {
            label: "Package Structure (__init__.py, __main__.py)",
            href: "/learn/python/basic/modular-programming-in-python",
          },
          {
            label: "if __name__",
            href: "/learn/python/basic/modular-programming-in-python",
          },
          {
            label: "__pycache__",
            href: "/learn/python/basic/python-modules-and-built-in-data-structures",
          },
        ],
      },
      {
        number: "6",
        title: "File I/O & Data",
        nodes: [
          {
            label: "Reading/Writing Files — Text + Binary",
            href: "/learn/python/file-io/overview",
          },
          { label: "OS module", href: "/learn/python/file-io/overview" },
          { label: "pathlib", href: "/learn/python/file-io/overview" },
        ],
      },
      {
        number: "7",
        title: "Exception Handling",
        nodes: [
          {
            label: "try/except/else/finally",
            href: "/learn/python/basic/advanced-python-concepts",
          },
          {
            label: "Raising Error",
            href: "/learn/python/basic/advanced-python-concepts",
          },
        ],
      },
    ],
  },
];

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function intermediateModules(
  learnTopics: LearnTopicMeta[],
): CourseIndexModule[] {
  const items = intermediateLearnTopics(learnTopics);
  return INTERMEDIATE_CATEGORIES.map((cat, index) => {
    const lessons = items.filter((t) => t.frontmatter.category === cat);
    return {
      numberLabel: String(index + 1).padStart(2, "0"),
      title: titleFromSlug(cat),
      lessons: lessons.map((t, i) => ({
        label: `LESSON ${i + 1}`,
        title: t.frontmatter.title || t.slug,
        href: learnLessonHref(cat, t.slug),
      })),
    };
  }).filter((m) => m.lessons.length > 0);
}

function advancedModules(learnTopics: LearnTopicMeta[]): CourseIndexModule[] {
  const items = advancedLearnTopics(learnTopics);
  const byCat = new Map<string, LearnTopicMeta[]>();
  for (const t of items) {
    const cat = t.frontmatter.category ?? "general";
    const list = byCat.get(cat) ?? [];
    list.push(t);
    byCat.set(cat, list);
  }

  const preferredCats = [
    ...new Set(ADVANCED_LESSON_ORDER.map((l) => l.category)),
  ];
  const cats = [
    ...preferredCats.filter((c) => byCat.has(c)),
    ...[...byCat.keys()].filter((c) => !preferredCats.includes(c)),
  ];

  return cats
    .map((cat, index) => {
      const lessons = byCat.get(cat) ?? [];
      return {
        numberLabel: String(index + 1).padStart(2, "0"),
        title: titleFromSlug(cat),
        lessons: lessons.map((t, i) => ({
          label: `LESSON ${i + 1}`,
          title: t.frontmatter.title || t.slug,
          href: learnLessonHref(cat, t.slug),
        })),
      };
    })
    .filter((m) => m.lessons.length > 0);
}

export function buildPythonSyllabusTracks(
  learnTopics: LearnTopicMeta[],
): SyllabusTrack[] {
  const basic: SyllabusTrack = {
    id: "basic",
    label: "Basic",
    title: "Basic Python Syllabus",
    description:
      "Your learning path from setup through core programming. Click any topic to open the matching lesson.",
    phases: PYTHON_BASIC_PHASES,
  };

  const intermediate = syllabusTrackFromModules(
    intermediateModules(learnTopics),
    {
      id: "intermediate",
      label: "Intermediate",
      title: "Intermediate Python Syllabus",
      description:
        "Category-by-category path through intermediate topics. Click a lesson to open it.",
      phaseTitle: "Intermediate track",
    },
  );

  const advanced = syllabusTrackFromModules(advancedModules(learnTopics), {
    id: "advanced",
    label: "Advanced",
    title: "Advanced Python Syllabus",
    description:
      "OOP, decorators, async, and capstone topics. Click a lesson to open it.",
    phaseTitle: "Advanced track",
  });

  return [basic, intermediate, advanced].filter((t) =>
    t.phases.some(
      (p) =>
        (p.flow?.length ?? 0) > 0 || p.sections.some((s) => s.nodes.length > 0),
    ),
  );
}

export function resolvePythonSyllabusTrack(
  raw: string | null | undefined,
): string {
  const t = String(raw ?? "")
    .trim()
    .toLowerCase();
  if (t === "intermediate" || t === "advanced" || t === "basic") return t;
  return "basic";
}
