import { getAcademySubjectModules } from "./academy";
import {
  filterModulesBySlug,
  isMathTheoryLessonSlug,
} from "./academyExercises";

export type TrackSubject = { slug: string; label: string };

export type AcademyTrack = {
  /** Folder under content/academy/ that holds this track's subjects. */
  grade: string;
  /** URL of the track page; subjects live at `${base}/${subject}`. */
  base: string;
  /** Track name used in breadcrumbs and metadata. */
  label: string;
  heroLine: string;
  /** Short phrase for SEO descriptions, e.g. "NumPy code". */
  lessonBlurb: string;
  keywords: string[];
  /** Subjects in learning order; the first is shown on the track page. */
  subjects: TrackSubject[];
};

/**
 * AI & ML tracks that use the academy reader (Chapter → Topic → Subtopic).
 * Content lives at content/academy/<grade>/<subject>/NN-chapter/N-M-topic.mdx.
 */
export const ACADEMY_TRACKS = {
  "math-for-ai": {
    grade: "ai-ml",
    base: "/ai-ml/math-for-ai",
    label: "Math for AI",
    heroLine: "MATH FOR AI • FROM ZERO TO MODELS.",
    lessonBlurb: "Intuition, worked examples, and NumPy code",
    keywords: ["math for machine learning", "math for AI"],
    subjects: [
      { slug: "linear-algebra", label: "Linear Algebra" },
      { slug: "calculus", label: "Calculus" },
      { slug: "probability", label: "Probability" },
      { slug: "statistics", label: "Statistics" },
      { slug: "optimization", label: "Optimization" },
    ],
  },
  "machine-learning": {
    grade: "ml",
    base: "/ai-ml/machine-learning",
    label: "Machine Learning",
    heroLine: "MACHINE LEARNING • CONCEPTS FIRST.",
    lessonBlurb: "Plain-language explanations, worked examples, and scikit-learn code",
    keywords: ["machine learning", "scikit-learn", "machine learning tutorial"],
    subjects: [
      { slug: "foundations", label: "ML Foundations" },
      { slug: "supervised-learning", label: "Supervised Learning" },
      { slug: "classic-algorithms", label: "Classic Algorithms" },
      { slug: "unsupervised-learning", label: "Unsupervised Learning" },
      { slug: "advanced-production-ml", label: "Advanced & Production ML" },
    ],
  },
  "deep-learning": {
    grade: "dl",
    base: "/ai-ml/deep-learning",
    label: "Deep Learning",
    heroLine: "DEEP LEARNING • FROM NEURONS TO TRANSFORMERS.",
    lessonBlurb: "Plain-language explanations, worked examples, and PyTorch code",
    keywords: ["deep learning", "neural networks", "PyTorch"],
    subjects: [
      { slug: "neural-networks", label: "Neural Networks" },
      { slug: "training-deep-networks", label: "Training Deep Networks" },
      { slug: "computer-vision", label: "Computer Vision" },
      { slug: "sequences-and-transformers", label: "Sequences & Transformers" },
      { slug: "generative-deep-learning", label: "Generative Deep Learning" },
      { slug: "reinforcement-and-frontier", label: "Reinforcement & Frontier" },
    ],
  },
} satisfies Record<string, AcademyTrack>;

export type AcademyTrackId = keyof typeof ACADEMY_TRACKS;

export function getTrack(id: AcademyTrackId): AcademyTrack {
  return ACADEMY_TRACKS[id];
}

/** The track stored under content/academy/<grade>, if any. */
export function trackForGrade(grade: string): AcademyTrack | undefined {
  return Object.values(ACADEMY_TRACKS).find((t) => t.grade === grade);
}

export function getTrackSubject(id: AcademyTrackId, slug: string) {
  return getTrack(id).subjects.find((s) => s.slug === slug);
}

export function trackSubjectHref(track: AcademyTrack, slug: string) {
  return `${track.base}/${slug}`;
}

export function getTrackModules(id: AcademyTrackId, slug: string) {
  const track = getTrack(id);
  return filterModulesBySlug(
    getAcademySubjectModules(track.grade, slug, trackSubjectHref(track, slug)),
    isMathTheoryLessonSlug,
  );
}
