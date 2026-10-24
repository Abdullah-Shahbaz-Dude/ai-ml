"use client";

import { useMemo } from "react";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import type { LearnVideosFile } from "@/lib/content/learnVideos";
import type { CourseExtrasFile } from "@/lib/content/courseExtrasTypes";
import TrackEditorialClient, {
  type TrackCategory,
} from "../components/TrackEditorialClient";

const CATEGORIES_DATA = [
  {
    slug: "data-preprocessing",
    label: "Data Preprocessing",
    description:
      "Missing data strategies, automated data profiling, robust outlier mitigation, and transformation pipelines.",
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
    description:
      "High-cardinality target encodings, interaction terms, temporal lags, and automated feature selection.",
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
    label: "Big Data & Distributed Ingestion",
    description:
      "Distributed Spark MLlib pipelines, Ray streaming datasets, Delta Lake schemas, and vector stores.",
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
    label: "Visualization & Observability",
    description:
      "Exploratory analysis, SHAP / LIME explainability plots, high-dimensional projections, and real-time streams.",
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
];

type Props = {
  topics?: LearnTopicMeta[];
  view?: AcademyIndexView;
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
};

export default function DataHandlingClient({
  topics: _topics = [],
  view = "theory",
  videos = null,
  extras = null,
}: Props) {
  const categories: TrackCategory[] = useMemo(() => {
    return CATEGORIES_DATA.map((cat, i) => ({
      slug: cat.slug,
      label: cat.label,
      description: cat.description,
      lessons: cat.chapters.map((ch, j) => ({
        label: `LESSON ${i + 1}.${j + 1}`,
        title: ch.title,
        description: ch.description,
        href: `/ai-ml/data-handling/${cat.slug}/${ch.slug}`,
      })),
    }));
  }, []);

  return (
    <TrackEditorialClient
      trackNum="03"
      trackBadge="TRACK 03 • DATA SYSTEMS"
      headlineLine1="CONSTRUCT"
      headlineLine2Main="DATA"
      headlineLine2Italic="pipelines."
      headlineLine3="FROM FIRST PRINCIPLES."
      subtitle="Build resilient data preprocessing pipelines: feature normalization, categorical encoding, missing value imputation, schema validation, and high-throughput data loading."
      metrics={{
        stat1Value: 29,
        stat1Label: "Ingestion Units",
        stat2Value: "4 Pipelines",
        stat2Label: "Preproc • Features • BigData • Viz",
        stat3Value: "100%",
        stat3Label: "ETL & Streaming Tools",
        stat4Label: "Completed Ingestion Units",
      }}
      baseHref="/ai-ml/data-handling"
      categories={categories}
      view={view}
      videos={videos}
      extras={extras}
      workstationCallout={{
        badge: "Data Processing Sandbox",
        title: "Build High-Throughput Streaming & Transformation Workflows.",
        description:
          "Simulate data cleansing, feature normalization, and streaming data validation pipelines directly in the workstation with live execution feedback.",
        primaryActionLabel: "Start Ingestion Lesson 01",
        primaryActionHref: "/ai-ml/data-handling/data-preprocessing/data-cleaning-fundamentals",
        secondaryActionLabel: "Explore All Labs",
        secondaryActionHref: "/ai-lab",
      }}
    />
  );
}
