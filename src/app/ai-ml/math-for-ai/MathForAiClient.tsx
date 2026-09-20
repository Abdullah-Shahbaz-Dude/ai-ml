"use client";

import { useSearchParams } from "next/navigation";
import CourseIndexClient, {
  type CourseIndexModule,
} from "../components/CourseIndexClient";
import AcademyLecturesView from "@/app/academy/components/AcademyLecturesView";
import CourseSyllabusView from "../components/CourseSyllabusView";
import CourseExtrasView from "../components/CourseExtrasView";
import type {
  CourseExtraKind,
  CourseExtrasFile,
} from "@/lib/content/courseExtrasTypes";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { syllabusTrackFromModules } from "@/lib/content/syllabusFromModules";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import type { LearnVideosFile } from "@/lib/content/learnVideos";

const CATEGORIES = [
  {
    slug: "linear-algebra",
    label: "Linear Algebra",
    topics: [
      "Vectors & Matrices",
      "Matrix Operations",
      "Eigenvalues & Eigenvectors",
      "SVD",
      "Matrix Decomposition",
      "Vector Spaces",
      "Linear Transformations",
      "Dot Products",
      "Matrix Calculus",
    ],
    chapters: [
      {
        title: "Vectors & Vector Operations",
        description:
          "Understanding vectors, vector addition, scalar multiplication, and geometric interpretations.",
        slug: "vectors-vector-operations",
      },
      {
        title: "Matrices & Matrix Operations",
        description:
          "Matrix multiplication, transpose, inverse, and fundamental matrix operations for AI.",
        slug: "matrices-matrix-operations",
      },
      {
        title: "Eigenvalues & Eigenvectors",
        description:
          "Computing eigenvalues, eigenvectors, and their applications in dimensionality reduction.",
        slug: "eigenvalues-eigenvectors",
      },
      {
        title: "Singular Value Decomposition",
        description:
          "SVD theory, computation, and applications in machine learning and data compression.",
        slug: "singular-value-decomposition",
      },
      {
        title: "Matrix Decompositions",
        description:
          "LU, QR, Cholesky decompositions and their use in numerical algorithms.",
        slug: "matrix-decompositions",
      },
      {
        title: "Vector Spaces & Linear Maps",
        description:
          "Abstract vector spaces, linear transformations, and basis vectors.",
        slug: "vector-spaces-linear-maps",
      },
      {
        title: "Matrix Calculus for AI",
        description:
          "Gradients, Jacobians, Hessians, and matrix derivatives in machine learning.",
        slug: "matrix-calculus-ai",
      },
    ],
  },
  {
    slug: "calculus",
    label: "Calculus",
    topics: [
      "Derivatives",
      "Partial Derivatives",
      "Gradients",
      "Chain Rule",
      "Optimization",
      "Multivariable Calculus",
      "Vector Calculus",
      "Lagrange Multipliers",
      "Taylor Series",
    ],
    chapters: [
      {
        title: "Derivatives & Differentiation",
        description:
          "Single-variable calculus, derivative rules, and applications to optimization.",
        slug: "derivatives-differentiation",
      },
      {
        title: "Partial Derivatives",
        description:
          "Multivariable functions, partial derivatives, and gradient computation.",
        slug: "partial-derivatives",
      },
      {
        title: "The Chain Rule",
        description:
          "Chain rule for composite functions and its crucial role in backpropagation.",
        slug: "chain-rule",
      },
      {
        title: "Gradients & Directional Derivatives",
        description:
          "Gradient vectors, directional derivatives, and geometric interpretation.",
        slug: "gradients-directional-derivatives",
      },
      {
        title: "Optimization Theory",
        description:
          "Finding minima/maxima, critical points, and optimization in machine learning.",
        slug: "optimization-theory",
      },
      {
        title: "Multivariable Calculus",
        description:
          "Functions of multiple variables, level curves, and optimization constraints.",
        slug: "multivariable-calculus",
      },
      {
        title: "Lagrange Multipliers",
        description: "Constrained optimization and Lagrange multiplier method.",
        slug: "lagrange-multipliers",
      },
      {
        title: "Taylor Series & Approximations",
        description:
          "Taylor expansions, linear approximations, and their use in ML algorithms.",
        slug: "taylor-series-approximations",
      },
    ],
  },
  {
    slug: "probability-statistics",
    label: "Probability & Statistics",
    topics: [
      "Probability Theory",
      "Distributions",
      "Bayes' Theorem",
      "Statistical Inference",
      "Hypothesis Testing",
      "Regression Analysis",
      "Information Theory",
      "Monte Carlo Methods",
      "Bayesian Statistics",
    ],
    chapters: [
      {
        title: "Probability Fundamentals",
        description:
          "Sample spaces, events, probability axioms, and conditional probability.",
        slug: "probability-fundamentals",
      },
      {
        title: "Probability Distributions",
        description:
          "Discrete and continuous distributions: Gaussian, Bernoulli, Poisson, and more.",
        slug: "probability-distributions",
      },
      {
        title: "Bayes' Theorem & Applications",
        description:
          "Bayesian reasoning, prior/posterior distributions, and Bayesian machine learning.",
        slug: "bayes-theorem-applications",
      },
      {
        title: "Statistical Inference",
        description:
          "Parameter estimation, confidence intervals, and statistical decision making.",
        slug: "statistical-inference",
      },
      {
        title: "Hypothesis Testing",
        description:
          "Null/alternative hypotheses, p-values, and statistical significance testing.",
        slug: "hypothesis-testing",
      },
      {
        title: "Regression & Correlation",
        description:
          "Linear regression, correlation analysis, and statistical modeling.",
        slug: "regression-correlation",
      },
      {
        title: "Information Theory",
        description:
          "Entropy, mutual information, KL divergence, and information-theoretic concepts.",
        slug: "information-theory",
      },
      {
        title: "Monte Carlo Methods",
        description:
          "Random sampling, Monte Carlo integration, and simulation techniques.",
        slug: "monte-carlo-methods",
      },
    ],
  },
  {
    slug: "optimization",
    label: "Optimization",
    topics: [
      "Gradient Descent",
      "Convex Optimization",
      "Constrained Optimization",
      "Linear Programming",
      "Nonlinear Optimization",
      "Stochastic Optimization",
      "Evolutionary Algorithms",
      "Global Optimization",
      "Numerical Methods",
    ],
    chapters: [
      {
        title: "Gradient Descent Algorithms",
        description:
          "Batch, stochastic, and mini-batch gradient descent with convergence analysis.",
        slug: "gradient-descent-algorithms",
      },
      {
        title: "Convex Optimization",
        description:
          "Convex sets, convex functions, and guaranteed global optimization.",
        slug: "convex-optimization",
      },
      {
        title: "Advanced Optimizers",
        description:
          "Adam, RMSprop, AdaGrad, and modern optimization algorithms for deep learning.",
        slug: "advanced-optimizers",
      },
      {
        title: "Constrained Optimization",
        description:
          "Equality and inequality constraints, KKT conditions, and constrained ML problems.",
        slug: "constrained-optimization",
      },
      {
        title: "Linear Programming",
        description:
          "Simplex method, duality theory, and linear optimization applications.",
        slug: "linear-programming",
      },
      {
        title: "Stochastic Optimization",
        description:
          "Optimization under uncertainty, stochastic gradient methods, and variance reduction.",
        slug: "stochastic-optimization",
      },
      {
        title: "Evolutionary Algorithms",
        description:
          "Genetic algorithms, particle swarm optimization, and bio-inspired optimization.",
        slug: "evolutionary-algorithms",
      },
      {
        title: "Numerical Optimization Methods",
        description:
          "Newton's method, quasi-Newton methods, and numerical optimization techniques.",
        slug: "numerical-optimization-methods",
      },
    ],
  },
] as const;

export default function MathForAiClient({
  topics,
  view = "theory",
  videos = null,
  extras = null,
}: {
  topics: LearnTopicMeta[];
  view?: AcademyIndexView;
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
}) {
  const searchParams = useSearchParams();

  const grouped = topics.reduce<Record<string, LearnTopicMeta[]>>((acc, t) => {
    const cat = t.frontmatter.category ?? "general";
    (acc[cat] ??= []).push(t);
    return acc;
  }, {});

  const categoryOrder = [
    "linear-algebra",
    "calculus",
    "probability-statistics",
    "optimization",
    "statistics",
    "general",
  ];

  const moduleKeys = Array.from(
    new Set([...categoryOrder, ...Object.keys(grouped)]),
  )
    .filter((k) => (grouped[k]?.length ?? 0) > 0)
    .sort((a, b) => {
      const aVals = (grouped[a] ?? [])
        .map((t) => t.frontmatter.categoryOrder)
        .filter((n): n is number => typeof n === "number" && !Number.isNaN(n));
      const bVals = (grouped[b] ?? [])
        .map((t) => t.frontmatter.categoryOrder)
        .filter((n): n is number => typeof n === "number" && !Number.isNaN(n));

      const aExplicit = aVals.length > 0 ? Math.min(...aVals) : undefined;
      const bExplicit = bVals.length > 0 ? Math.min(...bVals) : undefined;
      if (typeof aExplicit === "number" || typeof bExplicit === "number") {
        return (aExplicit ?? 1e9) - (bExplicit ?? 1e9);
      }

      const aIdx = categoryOrder.indexOf(a);
      const bIdx = categoryOrder.indexOf(b);
      if (aIdx !== -1 || bIdx !== -1)
        return (aIdx === -1 ? 1e9 : aIdx) - (bIdx === -1 ? 1e9 : bIdx);

      return a.localeCompare(b);
    });

  const categoryParam =
    searchParams.get("category") ?? moduleKeys[0] ?? "general";

  const topicModules: CourseIndexModule[] = moduleKeys.map(
    (key, moduleIndex) => {
      const items = grouped[key] ?? [];
      const sortedItems = [...items].sort((a, b) => {
        const aOrder = a.frontmatter.order;
        const bOrder = b.frontmatter.order;
        if (typeof aOrder === "number" || typeof bOrder === "number") {
          return (aOrder ?? 1e9) - (bOrder ?? 1e9);
        }
        const aTitle = a.frontmatter.title || a.slug;
        const bTitle = b.frontmatter.title || b.slug;
        return aTitle.localeCompare(bTitle);
      });
      return {
        numberLabel: String(moduleIndex + 1).padStart(2, "0"),
        title:
          key === "linear-algebra"
            ? "Linear Algebra"
            : key === "probability-statistics"
              ? "Probability & Statistics"
              : key === "general"
                ? "General"
                : key
                    .split("-")
                    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                    .join(" "),
        open: key === categoryParam,
        lessons: sortedItems.map((t, lessonIndex) => ({
          label: `LESSON ${moduleIndex + 1}.${t.frontmatter.order ?? lessonIndex + 1}`,
          title: t.frontmatter.title || t.slug,
          href: `/learn/math-for-ai/${key}/${t.slug}`,
        })),
      };
    },
  );

  const chapterModules: CourseIndexModule[] = CATEGORIES.map((cat, i) => ({
    numberLabel: String(i + 1).padStart(2, "0"),
    title: cat.label,
    lessons: cat.chapters.map((ch, j) => ({
      label: `LESSON ${j + 1}`,
      title: ch.title,
      href: `/learn/math-for-ai/${cat.slug}/${ch.slug}`,
    })),
  }));

  const lectureModules =
    topicModules.length > 0 ? topicModules : chapterModules;
  const showLecturesGallery =
    view === "lectures" && videos != null && lectureModules.length > 0;
  const modules = view === "lectures" ? lectureModules : topicModules;
  const showSyllabus = view === "syllabus";
  const showExtras = isCourseExtraKind(view);
  const extrasKind: CourseExtraKind | null = showExtras
    ? (view as CourseExtraKind)
    : null;
  const extrasCopy: Record<
    CourseExtraKind,
    { title: string; description: string }
  > = {
    labs: {
      title: "Labs",
      description:
        "Hands-on practicals that reinforce the course material. Open a lab when it’s ready.",
    },
    quizzes: {
      title: "Quizzes",
      description:
        "Short checks to lock in what you’ve learned. New quizzes appear here as they’re published.",
    },
    resources: {
      title: "Resources",
      description:
        "Cheatsheets, links, and extra files that support this course.",
    },
  };
  const syllabusCopy = {
    title: "Syllabus",
    description:
      "Course roadmap through the mathematical foundations for AI. Click a lesson to open it.",
  };

  const baseHref = "/learn/math-for-ai";
  const lecturesCopy = {
    title: "Lectures",
    description:
      "Watch unit-by-unit video lessons. Attach YouTube IDs in the videos JSON anytime.",
  };

  return (
    <CourseIndexClient
      sidebarKicker="Math for AI"
      sidebarTitle="Module Index"
      progressPct={65}
      sidebarNav={[
        {
          label: "Syllabus",
          icon: "list_alt",
          href: `${baseHref}?view=syllabus`,
          active: view === "syllabus",
        },
        {
          label: "Theory",
          icon: "menu_book",
          href: baseHref,
          active: view === "theory",
        },
        {
          label: "Lectures",
          icon: "video_library",
          href: `${baseHref}?view=lectures`,
          active: view === "lectures",
        },
        {
          label: "Labs",
          icon: "terminal",
          href: `${baseHref}?view=labs`,
          active: view === "labs",
        },
        {
          label: "Quizzes",
          icon: "quiz",
          href: `${baseHref}?view=quizzes`,
          active: view === "quizzes",
        },
        {
          label: "Resources",
          icon: "folder_open",
          href: `${baseHref}?view=resources`,
          active: view === "resources",
        },
      ]}
      courseMetaKickerLeft={
        showLecturesGallery || showSyllabus || showExtras
          ? ""
          : "Advanced Track"
      }
      courseMetaKickerRight={
        showLecturesGallery || showSyllabus || showExtras
          ? ""
          : "24 Lessons • 8 Labs"
      }
      courseTitle={
        showSyllabus || showLecturesGallery || showExtras
          ? ""
          : "Mathematics for AI"
      }
      courseDescription={
        showSyllabus || showLecturesGallery || showExtras
          ? ""
          : "The mathematical foundations that keep showing up everywhere: vectors, dot products, gradients, and the geometry of matrices. Essential math concepts for understanding modern AI systems."
      }
      modules={showLecturesGallery || showSyllabus || showExtras ? [] : modules}
      sidebarFullHeight
      fullBleed
      sidebarBackHref="/learn"
      mainMaxWidthClassName={
        showLecturesGallery || showSyllabus || showExtras
          ? "max-w-4xl"
          : undefined
      }
      mainOverride={
        showExtras && extrasKind ? (
          <CourseExtrasView
            kind={extrasKind}
            title={extrasCopy[extrasKind].title}
            description={extrasCopy[extrasKind].description}
            items={extras?.items ?? []}
            courseLabel="Math for AI"
          />
        ) : showSyllabus ? (
          <CourseSyllabusView
            title={syllabusCopy.title}
            description={syllabusCopy.description}
            tracks={[
              syllabusTrackFromModules(lectureModules, {
                title: syllabusCopy.title,
                description: syllabusCopy.description,
                phaseTitle: "Mathematics for AI",
              }),
            ]}
            activeTrackId="main"
          />
        ) : showLecturesGallery && videos ? (
          <AcademyLecturesView
            modules={lectureModules}
            videos={videos}
            courseTitle={lecturesCopy.title}
            courseDescription={lecturesCopy.description}
          />
        ) : undefined
      }
    />
  );
}
