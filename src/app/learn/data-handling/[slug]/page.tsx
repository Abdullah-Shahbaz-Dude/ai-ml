import { notFound } from "next/navigation";
import { Suspense } from "react";
import CourseCatalogClient from "../../components/CourseCatalogClient";

type Params = { slug: string };

// Define categories data
const CATEGORIES = [
  {
    slug: "data-preprocessing",
    title: "Data Preprocessing",
    description:
      "Master data cleaning, validation, and transformation techniques for AI projects.",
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
    color: "emerald",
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
    title: "Feature Engineering",
    description:
      "Advanced feature selection, creation, and dimensionality reduction techniques.",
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
    color: "blue",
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
    title: "Big Data for AI",
    description:
      "Distributed computing, cloud platforms, and scalable data processing for AI systems.",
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
    color: "purple",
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
    title: "Data Visualization",
    description:
      "Advanced visualization techniques, interactive dashboards, and data storytelling.",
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
    color: "orange",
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

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;

  const category = CATEGORIES.find((cat) => cat.slug === slug);
  if (!category) notFound();

  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <CourseCatalogClient
        brandLabel="ScholarAI"
        sidebarTitle="Course Catalog"
        sidebarSubtitle="Data Handling Series"
        sidebarItems={[
          {
            label: "All Courses",
            href: "/learn/data-handling",
            active: false,
            icon: "school",
          },
          ...CATEGORIES.map((c) => ({
            label: c.title,
            href: `/learn/data-handling/${c.slug}`,
            active: c.slug === slug,
            icon: "database",
          })),
        ]}
        pageTitle="Visual Exploration"
        pageDescription="Discover our curated library of data handling modules. Each path is designed for clarity, depth, and scholarly excellence."
        chapters={category.chapters}
        baseHref={`/learn/data-handling/${slug}`}
      />
    </Suspense>
  );
}
