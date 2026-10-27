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
  "python": {
    grade: "py",
    base: "/ai-ml/python",
    label: "Python Programming",
    heroLine: "PYTHON • FROM FIRST LINE TO PRODUCTION CODE.",
    lessonBlurb: "Beginner-friendly explanations with runnable Python examples",
    keywords: ["Python", "Python programming", "learn Python"],
    subjects: [
      { slug: "foundations", label: "Foundations" },
      { slug: "data-types-and-operators", label: "Data Types & Operators" },
      { slug: "control-flow-and-functions", label: "Control Flow & Functions" },
      { slug: "errors-files-and-testing", label: "Errors, Files & Testing" },
      { slug: "object-oriented-python", label: "Object-Oriented Python" },
      { slug: "advanced-python", label: "Advanced Python" },
    ],
  },
  "data-handling": {
    grade: "dh",
    base: "/ai-ml/data-handling",
    label: "Data Handling",
    heroLine: "DATA HANDLING • FROM RAW FILES TO CLEAN FEATURES.",
    lessonBlurb: "NumPy and pandas explanations with worked examples",
    keywords: ["data handling", "pandas", "NumPy", "data cleaning"],
    subjects: [
      { slug: "numpy", label: "NumPy" },
      { slug: "pandas-essentials", label: "pandas Essentials" },
      { slug: "loading-and-storing-data", label: "Loading & Storing Data" },
      { slug: "cleaning-and-wrangling", label: "Cleaning & Wrangling" },
      { slug: "aggregation-and-time-series", label: "Aggregation & Time Series" },
      { slug: "visualization-and-pipelines", label: "Visualization & Pipelines" },
    ],
  },
  "dsa": {
    grade: "dsa",
    base: "/ai-ml/dsa",
    label: "Data Structures & Algorithms",
    heroLine: "DATA STRUCTURES & ALGORITHMS • THINK IN STEPS.",
    lessonBlurb: "Clear explanations, traced examples, and Python code",
    keywords: ["data structures", "algorithms", "DSA", "Big-O"],
    subjects: [
      { slug: "foundations", label: "Foundations" },
      { slug: "linear-structures", label: "Linear Structures" },
      { slug: "sorting-and-searching", label: "Sorting & Searching" },
      { slug: "trees-and-graphs", label: "Trees & Graphs" },
      { slug: "algorithm-design", label: "Algorithm Design" },
      { slug: "advanced-and-ai-algorithms", label: "Advanced & AI Algorithms" },
    ],
  },
  "generative-ai-llms": {
    grade: "gai",
    base: "/ai-ml/generative-ai-llms",
    label: "Generative AI & LLMs",
    heroLine: "GENERATIVE AI & LLMS • BUILD, PROMPT, RETRIEVE.",
    lessonBlurb: "Plain-language explanations of LLMs, RAG and agents with Python code",
    keywords: ["generative AI", "large language models", "LLM", "RAG", "AI agents"],
    subjects: [
      { slug: "llm-foundations", label: "LLM Foundations" },
      { slug: "build-an-llm", label: "Build an LLM from Scratch" },
      { slug: "prompting-and-using-llms", label: "Prompting & Using LLMs" },
      { slug: "retrieval-augmented-generation", label: "Retrieval-Augmented Generation" },
      { slug: "agents-and-tools", label: "Agents & Tools" },
      { slug: "alignment-evaluation-and-safety", label: "Alignment, Evaluation & Safety" },
    ],
  },
  "ai-engineering": {
    grade: "aie",
    base: "/ai-ml/ai-engineering",
    label: "AI Engineering & MLOps",
    heroLine: "AI ENGINEERING & MLOPS • FROM NOTEBOOK TO PRODUCTION.",
    lessonBlurb: "Production ML explained with diagrams, examples and Python code",
    keywords: ["AI engineering", "MLOps", "model deployment", "ML systems"],
    subjects: [
      { slug: "ml-systems-design", label: "ML Systems Design" },
      { slug: "model-development", label: "Model Development" },
      { slug: "deployment-and-serving", label: "Deployment & Serving" },
      { slug: "mlops-pipelines", label: "MLOps Pipelines" },
      { slug: "monitoring-and-maintenance", label: "Monitoring & Maintenance" },
      { slug: "foundation-model-engineering", label: "Foundation-Model Engineering" },
    ],
  },
  "backend-engineering": {
    grade: "be",
    base: "/ai-ml/backend-engineering",
    label: "Backend Engineering",
    heroLine: "BACKEND ENGINEERING • SYSTEMS THAT SCALE.",
    lessonBlurb: "Backend and systems concepts explained with diagrams and code",
    keywords: ["backend engineering", "system design", "distributed systems", "APIs"],
    subjects: [
      { slug: "linux-and-networking", label: "Linux & Networking" },
      { slug: "apis-and-python-servers", label: "APIs & Python Servers" },
      { slug: "databases-concurrency-and-caching", label: "Databases, Concurrency & Caching" },
      { slug: "security", label: "Security" },
      { slug: "architecture-and-distributed-systems", label: "Architecture & Distributed Systems" },
      { slug: "deployment-and-cloud", label: "Deployment & Cloud" },
      { slug: "scalability-and-reliability", label: "Scalability & Reliability" },
    ],
  },
  "ai-specializations": {
    grade: "aisp",
    base: "/ai-ml/ai-specializations",
    label: "AI Specializations",
    heroLine: "AI SPECIALIZATIONS • VISION, LANGUAGE, SPEECH & MORE.",
    lessonBlurb: "Applied AI explained with examples and Python code",
    keywords: ["computer vision", "NLP", "speech recognition", "recommender systems"],
    subjects: [
      { slug: "computer-vision-applications", label: "Computer Vision Applications" },
      { slug: "nlp-applications", label: "NLP Applications" },
      { slug: "speech-and-audio", label: "Speech & Audio" },
      { slug: "recommender-systems", label: "Recommender Systems" },
      { slug: "time-series-and-tabular-dl", label: "Time Series & Tabular DL" },
      { slug: "domain-ai", label: "Domain AI" },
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
