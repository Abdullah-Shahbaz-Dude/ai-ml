"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "data-preprocessing", 
    label: "Data Preprocessing",
    topics: ["Data Cleaning", "Missing Values", "Outlier Detection", "Data Validation", "Data Profiling", "Feature Scaling", "Data Transformation", "Data Quality", "ETL Pipelines"],
    chapters: [
      {
        title: "Data Cleaning Fundamentals",
        description: "Master techniques for cleaning messy real-world datasets, handling duplicates, and ensuring data quality.",
        slug: "data-cleaning-fundamentals"
      },
      {
        title: "Missing Data Strategies", 
        description: "Advanced imputation techniques, MICE, KNN imputation, and handling missing data patterns.",
        slug: "missing-data-strategies"
      },
      {
        title: "Outlier Detection & Treatment",
        description: "Statistical and ML-based outlier detection, robust scaling, and anomaly handling techniques.",
        slug: "outlier-detection-treatment"
      },
      {
        title: "Data Validation & Profiling",
        description: "Automated data validation, schema validation, and comprehensive data profiling techniques.",
        slug: "data-validation-profiling"
      },
      {
        title: "Feature Scaling & Normalization",
        description: "StandardScaler, MinMaxScaler, RobustScaler, and advanced normalization techniques.",
        slug: "feature-scaling-normalization"
      },
      {
        title: "Data Transformation Pipelines",
        description: "Building robust, reusable data transformation pipelines with sklearn and custom transformers.",
        slug: "data-transformation-pipelines"
      },
      {
        title: "ETL for AI Projects",
        description: "Extract, Transform, Load processes specifically designed for machine learning workflows.",
        slug: "etl-ai-projects"
      }
    ]
  },
  { 
    slug: "feature-engineering", 
    label: "Feature Engineering",
    topics: ["Feature Selection", "Feature Creation", "Dimensionality Reduction", "Encoding Techniques", "Time Series Features", "Text Features", "Image Features", "Graph Features", "AutoML Features"],
    chapters: [
      {
        title: "Feature Selection Techniques",
        description: "Statistical tests, recursive feature elimination, LASSO, and modern feature selection methods.",
        slug: "feature-selection-techniques"
      },
      {
        title: "Advanced Feature Creation",
        description: "Polynomial features, interaction terms, binning, and domain-specific feature engineering.",
        slug: "advanced-feature-creation"
      },
      {
        title: "Dimensionality Reduction",
        description: "PCA, t-SNE, UMAP, autoencoders, and choosing the right dimensionality reduction technique.",
        slug: "dimensionality-reduction"
      },
      {
        title: "Categorical Encoding Mastery",
        description: "One-hot, target encoding, embeddings, and handling high-cardinality categorical features.",
        slug: "categorical-encoding-mastery"
      },
      {
        title: "Time Series Feature Engineering",
        description: "Lag features, rolling statistics, seasonality, trend extraction, and temporal patterns.",
        slug: "time-series-feature-engineering"
      },
      {
        title: "Text Feature Engineering",
        description: "TF-IDF, word embeddings, BERT features, sentiment features, and NLP preprocessing.",
        slug: "text-feature-engineering"
      },
      {
        title: "Image Feature Extraction",
        description: "CNN features, transfer learning features, image statistics, and computer vision preprocessing.",
        slug: "image-feature-extraction"
      },
      {
        title: "Automated Feature Engineering",
        description: "AutoML feature generation, genetic algorithms, and automated feature discovery tools.",
        slug: "automated-feature-engineering"
      }
    ]
  },
  { 
    slug: "big-data-ai", 
    label: "Big Data for AI",
    topics: ["Distributed Computing", "Spark for ML", "Dask Processing", "Cloud Data", "Streaming Data", "Data Lakes", "Vector Databases", "GPU Processing", "Parallel Computing"],
    chapters: [
      {
        title: "Distributed Data Processing",
        description: "Apache Spark, Dask, and Ray for large-scale data processing and machine learning.",
        slug: "distributed-data-processing"
      },
      {
        title: "Spark for Machine Learning",
        description: "MLlib, Spark SQL, and building scalable ML pipelines with Apache Spark.",
        slug: "spark-machine-learning"
      },
      {
        title: "Cloud Data Platforms",
        description: "AWS, GCP, Azure data services, and cloud-native data processing for AI workloads.",
        slug: "cloud-data-platforms"
      },
      {
        title: "Real-time Data Streaming",
        description: "Kafka, Kinesis, and building real-time ML pipelines with streaming data.",
        slug: "realtime-data-streaming"
      },
      {
        title: "Modern Data Lakes",
        description: "Delta Lake, Iceberg, and building data lakes optimized for AI and analytics.",
        slug: "modern-data-lakes"
      },
      {
        title: "Vector Databases for AI",
        description: "Pinecone, Weaviate, Chroma, and vector storage for embeddings and similarity search.",
        slug: "vector-databases-ai"
      },
      {
        title: "GPU-Accelerated Processing",
        description: "RAPIDS, CuDF, and leveraging GPUs for data processing and feature engineering.",
        slug: "gpu-accelerated-processing"
      }
    ]
  },
  { 
    slug: "data-visualization", 
    label: "Data Visualization",
    topics: ["Exploratory Analysis", "Statistical Plots", "Interactive Dashboards", "ML Visualizations", "Model Interpretability", "Data Storytelling", "Real-time Viz", "3D Visualization", "Web Dashboards"],
    chapters: [
      {
        title: "Exploratory Data Analysis",
        description: "Comprehensive EDA techniques, statistical summaries, and data exploration best practices.",
        slug: "exploratory-data-analysis"
      },
      {
        title: "Advanced Statistical Plots",
        description: "Seaborn, Plotly, and creating publication-quality statistical visualizations.",
        slug: "advanced-statistical-plots"
      },
      {
        title: "Interactive Dashboards",
        description: "Streamlit, Dash, and building interactive data applications for stakeholders.",
        slug: "interactive-dashboards"
      },
      {
        title: "ML Model Visualizations",
        description: "Decision boundaries, learning curves, confusion matrices, and model performance visualization.",
        slug: "ml-model-visualizations"
      },
      {
        title: "Model Interpretability Plots",
        description: "SHAP plots, LIME visualizations, feature importance, and explainable AI techniques.",
        slug: "model-interpretability-plots"
      },
      {
        title: "Data Storytelling",
        description: "Creating compelling narratives with data, presentation techniques, and visual communication.",
        slug: "data-storytelling"
      },
      {
        title: "Real-time Visualization",
        description: "Live dashboards, streaming data visualization, and real-time monitoring systems.",
        slug: "realtime-visualization"
      }
    ]
  }
] as const;

export default function DataHandlingClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "data-preprocessing"; // Default to data-preprocessing
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleCategory = (slug: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(slug)) {
        newSet.delete(slug);
      } else {
        newSet.add(slug);
      }
      return newSet;
    });
  };

  const currentCategory = CATEGORIES.find(cat => cat.slug === categoryParam);

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / Data Handling for AI
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Data Handling for AI
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Master practical data preprocessing, cleaning, and manipulation techniques essential for AI projects.
          From raw data to ML-ready datasets — learn the complete data pipeline for 2026 AI systems.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/data-handling?category=${slug}`;
            const isActive = slug === categoryParam;
            return (
              <Link
                key={slug}
                href={href}
                scroll={false}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="relative flex gap-6">
        <aside
          className="sticky top-20 w-64 shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-4 self-start max-h-[calc(100vh-6rem)] flex flex-col"
          aria-label="Categories list"
        >
          <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Data Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/data-handling?category=${category.slug}`}
                  scroll={false}
                  className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    category.slug === categoryParam
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {category.label}
                </Link>
                {/* Only show topics for the currently selected category */}
                {category.slug === categoryParam && (
                  <div className="ml-3 space-y-0.5">
                    {(expandedCategories.has(category.slug) ? category.topics : category.topics.slice(0, 3)).map((topic, index) => {
                      return (
                        <Link
                          key={index}
                          href={`/learn/data-handling?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
                          scroll={false}
                          className="block text-xs text-slate-500 hover:text-emerald-600 hover:font-medium transition-all duration-200"
                        >
                          • {topic}
                        </Link>
                      );
                    })}
                    {category.topics.length > 3 && (
                      <button
                        onClick={() => toggleCategory(category.slug)}
                        className="text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                      >
                        {expandedCategories.has(category.slug) 
                          ? '- Show less' 
                          : `+${category.topics.length - 3} more`
                        }
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="space-y-3">
            {currentCategory?.chapters.map((chapter) => (
              <Link
                key={chapter.slug}
                href={`/learn/data-handling/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
                className="block rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100 transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-slate-900 mb-1">
                      {chapter.title}
                    </h3>
                    <p className="text-sm text-slate-600 mb-2">
                      {chapter.description}
                    </p>
                  </div>
                  <svg className="h-5 w-5 text-slate-400 hover:text-emerald-500 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            )) || (
              <div className="text-center py-8">
                <p className="text-slate-500">No chapters available for this category.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
