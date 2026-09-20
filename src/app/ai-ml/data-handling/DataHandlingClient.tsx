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
    slug: "data-preprocessing",
    label: "Data Preprocessing",
    topics: [
      "Data Cleaning",
      "Missing Values",
      "Outlier Detection",
      "Data Validation",
      "Data Profiling",
      "Feature Scaling",
      "Data Transformation",
      "Data Quality",
      "ETL Pipelines",
    ],
    chapters: [
      {
        title: "Data Cleaning Fundamentals",
        description:
          "Master techniques for cleaning messy real-world datasets, handling duplicates, and ensuring data quality.",
        slug: "data-cleaning-fundamentals",
      },
      {
        title: "Missing Data Strategies",
        description:
          "Advanced imputation techniques, MICE, KNN imputation, and handling missing data patterns.",
        slug: "missing-data-strategies",
      },
      {
        title: "Outlier Detection & Treatment",
        description:
          "Statistical and ML-based outlier detection, robust scaling, and anomaly handling techniques.",
        slug: "outlier-detection-treatment",
      },
      {
        title: "Data Validation & Profiling",
        description:
          "Automated data validation, schema validation, and comprehensive data profiling techniques.",
        slug: "data-validation-profiling",
      },
      {
        title: "Feature Scaling & Normalization",
        description:
          "StandardScaler, MinMaxScaler, RobustScaler, and advanced normalization techniques.",
        slug: "feature-scaling-normalization",
      },
      {
        title: "Data Transformation Pipelines",
        description:
          "Building robust, reusable data transformation pipelines with sklearn and custom transformers.",
        slug: "data-transformation-pipelines",
      },
      {
        title: "ETL for AI Projects",
        description:
          "Extract, Transform, Load processes specifically designed for machine learning workflows.",
        slug: "etl-ai-projects",
      },
    ],
  },
  {
    slug: "feature-engineering",
    label: "Feature Engineering",
    topics: [
      "Feature Selection",
      "Feature Creation",
      "Dimensionality Reduction",
      "Encoding Techniques",
      "Time Series Features",
      "Text Features",
      "Image Features",
      "Graph Features",
      "AutoML Features",
    ],
    chapters: [
      {
        title: "Feature Selection Techniques",
        description:
          "Statistical tests, recursive feature elimination, LASSO, and modern feature selection methods.",
        slug: "feature-selection-techniques",
      },
      {
        title: "Advanced Feature Creation",
        description:
          "Polynomial features, interaction terms, binning, and domain-specific feature engineering.",
        slug: "advanced-feature-creation",
      },
      {
        title: "Dimensionality Reduction",
        description:
          "PCA, t-SNE, UMAP, autoencoders, and choosing the right dimensionality reduction technique.",
        slug: "dimensionality-reduction",
      },
      {
        title: "Categorical Encoding Mastery",
        description:
          "One-hot, target encoding, embeddings, and handling high-cardinality categorical features.",
        slug: "categorical-encoding-mastery",
      },
      {
        title: "Time Series Feature Engineering",
        description:
          "Lag features, rolling statistics, seasonality, trend extraction, and temporal patterns.",
        slug: "time-series-feature-engineering",
      },
      {
        title: "Text Feature Engineering",
        description:
          "TF-IDF, word embeddings, BERT features, sentiment features, and NLP preprocessing.",
        slug: "text-feature-engineering",
      },
      {
        title: "Image Feature Extraction",
        description:
          "CNN features, transfer learning features, image statistics, and computer vision preprocessing.",
        slug: "image-feature-extraction",
      },
      {
        title: "Automated Feature Engineering",
        description:
          "AutoML feature generation, genetic algorithms, and automated feature discovery tools.",
        slug: "automated-feature-engineering",
      },
    ],
  },
  {
    slug: "big-data-ai",
    label: "Big Data for AI",
    topics: [
      "Distributed Computing",
      "Spark for ML",
      "Dask Processing",
      "Cloud Data",
      "Streaming Data",
      "Data Lakes",
      "Vector Databases",
      "GPU Processing",
      "Parallel Computing",
    ],
    chapters: [
      {
        title: "Distributed Data Processing",
        description:
          "Apache Spark, Dask, and Ray for large-scale data processing and machine learning.",
        slug: "distributed-data-processing",
      },
      {
        title: "Spark for Machine Learning",
        description:
          "MLlib, Spark SQL, and building scalable ML pipelines with Apache Spark.",
        slug: "spark-machine-learning",
      },
      {
        title: "Cloud Data Platforms",
        description:
          "AWS, GCP, Azure data services, and cloud-native data processing for AI workloads.",
        slug: "cloud-data-platforms",
      },
      {
        title: "Real-time Data Streaming",
        description:
          "Kafka, Kinesis, and building real-time ML pipelines with streaming data.",
        slug: "realtime-data-streaming",
      },
      {
        title: "Modern Data Lakes",
        description:
          "Delta Lake, Iceberg, and building data lakes optimized for AI and analytics.",
        slug: "modern-data-lakes",
      },
      {
        title: "Vector Databases for AI",
        description:
          "Pinecone, Weaviate, Chroma, and vector storage for embeddings and similarity search.",
        slug: "vector-databases-ai",
      },
      {
        title: "GPU-Accelerated Processing",
        description:
          "RAPIDS, CuDF, and leveraging GPUs for data processing and feature engineering.",
        slug: "gpu-accelerated-processing",
      },
    ],
  },
  {
    slug: "data-visualization",
    label: "Data Visualization",
    topics: [
      "Exploratory Analysis",
      "Statistical Plots",
      "Interactive Dashboards",
      "ML Visualizations",
      "Model Interpretability",
      "Data Storytelling",
      "Real-time Viz",
      "3D Visualization",
      "Web Dashboards",
    ],
    chapters: [
      {
        title: "Exploratory Data Analysis",
        description:
          "Comprehensive EDA techniques, statistical summaries, and data exploration best practices.",
        slug: "exploratory-data-analysis",
      },
      {
        title: "Advanced Statistical Plots",
        description:
          "Seaborn, Plotly, and creating publication-quality statistical visualizations.",
        slug: "advanced-statistical-plots",
      },
      {
        title: "Interactive Dashboards",
        description:
          "Streamlit, Dash, and building interactive data applications for stakeholders.",
        slug: "interactive-dashboards",
      },
      {
        title: "ML Model Visualizations",
        description:
          "Decision boundaries, learning curves, confusion matrices, and model performance visualization.",
        slug: "ml-model-visualizations",
      },
      {
        title: "Model Interpretability Plots",
        description:
          "SHAP plots, LIME visualizations, feature importance, and explainable AI techniques.",
        slug: "model-interpretability-plots",
      },
      {
        title: "Data Storytelling",
        description:
          "Creating compelling narratives with data, presentation techniques, and visual communication.",
        slug: "data-storytelling",
      },
      {
        title: "Real-time Visualization",
        description:
          "Live dashboards, streaming data visualization, and real-time monitoring systems.",
        slug: "realtime-visualization",
      },
    ],
  },
] as const;

export default function DataHandlingClient({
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
    "data-preprocessing",
    "feature-engineering",
    "big-data-ai",
    "data-visualization",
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
        title: key
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" "),
        open: key === categoryParam,
        lessons: sortedItems.map((t, lessonIndex) => ({
          label: `LESSON ${moduleIndex + 1}.${t.frontmatter.order ?? lessonIndex + 1}`,
          title: t.frontmatter.title || t.slug,
          href: `/learn/data-handling/${key}/${t.slug}`,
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
      href: `/learn/data-handling/${cat.slug}/${ch.slug}`,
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
      "Course roadmap through data handling. Click a lesson to open it.",
  };

  const baseHref = "/learn/data-handling";
  const lecturesCopy = {
    title: "Lectures",
    description:
      "Watch unit-by-unit video lessons. Attach YouTube IDs in the videos JSON anytime.",
  };

  return (
    <CourseIndexClient
      sidebarKicker="Data Handling"
      sidebarTitle="Module Index"
      progressPct={30}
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
          : "Data Handling for AI"
      }
      courseDescription={
        showSyllabus || showLecturesGallery || showExtras
          ? ""
          : "Master practical data preprocessing, cleaning, and manipulation techniques essential for AI projects. From raw data to ML-ready datasets — learn the complete data pipeline for 2026 AI systems."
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
            courseLabel="Data Handling"
          />
        ) : showSyllabus ? (
          <CourseSyllabusView
            title={syllabusCopy.title}
            description={syllabusCopy.description}
            tracks={[
              syllabusTrackFromModules(lectureModules, {
                title: syllabusCopy.title,
                description: syllabusCopy.description,
                phaseTitle: "Data Handling",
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
