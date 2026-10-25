"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import logo from "./logo.png";

interface PrimaryNavLink {
  href: string;
  label: string;
  isLab?: boolean;
}

const PRIMARY_NAV_LINKS: PrimaryNavLink[] = [
  { href: "/ai-ml", label: "AI & ML" },
  { href: "/academy", label: "STEM Academy" },
];

const MORE_DROPDOWN_SECTIONS = [
  {
    category: "Interactive Workstations",
    items: [
      {
        title: "33+ GPU Labs",
        desc: "Interactive WebGL 3D loss surfaces & tensor simulators",
        href: "/ai-lab",
        icon: "science",
        badge: "33+ Labs",
        isLab: true,
      },
      {
        title: "Practice Arena",
        desc: "LeetCode & NeetCode style algorithmic coding playground",
        href: "/practice",
        icon: "code",
        badge: "IDE",
      },
    ],
  },
  {
    category: "Architecture & Research",
    items: [
      {
        title: "Learning Roadmap",
        desc: "Interactive visual pathway from bedrock to frontier AI",
        href: "/roadmap",
        icon: "account_tree",
        badge: "Graph",
      },
      {
        title: "Seminal Papers Vault",
        desc: "Landmark publications & canon CS textbooks",
        href: "/papers",
        icon: "menu_book",
        badge: "Vault",
      },
      {
        title: "Research Blog",
        desc: "Mathematical deep dives and hardware systems",
        href: "/blog",
        icon: "edit_note",
        badge: "Essays",
      },
    ],
  },
  {
    category: "Academic & Board Prep",
    items: [
      {
        title: "Board Exam Prep & MCQs",
        desc: "SLO questions, pairing schemes & guess papers",
        href: "/academy/exam-prep",
        icon: "fact_check",
        badge: "Quizzes",
      },
    ],
  },
  {
    category: "Platform & Origin",
    items: [
      {
        title: "About Theory of Intelligence",
        desc: "First-principles manifesto, pedagogy & mission",
        href: "/about",
        icon: "info",
        badge: "Manifesto",
      },
    ],
  },
];

const AIML_DROPDOWN_TRACKS = [
  {
    title: "Python Programming",
    desc: "Syntax, OOP, Pyodide runtime",
    href: "/ai-ml/python",
    icon: "terminal",
    units: "32 Units",
  },
  {
    title: "Mathematics for AI",
    desc: "Linear algebra, SVD & calculus",
    href: "/ai-ml/math-for-ai",
    icon: "calculate",
    units: "28 Units",
  },
  {
    title: "Machine Learning",
    desc: "Classical models & regularization",
    href: "/ai-ml/machine-learning",
    icon: "psychology",
    units: "36 Units",
  },
  {
    title: "Deep Learning",
    desc: "Neural nets, CNNs & transformers",
    href: "/ai-ml/deep-learning",
    icon: "hub",
    units: "42 Units",
  },
  {
    title: "Generative AI & LLMs",
    desc: "RAG, embeddings & agentic tools",
    href: "/ai-ml/generative-ai-llms",
    icon: "auto_awesome",
    units: "25 Units",
  },
  {
    title: "AI Engineering & MLOps",
    desc: "Inference, quantization & scale",
    href: "/ai-ml/ai-engineering",
    icon: "manufacturing",
    units: "20 Units",
  },
];

type StemGradeId = "9th" | "10th" | "11th" | "12th";

interface StemGradeShortcut {
  id: StemGradeId;
  label: string;
  shortLabel: string;
}

const STEM_GRADE_SHORTCUTS: StemGradeShortcut[] = [
  { id: "9th", label: "Grade 9", shortLabel: "9th" },
  { id: "10th", label: "Grade 10", shortLabel: "10th" },
  { id: "11th", label: "Grade 11 (FSc-I)", shortLabel: "11th" },
  { id: "12th", label: "Grade 12 (FSc-II)", shortLabel: "12th" },
];

const STEM_DROPDOWN_SUBJECTS = [
  {
    slug: "math",
    title: "Mathematics",
    desc: "Calculus, Algebra, Complex Numbers & Trig",
    icon: "calculate",
  },
  {
    slug: "physics",
    title: "Physics",
    desc: "Mechanics, Heat, Waves & Electromagnetism",
    icon: "bolt",
  },
  {
    slug: "computer",
    title: "Computer Science",
    desc: "Architecture, Programming, Networks & OS",
    icon: "terminal",
  },
  {
    slug: "chemistry",
    title: "Chemistry",
    desc: "Atomic Structure, Bonding & Equilibrium",
    icon: "science",
  },
  {
    slug: "biology",
    title: "Biology",
    desc: "Cell Biology, Genetics, Enzymes & Anatomy",
    icon: "biotech",
  },
  {
    slug: "exam-prep",
    title: "Board Exam Prep",
    desc: "SLO MCQs, Pairing Schemes & Past Papers",
    icon: "fact_check",
    isExamPrep: true,
  },
];

function getStemSubjectHref(
  grade: StemGradeId,
  slug: string,
  isExamPrep?: boolean,
) {
  if (isExamPrep) {
    return `/academy/exam-prep?grade=${grade}`;
  }
  return `/academy/${grade}/${slug}`;
}

// Comprehensive search data - all content across the website
const SEARCH_DATA = [
  {
    title: "Pakistani Board Exam Prep & SLO MCQs",
    description:
      "FBISE & Punjab Boards pairing schemes, chapter-wise MCQs, guess papers and formula vault",
    category: "Exam Prep",
    url: "/academy/exam-prep",
    keywords: [
      "exam",
      "prep",
      "board",
      "fbise",
      "punjab",
      "mcq",
      "pairing",
      "guess",
      "formula",
      "matric",
      "fsc",
    ],
  },
  {
    title: "AI & STEM Interactive Laboratory (33+ Workstations)",
    description:
      "Hands-on interactive workstations for Attention, Quantization, LoRA, RAG, and Physics/Math",
    category: "AI Lab",
    url: "/ai-lab",
    keywords: [
      "lab",
      "attention",
      "quantization",
      "lora",
      "rag",
      "transformer",
      "neural",
      "workstation",
      "interactive",
    ],
  },
  // Python Fundamentals
  {
    title: "Python Syntax & Variables",
    description: "Basic syntax, variables, comments, and Python fundamentals",
    category: "Python Basics",
    url: "/ai-ml/python/python-syntax",
    keywords: [
      "python",
      "syntax",
      "variables",
      "basics",
      "fundamentals",
      "comments",
    ],
  },
  {
    title: "Data Types & Type Casting",
    description: "Numbers, strings, booleans, and type conversion in Python",
    category: "Python Basics",
    url: "/ai-ml/python/data-types",
    keywords: [
      "data",
      "types",
      "casting",
      "numbers",
      "strings",
      "booleans",
      "conversion",
    ],
  },
  {
    title: "Conditionals",
    description: "If, elif, else statements and conditional logic",
    category: "Python Basics",
    url: "/ai-ml/python/conditionals",
    keywords: ["conditionals", "if", "elif", "else", "logic", "statements"],
  },
  {
    title: "Loops",
    description: "For loops, while loops, and loop control statements",
    category: "Python Basics",
    url: "/ai-ml/python/loops",
    keywords: ["loops", "for", "while", "iteration", "control"],
  },
  {
    title: "Functions",
    description: "Function definition, parameters, return values, and scope",
    category: "Python Basics",
    url: "/ai-ml/python/functions",
    keywords: ["functions", "parameters", "return", "scope", "definition"],
  },
  {
    title: "Exception Handling",
    description: "Try, except, finally blocks and error handling",
    category: "Python Basics",
    url: "/ai-ml/python/exception-handling",
    keywords: ["exception", "handling", "try", "except", "finally", "error"],
  },
  {
    title: "Lists & Tuples",
    description: "Working with ordered collections and their methods",
    category: "Python Data Structures",
    url: "/ai-ml/python/lists-tuples",
    keywords: ["lists", "tuples", "collections", "ordered", "methods"],
  },
  {
    title: "Dictionaries & Sets",
    description: "Key-value pairs and unique collections in Python",
    category: "Python Data Structures",
    url: "/ai-ml/python/dictionaries-sets",
    keywords: ["dictionaries", "sets", "key", "value", "unique", "collections"],
  },
  {
    title: "Strings & String Methods",
    description: "String manipulation, formatting, and regular expressions",
    category: "Python Data Structures",
    url: "/ai-ml/python/strings",
    keywords: ["strings", "manipulation", "formatting", "regex", "expressions"],
  },
  {
    title: "Classes & Objects",
    description: "Object-oriented programming, inheritance, and polymorphism",
    category: "Advanced Python",
    url: "/ai-ml/python/oop-classes",
    keywords: ["classes", "objects", "oop", "inheritance", "polymorphism"],
  },
  {
    title: "Modules & Packages",
    description: "Creating and importing modules, package management with pip",
    category: "Advanced Python",
    url: "/ai-ml/python/modules-packages",
    keywords: ["modules", "packages", "import", "pip", "management"],
  },
  {
    title: "File I/O",
    description:
      "Reading and writing files, working with different file formats",
    category: "Advanced Python",
    url: "/ai-ml/python/file-io",
    keywords: ["file", "io", "reading", "writing", "formats"],
  },
  {
    title: "Decorators",
    description: "Function decorators, class decorators, and advanced patterns",
    category: "Advanced Python",
    url: "/ai-ml/python/decorators",
    keywords: ["decorators", "function", "class", "patterns", "advanced"],
  },
  {
    title: "Generators & Iterators",
    description: "Creating custom iterators and memory-efficient generators",
    category: "Advanced Python",
    url: "/ai-ml/python/generators-iterators",
    keywords: ["generators", "iterators", "custom", "memory", "efficient"],
  },
  {
    title: "Context Managers",
    description:
      "With statements, custom context managers, and resource management",
    category: "Advanced Python",
    url: "/ai-ml/python/context-managers",
    keywords: ["context", "managers", "with", "resource", "management"],
  },
  {
    title: "Lambda & Higher-Order Functions",
    description:
      "Anonymous functions, map, filter, reduce, and functional programming",
    category: "Advanced Python",
    url: "/ai-ml/python/lambda-functions",
    keywords: ["lambda", "anonymous", "map", "filter", "reduce", "functional"],
  },
  {
    title: "Django Framework",
    description: "Web development with Django, models, views, and templates",
    category: "Python Frameworks",
    url: "/ai-ml/python/django-basics",
    keywords: ["django", "web", "development", "models", "views", "templates"],
  },
  {
    title: "Flask Framework",
    description: "Lightweight web framework for building APIs and web apps",
    category: "Python Frameworks",
    url: "/ai-ml/python/flask-basics",
    keywords: ["flask", "lightweight", "web", "framework", "apis", "apps"],
  },
  {
    title: "FastAPI",
    description: "Modern, fast web framework for building APIs with Python",
    category: "Python Frameworks",
    url: "/ai-ml/python/fastapi",
    keywords: ["fastapi", "modern", "fast", "web", "framework", "apis"],
  },
  {
    title: "SQLite & SQL Basics",
    description: "Database operations, SQL queries, and SQLite integration",
    category: "Python Databases",
    url: "/ai-ml/python/sqlite-basics",
    keywords: ["sqlite", "sql", "database", "queries", "integration"],
  },
  {
    title: "PostgreSQL & MySQL",
    description: "Working with relational databases and ORMs",
    category: "Python Databases",
    url: "/ai-ml/python/postgresql-mysql",
    keywords: ["postgresql", "mysql", "relational", "databases", "orm"],
  },
  {
    title: "MongoDB & NoSQL",
    description: "Document databases and NoSQL operations with Python",
    category: "Python Databases",
    url: "/ai-ml/python/mongodb",
    keywords: ["mongodb", "nosql", "document", "databases", "operations"],
  },
  {
    title: "Unit Testing",
    description:
      "Writing tests with unittest, assertions, and test organization",
    category: "Python Testing",
    url: "/ai-ml/python/unittest",
    keywords: ["unit", "testing", "unittest", "assertions", "organization"],
  },
  {
    title: "Pytest Framework",
    description: "Advanced testing with pytest, fixtures, and test automation",
    category: "Python Testing",
    url: "/ai-ml/python/pytest",
    keywords: ["pytest", "testing", "fixtures", "automation", "advanced"],
  },
  {
    title: "Mocking & Test Doubles",
    description: "Mock objects, patching, and testing external dependencies",
    category: "Python Testing",
    url: "/ai-ml/python/mocking-testing",
    keywords: [
      "mocking",
      "test",
      "doubles",
      "mock",
      "patching",
      "dependencies",
    ],
  },
  {
    title: "NumPy Arrays",
    description:
      "Numerical computing, array operations, and mathematical functions",
    category: "AI & ML",
    url: "/ai-ml/python/numpy-arrays",
    keywords: [
      "numpy",
      "arrays",
      "numerical",
      "computing",
      "mathematical",
      "functions",
    ],
  },
  {
    title: "Pandas DataFrames",
    description: "Data manipulation, analysis, and cleaning with pandas",
    category: "AI & ML",
    url: "/ai-ml/python/pandas-dataframes",
    keywords: [
      "pandas",
      "dataframes",
      "data",
      "manipulation",
      "analysis",
      "cleaning",
    ],
  },
  {
    title: "Data Visualization",
    description: "Creating plots and charts with matplotlib and seaborn",
    category: "AI & ML",
    url: "/ai-ml/python/matplotlib-seaborn",
    keywords: ["visualization", "plots", "charts", "matplotlib", "seaborn"],
  },
  {
    title: "Scikit-learn",
    description: "Machine learning algorithms and model building",
    category: "AI & ML",
    url: "/ai-ml/python/scikit-learn",
    keywords: [
      "scikit",
      "learn",
      "machine",
      "learning",
      "algorithms",
      "models",
    ],
  },
  {
    title: "TensorFlow & Keras",
    description: "Deep learning frameworks for neural networks",
    category: "AI & ML",
    url: "/ai-ml/python/tensorflow-keras",
    keywords: ["tensorflow", "keras", "deep", "learning", "neural", "networks"],
  },
  {
    title: "Jupyter Notebooks",
    description: "Interactive development environment for data science",
    category: "AI & ML",
    url: "/ai-ml/python/jupyter-notebooks",
    keywords: [
      "jupyter",
      "notebooks",
      "interactive",
      "development",
      "data",
      "science",
    ],
  },

  {
    title: "Backend Engineering",
    description:
      "APIs, scale, reliability, security, and production systems — Basic through Advanced",
    category: "Backend Engineering",
    url: "/ai-ml/backend-engineering",
    keywords: [
      "backend",
      "api",
      "kubernetes",
      "rate limiting",
      "load balancing",
      "devops",
      "production",
    ],
  },

  // AI Specializations
  {
    title: "Computer Vision Basics",
    description:
      "Introduction to image processing, pixel manipulation, and basic computer vision concepts",
    category: "Computer Vision",
    url: "/ai-ml/ai-specializations/computer-vision-basics",
    keywords: [
      "computer",
      "vision",
      "image",
      "processing",
      "pixel",
      "manipulation",
    ],
  },
  {
    title: "CNN Architectures",
    description:
      "Convolutional Neural Networks: LeNet, AlexNet, VGG, ResNet, and modern architectures",
    category: "Computer Vision",
    url: "/ai-ml/ai-specializations/cnn-architectures",
    keywords: [
      "cnn",
      "convolutional",
      "neural",
      "networks",
      "lenet",
      "alexnet",
      "vgg",
      "resnet",
    ],
  },
  {
    title: "Object Detection",
    description:
      "YOLO, R-CNN, and modern object detection algorithms for real-world applications",
    category: "Computer Vision",
    url: "/ai-ml/ai-specializations/object-detection",
    keywords: [
      "object",
      "detection",
      "yolo",
      "rcnn",
      "algorithms",
      "applications",
    ],
  },
  {
    title: "NLP Fundamentals",
    description:
      "Text preprocessing, tokenization, and basic natural language processing concepts",
    category: "Natural Language Processing",
    url: "/ai-ml/ai-specializations/nlp-fundamentals",
    keywords: [
      "nlp",
      "text",
      "preprocessing",
      "tokenization",
      "natural",
      "language",
    ],
  },
  {
    title: "Transformers & Attention",
    description:
      "Understanding attention mechanisms, transformer architecture, and BERT/GPT models",
    category: "Natural Language Processing",
    url: "/ai-ml/ai-specializations/transformers-attention",
    keywords: [
      "transformers",
      "attention",
      "mechanisms",
      "bert",
      "gpt",
      "models",
    ],
  },
  {
    title: "Sentiment Analysis",
    description:
      "Building sentiment classifiers and understanding text emotion detection",
    category: "Natural Language Processing",
    url: "/ai-ml/ai-specializations/sentiment-analysis",
    keywords: [
      "sentiment",
      "analysis",
      "classifiers",
      "emotion",
      "detection",
      "text",
    ],
  },

  // Math for AI
  {
    title: "Dot Product",
    description:
      "Geometric intuition for the dot product and its role in similarity and projections",
    category: "Math for AI",
    url: "/ai-ml/math-for-ai/dot-product",
    keywords: [
      "dot",
      "product",
      "geometric",
      "intuition",
      "similarity",
      "projections",
    ],
  },
  {
    title: "Gradients",
    description: "Direction of steepest ascent and why gradient descent works",
    category: "Math for AI",
    url: "/ai-ml/math-for-ai/gradients",
    keywords: [
      "gradients",
      "steepest",
      "ascent",
      "gradient",
      "descent",
      "optimization",
    ],
  },
  {
    title: "Probability Basics",
    description:
      "Sample spaces, random variables, and distributions used in ML",
    category: "Math for AI",
    url: "/ai-ml/math-for-ai/probability-basics",
    keywords: [
      "probability",
      "sample",
      "spaces",
      "random",
      "variables",
      "distributions",
    ],
  },
  {
    title: "Vectors",
    description:
      "Geometric intuition for vectors as points and arrows in space",
    category: "Math for AI",
    url: "/ai-ml/math-for-ai/vectors",
    keywords: [
      "vectors",
      "geometric",
      "intuition",
      "points",
      "arrows",
      "space",
    ],
  },

  // AI Engineering & Production
  {
    title: "YAML: The Language of Configuration",
    description:
      "YAML essentials, syntax patterns, and where it shows up in real-world engineering (CI/CD, Docker Compose, Kubernetes).",
    category: "AI Engineering & Production",
    url: "/ai-ml/ai-engineering/yaml",
    keywords: [
      "yaml",
      "yml",
      "configuration",
      "config",
      "devops",
      "ci",
      "cd",
      "ci/cd",
      "github actions",
      "gitlab",
      "docker compose",
      "kubernetes",
      "k8s",
      "openapi",
      "swagger",
      "ansible",
      "cloudformation",
    ],
  },

  // Practice Questions
  {
    title: "Implement Dot Product",
    description: "Write a function to calculate the dot product of two vectors",
    category: "Practice",
    url: "/ai-ml/practice/dot-product",
    keywords: [
      "implement",
      "dot",
      "product",
      "vectors",
      "calculate",
      "function",
    ],
  },
  {
    title: "Matrix Multiplication",
    description: "Implement matrix multiplication algorithm",
    category: "Practice",
    url: "/practice/matrix-multiplication",
    keywords: ["matrix", "multiplication", "algorithm", "implement"],
  },
  {
    title: "Linear Regression",
    description: "Build a simple linear regression model from scratch",
    category: "Practice",
    url: "/practice/linear-regression",
    keywords: ["linear", "regression", "model", "scratch", "build"],
  },
  {
    title: "Binary Search",
    description: "Implement binary search algorithm",
    category: "Practice",
    url: "/practice/binary-search",
    keywords: ["binary", "search", "algorithm", "implement"],
  },
  {
    title: "Sorting Algorithms",
    description: "Implement various sorting algorithms",
    category: "Practice",
    url: "/practice/sorting",
    keywords: ["sorting", "algorithms", "implement", "various"],
  },

  // Blog Posts (example)
  {
    title: "Getting Started with AI",
    description: "A beginner's guide to artificial intelligence",
    category: "Blog",
    url: "/blog/getting-started-ai",
    keywords: [
      "getting",
      "started",
      "ai",
      "artificial",
      "intelligence",
      "beginner",
      "guide",
    ],
  },
  {
    title: "Python vs JavaScript",
    description: "Comparing two popular programming languages",
    category: "Blog",
    url: "/blog/python-vs-javascript",
    keywords: ["python", "javascript", "comparing", "programming", "languages"],
  },
  {
    title: "Machine Learning Trends",
    description: "Latest trends in machine learning and AI",
    category: "Blog",
    url: "/blog/ml-trends",
    keywords: ["machine", "learning", "trends", "latest", "ai"],
  },

  // Papers & Library
  {
    title: "Attention Is All You Need (Transformer Paper)",
    description: "The seminal 2017 paper by Vaswani et al. introducing multi-head self-attention",
    category: "Papers & Library",
    url: "/papers",
    keywords: ["attention", "transformer", "vaswani", "paper", "arxiv", "self-attention", "library"],
  },
  {
    title: "Deep Learning (The MIT Press Textbook)",
    description: "Ian Goodfellow, Yoshua Bengio, and Aaron Courville deep learning foundational book",
    category: "Papers & Library",
    url: "/papers",
    keywords: ["deep", "learning", "goodfellow", "bengio", "book", "textbook", "mit", "library"],
  },
  {
    title: "LoRA: Low-Rank Adaptation of Large Language Models",
    description: "Parameter-efficient fine-tuning breakthrough paper by Edward Hu et al.",
    category: "Papers & Library",
    url: "/papers",
    keywords: ["lora", "peft", "finetuning", "paper", "hu", "arxiv", "library"],
  },
];

export default function Header() {
  const pathname = usePathname();
  const pathParts = (pathname ?? "").split("/").filter(Boolean);
  const hideHeader =
    (pathParts[0] === "academy" && pathParts.length >= 4) ||
    pathParts[0] === "learn" ||
    (pathParts[0] === "ai-ml" && pathParts.length >= 4);

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);

  const [aimlDropdownOpen, setAimlDropdownOpen] = useState(false);
  const [mobileAimlExpanded, setMobileAimlExpanded] = useState(false);
  const aimlTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [stemDropdownOpen, setStemDropdownOpen] = useState(false);
  const [mobileStemExpanded, setMobileStemExpanded] = useState(false);
  const [selectedStemGrade, setSelectedStemGrade] = useState<StemGradeId>("11th");
  const stemTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [mobileMoreExpanded, setMobileMoreExpanded] = useState(false);
  const moreTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("aiml_auth_user");
      if (saved) setUser(JSON.parse(saved));
    } catch {}

    const handleAuthChange = () => {
      try {
        const saved = localStorage.getItem("aiml_auth_user");
        if (saved) setUser(JSON.parse(saved));
        else setUser(null);
      } catch {}
    };

    window.addEventListener("aiml_auth_changed", handleAuthChange);
    return () => window.removeEventListener("aiml_auth_changed", handleAuthChange);
  }, []);

  const handleSignOut = () => {
    try {
      localStorage.removeItem("aiml_auth_user");
      window.dispatchEvent(new CustomEvent("aiml_auth_changed"));
    } catch {}
    setUser(null);
  };

  useEffect(() => {
    const match = pathname.match(/\/academy\/(9th|10th|11th|12th)/);
    if (match && match[1]) {
      setSelectedStemGrade(match[1] as StemGradeId);
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (aimlTimeoutRef.current) clearTimeout(aimlTimeoutRef.current);
      if (stemTimeoutRef.current) clearTimeout(stemTimeoutRef.current);
      if (moreTimeoutRef.current) clearTimeout(moreTimeoutRef.current);
    };
  }, []);

  // Advanced search filtering - searches across all fields with case-insensitive matching
  const searchResults = searchQuery.trim()
    ? SEARCH_DATA.filter((item) => {
        const query = searchQuery.toLowerCase().trim();

        // Search in title (highest priority)
        if (item.title.toLowerCase().includes(query)) return true;

        // Search in description
        if (item.description.toLowerCase().includes(query)) return true;

        // Search in category
        if (item.category.toLowerCase().includes(query)) return true;

        // Search in keywords array
        if (
          item.keywords.some((keyword) => keyword.toLowerCase().includes(query))
        )
          return true;

        // Search for partial matches in any word
        const searchWords = query.split(" ").filter((word) => word.length > 0);
        return searchWords.some((searchWord) => {
          return (
            item.title.toLowerCase().includes(searchWord) ||
            item.description.toLowerCase().includes(searchWord) ||
            item.category.toLowerCase().includes(searchWord) ||
            item.keywords.some((keyword) =>
              keyword.toLowerCase().includes(searchWord),
            )
          );
        });
      })
        .sort((a, b) => {
          // Sort by relevance: exact title matches first, then partial matches
          const query = searchQuery.toLowerCase().trim();
          const aTitle = a.title.toLowerCase();
          const bTitle = b.title.toLowerCase();

          if (aTitle.includes(query) && !bTitle.includes(query)) return -1;
          if (!aTitle.includes(query) && bTitle.includes(query)) return 1;
          if (aTitle.startsWith(query) && !bTitle.startsWith(query)) return -1;
          if (!aTitle.startsWith(query) && bTitle.startsWith(query)) return 1;

          return 0;
        })
        .slice(0, 8) // Show more results
    : [];

  // Close search on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (hideHeader) return null;

  return (
    <header className="sticky top-0 z-50 h-16 w-full border-b border-slate-200/70 bg-[#f7f9fb]/90 backdrop-blur-md transition-colors px-6">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 sm:gap-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 group -ml-1.5 transition-all"
          aria-label="Theory of Intelligence"
        >
          <Image
            src={logo}
            alt=""
            width={48}
            height={48}
            className="h-11 w-11 sm:h-12 sm:w-12 object-contain group-hover:scale-105 transition-transform"
            priority
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-1 text-sm sm:text-base font-black tracking-tight text-[#0F172A] leading-tight">
              <span>Theory of</span>
              <span className="text-[#00D2B4]">Intelligence</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 font-mono text-[9px] text-slate-500 uppercase tracking-widest leading-none pt-0.5">
              <span>First Principles</span>
              <span className="text-slate-300">•</span>
              <span>STEM</span>
            </div>
          </div>
        </Link>

        {/* Global Search */}
        <div
          className="relative hidden flex-1 max-w-xs md:max-w-sm lg:block"
          ref={searchRef}
        >
          <div className="relative">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex w-full items-center gap-2.5 rounded-full bg-white/90 border border-slate-200/80 px-3.5 py-1.5 text-xs text-slate-500 transition-all hover:border-[#00D2B4]/60 hover:bg-white shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#00D2B4]/20 cursor-pointer"
            >
              <svg
                className="h-3.5 w-3.5 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <span className="flex-1 text-left font-sans text-xs">
                Search 350+ lessons...
              </span>
              <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 border border-slate-200">
                <span>⌘</span>K
              </kbd>
            </button>

            {/* Search Input (when active) */}
            {searchOpen && (
              <div className="absolute top-0 left-0 right-0 z-50">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 350+ lessons, labs, MCQs..."
                  className="w-full rounded-full border-2 border-[#00D2B4] bg-white px-4 py-2 text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none shadow-lg"
                  autoFocus
                />
              </div>
            )}
          </div>

          {/* Search Results Dropdown */}
          {searchOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg z-50">
              {searchQuery.trim() === "" ? (
                <div className="p-4 text-center text-sm text-slate-500">
                  <div className="mb-2">
                    🔍 Start typing to search across all content...
                  </div>
                  <div className="text-xs text-slate-400">
                    Search works across titles, descriptions, categories, and
                    keywords
                  </div>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-4 text-center text-sm text-slate-500">
                  <div className="mb-2">
                    No results found for "{searchQuery}"
                  </div>
                  <div className="text-xs text-slate-400">
                    Try different keywords or check spelling
                  </div>
                </div>
              ) : (
                <div className="py-2">
                  <div className="px-4 py-2 text-xs text-slate-400 border-b border-slate-100">
                    {searchResults.length} result
                    {searchResults.length !== 1 ? "s" : ""} found
                  </div>
                  {searchResults.map((result, index) => (
                    <Link
                      key={index}
                      href={result.url}
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="block px-4 py-3 hover:bg-slate-50 border-b border-slate-50 last:border-b-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-900 mb-1">
                            {result.title}
                          </div>
                          <div className="text-xs text-slate-600 mb-1 line-clamp-2">
                            {result.description}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[#CCFBF1] text-[#0F766E] font-bold">
                              {result.category}
                            </span>
                            <span className="text-xs text-slate-400">
                              {result.url.includes("/ai-ml/")
                                ? "📚 Learn"
                                : result.url.includes("/practice/")
                                  ? "💻 Practice"
                                  : result.url.includes("/blog/")
                                    ? "📝 Blog"
                                    : result.url.includes("/papers")
                                      ? "📄 Papers"
                                      : "📄"}
                            </span>
                          </div>
                        </div>
                        <svg
                          className="h-4 w-4 text-slate-400 shrink-0 mt-1"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </Link>
                  ))}
                  {searchResults.length >= 8 && (
                    <div className="px-4 py-2 text-xs text-slate-400 text-center border-t border-slate-100">
                      Showing top 8 results. Try more specific keywords for
                      better results.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desktop nav: visible from lg up */}
        <nav
          className="hidden items-center gap-5 text-xs font-semibold text-slate-600 lg:flex"
          aria-label="Main navigation"
        >
          {PRIMARY_NAV_LINKS.map(({ href, label, isLab }) => {
            if (href === "/ai-ml") {
              const active =
                pathname === "/ai-ml" ||
                pathname.startsWith("/ai-ml/") ||
                pathname === "/python";

              return (
                <div
                  key={href}
                  className="relative"
                  onMouseEnter={() => {
                    if (aimlTimeoutRef.current) clearTimeout(aimlTimeoutRef.current);
                    setAimlDropdownOpen(true);
                  }}
                  onMouseLeave={() => {
                    aimlTimeoutRef.current = setTimeout(() => {
                      setAimlDropdownOpen(false);
                    }, 200);
                  }}
                >
                  <Link
                    href="/ai-ml"
                    onClick={() => setAimlDropdownOpen(false)}
                    className={`whitespace-nowrap transition-colors flex items-center gap-1 py-2 ${
                      active
                        ? "text-[#0F172A] font-bold"
                        : "text-slate-700 hover:text-[#00D2B4]"
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`material-symbols-outlined text-[15px] transition-transform duration-200 ${
                        aimlDropdownOpen ? "rotate-180 text-[#00D2B4]" : "text-slate-400"
                      }`}
                    >
                      expand_more
                    </span>
                  </Link>

                  {/* Flyout Mega Menu */}
                  {aimlDropdownOpen && (
                    <div
                      className="absolute top-full left-0 mt-1 w-[460px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                      onMouseEnter={() => {
                        if (aimlTimeoutRef.current) clearTimeout(aimlTimeoutRef.current);
                      }}
                      onMouseLeave={() => {
                        aimlTimeoutRef.current = setTimeout(() => {
                          setAimlDropdownOpen(false);
                        }, 200);
                      }}
                    >
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          AI & Machine Learning Tracks
                        </span>
                        <Link
                          href="/ai-ml"
                          onClick={() => setAimlDropdownOpen(false)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F172A] hover:text-[#00D2B4] transition-colors"
                        >
                          <span>View All 10 Tracks</span>
                          <span>→</span>
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {AIML_DROPDOWN_TRACKS.map((t) => (
                          <Link
                            key={t.href}
                            href={t.href}
                            onClick={() => setAimlDropdownOpen(false)}
                            className="group flex items-start gap-2.5 rounded-xl p-2.5 hover:bg-slate-50 transition-colors"
                          >
                            <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A] group-hover:bg-[#0F172A] group-hover:text-white transition-all">
                              <span className="material-symbols-outlined text-[17px]">{t.icon}</span>
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 group-hover:text-[#00D2B4] transition-colors truncate">
                                {t.title}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">
                                {t.desc}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] bg-slate-50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                        <span className="text-slate-600 font-medium">Looking for interactive simulators?</span>
                        <Link
                          href="/ai-lab"
                          onClick={() => setAimlDropdownOpen(false)}
                          className="font-bold text-[#0F172A] hover:text-[#00D2B4] inline-flex items-center gap-1"
                        >
                          <span>Launch 33+ AI Labs</span>
                          <span className="text-[#00D2B4]">→</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            if (href === "/academy") {
              const active =
                pathname === "/academy" ||
                pathname.startsWith("/academy/");

              return (
                <div
                  key={href}
                  className="relative"
                  onMouseEnter={() => {
                    if (stemTimeoutRef.current) clearTimeout(stemTimeoutRef.current);
                    setStemDropdownOpen(true);
                  }}
                  onMouseLeave={() => {
                    stemTimeoutRef.current = setTimeout(() => {
                      setStemDropdownOpen(false);
                    }, 200);
                  }}
                >
                  <Link
                    href="/academy"
                    onClick={() => setStemDropdownOpen(false)}
                    className={`whitespace-nowrap transition-colors flex items-center gap-1 py-2 ${
                      active
                        ? "text-[#0F172A] font-bold"
                        : "text-slate-700 hover:text-[#00D2B4]"
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`material-symbols-outlined text-[15px] transition-transform duration-200 ${
                        stemDropdownOpen ? "rotate-180 text-[#00D2B4]" : "text-slate-400"
                      }`}
                    >
                      expand_more
                    </span>
                  </Link>

                  {/* Flyout Mega Menu */}
                  {stemDropdownOpen && (
                    <div
                      className="absolute top-full left-0 mt-1 w-[480px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                      onMouseEnter={() => {
                        if (stemTimeoutRef.current) clearTimeout(stemTimeoutRef.current);
                      }}
                      onMouseLeave={() => {
                        stemTimeoutRef.current = setTimeout(() => {
                          setStemDropdownOpen(false);
                        }, 200);
                      }}
                    >
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Subjects for
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#00A890] bg-teal-50 px-1.5 py-0.5 rounded">
                            {STEM_GRADE_SHORTCUTS.find((g) => g.id === selectedStemGrade)?.label || "Grade 11"}
                          </span>
                        </div>
                        <Link
                          href={`/academy/${selectedStemGrade}`}
                          onClick={() => setStemDropdownOpen(false)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F172A] hover:text-[#00D2B4] transition-colors"
                        >
                          <span>Explore {selectedStemGrade} Hub</span>
                          <span>→</span>
                        </Link>
                      </div>

                      {/* Interactive Grade Selector Tabs */}
                      <div className="flex items-center gap-1.5 mb-3 p-1 bg-slate-100/80 rounded-xl border border-slate-200/60">
                        {STEM_GRADE_SHORTCUTS.map((g) => {
                          const isSelected = selectedStemGrade === g.id;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setSelectedStemGrade(g.id);
                              }}
                              className={`flex-1 text-center py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-[#0F172A] text-white shadow-xs"
                                  : "text-slate-600 hover:text-[#0F172A] hover:bg-white"
                              }`}
                            >
                              {g.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {STEM_DROPDOWN_SUBJECTS.map((s) => {
                          const href = getStemSubjectHref(
                            selectedStemGrade,
                            s.slug,
                            s.isExamPrep,
                          );
                          return (
                            <Link
                              key={s.slug}
                              href={href}
                              onClick={() => setStemDropdownOpen(false)}
                              className="group flex items-start gap-2.5 rounded-xl p-2.5 hover:bg-slate-50 transition-colors"
                            >
                              <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#00A890] group-hover:bg-[#0F172A] group-hover:text-white transition-all">
                                <span className="material-symbols-outlined text-[17px]">{s.icon}</span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 group-hover:text-[#00D2B4] transition-colors truncate">
                                  {s.title}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {s.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] bg-slate-50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                        <span className="text-slate-600 font-medium">Preparing for FBISE or Punjab Boards?</span>
                        <Link
                          href={`/academy/exam-prep?grade=${selectedStemGrade}`}
                          onClick={() => setStemDropdownOpen(false)}
                          className="font-bold text-[#0F172A] hover:text-[#00D2B4] inline-flex items-center gap-1"
                        >
                          <span>Past Papers & Formulas</span>
                          <span className="text-[#00D2B4]">→</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            const active =
              pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  active
                    ? "text-[#0F172A] font-bold"
                    : "text-slate-700 hover:text-[#00D2B4]"
                }`}
              >
                {isLab && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-pulse" />
                )}
                <span>{label}</span>
              </Link>
            );
          })}

          {/* "More" Dropdown Mega Flyout */}
          <div
            className="relative"
            onMouseEnter={() => {
              if (moreTimeoutRef.current) clearTimeout(moreTimeoutRef.current);
              setMoreDropdownOpen(true);
            }}
            onMouseLeave={() => {
              moreTimeoutRef.current = setTimeout(() => {
                setMoreDropdownOpen(false);
              }, 200);
            }}
          >
            <button
              type="button"
              onClick={() => setMoreDropdownOpen((prev) => !prev)}
              className={`whitespace-nowrap transition-colors flex items-center gap-1 py-2 cursor-pointer ${
                moreDropdownOpen ||
                ["/roadmap", "/papers", "/blog", "/about", "/ai-lab", "/practice"].some((p) => pathname.startsWith(p)) ||
                pathname.includes("/academy/exam-prep")
                  ? "text-[#0F172A] font-bold"
                  : "text-slate-700 hover:text-[#00D2B4]"
              }`}
            >
              <span>More</span>
              <span
                className={`material-symbols-outlined text-[15px] transition-transform duration-200 ${
                  moreDropdownOpen ? "rotate-180 text-[#00D2B4]" : "text-slate-400"
                }`}
              >
                expand_more
              </span>
            </button>

            {/* Flyout Mega Menu */}
            {moreDropdownOpen && (
              <div
                className="absolute top-full right-0 mt-1 w-[600px] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                onMouseEnter={() => {
                  if (moreTimeoutRef.current) clearTimeout(moreTimeoutRef.current);
                }}
                onMouseLeave={() => {
                  moreTimeoutRef.current = setTimeout(() => {
                    setMoreDropdownOpen(false);
                  }, 200);
                }}
              >
                <div className="grid grid-cols-2 gap-x-5 gap-y-3.5">
                  {MORE_DROPDOWN_SECTIONS.map((section) => (
                    <div key={section.category} className="space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1 border-b border-slate-100">
                        {section.category}
                      </div>
                      <div className="space-y-1 pt-0.5">
                        {section.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMoreDropdownOpen(false)}
                            className="group flex items-start gap-2.5 rounded-xl p-2 hover:bg-slate-50 transition-colors"
                          >
                            <div className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A] group-hover:bg-[#0F172A] group-hover:text-white transition-all mt-0.5">
                              <span className="material-symbols-outlined text-[15px]">
                                {item.icon}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-slate-900 group-hover:text-[#00D2B4] transition-colors truncate">
                                  {item.title}
                                </span>
                                <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-100 text-slate-500 font-semibold group-hover:bg-teal-50 group-hover:text-teal-700">
                                  {item.badge}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 line-clamp-1 leading-snug">
                                {item.desc}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Bar: Quick Launch AI Tutor */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] bg-slate-50 -mx-4 -mb-4 px-4 py-2.5 rounded-b-2xl">
                  <span className="text-slate-500 font-mono text-[10px]">
                    Interactive Workstations & Research
                  </span>
                  <Link
                    href="/ai-tutor"
                    onClick={() => setMoreDropdownOpen(false)}
                    className="inline-flex items-center gap-1 font-bold text-[#00A890] hover:text-[#0F766E]"
                  >
                    <span>Launch TOI Workstation</span>
                    <span className="material-symbols-outlined text-[14px]">
                      auto_awesome
                    </span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Action: Flagship TOI + Black Sign In Button */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Flagship Prominent TOI Button (Vibrant Teal) */}
          <Link
            href="/ai-tutor"
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-[#00D2B4] hover:bg-[#00c2a6] px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-black uppercase tracking-wider text-[#0F172A] transition-all shadow-[0_2px_12px_rgba(0,210,180,0.35)] hover:shadow-[0_4px_16px_rgba(0,210,180,0.45)] hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap group"
            title="Launch TOI Workstation"
          >
            <span className="material-symbols-outlined text-[17px] text-[#0F172A] group-hover:rotate-12 transition-transform">
              auto_awesome
            </span>
            <span>TOI</span>
            <span className="hidden sm:inline-flex items-center rounded-full bg-[#0F172A]/10 px-1.5 py-0.5 text-[9px] font-mono font-bold text-[#0F172A]">
              Gemini
            </span>
          </Link>

          {/* Black Sign In / User Profile Button */}
          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-bold text-white transition-all shadow-xs cursor-pointer border border-slate-800"
              title="Click to sign out"
            >
              <div className="h-4 w-4 rounded-full bg-[#00D2B4] text-[#0F172A] text-[10px] font-black flex items-center justify-center shrink-0">
                {(user.name || "U").charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline max-w-[80px] truncate text-slate-200">
                {user.name.split(" ")[0]}
              </span>
              <span className="text-slate-400 text-[10px] uppercase font-mono hover:text-rose-400">
                Exit
              </span>
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-bold uppercase tracking-wider text-white transition-all shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap border border-slate-900"
            >
              <span className="material-symbols-outlined text-[16px] text-slate-300">
                login
              </span>
              <span>Sign In</span>
            </Link>
          )}
        </div>

        {/* Mobile: hamburger button */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-700 transition-colors hover:bg-slate-100 lg:hidden"
          aria-expanded={menuOpen}
          aria-label="Toggle menu"
        >
          {menuOpen ? (
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile nav: dropdown when menu open */}
      {menuOpen && (
        <nav
          className="border-t border-slate-200/80 bg-white px-6 py-4 lg:hidden shadow-lg max-h-[85vh] overflow-y-auto"
          aria-label="Mobile navigation"
        >
          <ul className="flex flex-col gap-2">
            {/* Flagship AI Tutor Mobile Banner */}
            <li className="pb-2">
              <Link
                href="/ai-tutor"
                onClick={() => setMenuOpen(false)}
                className="w-full relative group block p-[1.5px] rounded-2xl overflow-hidden cursor-pointer shadow-md text-left"
              >
                <span className="absolute inset-[-100%] animate-gradient-border bg-gradient-to-r from-[#00D2B4] via-indigo-500 to-[#00D2B4]" />
                <div className="relative flex items-center justify-between rounded-[14.5px] bg-[#00D2B4] px-4 py-3 text-[#0F172A]">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[22px] text-[#0F172A] animate-pulse">
                      auto_awesome
                    </span>
                    <div>
                      <div className="font-extrabold text-sm text-[#0F172A] flex items-center gap-2">
                        <span>TOI Workstation</span>
                        <span className="rounded-full bg-[#0F172A]/15 border border-[#0F172A]/20 px-1.5 py-0.2 text-[9px] font-mono font-bold text-[#0F172A]">
                          GEMINI
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-800">
                        Theory of Intelligence: derivations, code & exam MCQs
                      </div>
                    </div>
                  </div>
                  <span className="text-[#0F172A] font-mono text-xs font-black">Launch →</span>
                </div>
              </Link>
            </li>

            {/* Mobile Auth Status / Sign In Button */}
            <li className="pb-2">
              {user ? (
                <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="h-6 w-6 rounded-full bg-[#00D2B4] text-[#0F172A] text-xs font-bold flex items-center justify-center">
                      {(user.name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate max-w-[140px]">{user.name}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[140px]">{user.email}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleSignOut();
                      setMenuOpen(false);
                    }}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 px-2.5 py-1 rounded-lg border border-rose-200 bg-white cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white text-center shadow-xs hover:bg-[#1E293B]"
                >
                  <span className="material-symbols-outlined text-[16px] text-slate-300">
                    login
                  </span>
                  <span>Sign In / Create Account</span>
                </Link>
              )}
            </li>

            {PRIMARY_NAV_LINKS.map(({ href, label, isLab }) => {
              if (href === "/ai-ml") {
                return (
                  <li key={href} className="border-b border-slate-100 pb-1 mb-1">
                    <div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50">
                      <Link
                        href="/ai-ml"
                        onClick={() => setMenuOpen(false)}
                        className="flex-1 hover:text-[#00D2B4]"
                      >
                        AI & ML Curriculum Hub
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileAimlExpanded((prev) => !prev)}
                        className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
                        aria-label="Toggle tracks"
                      >
                        <span className="material-symbols-outlined text-base">
                          {mobileAimlExpanded ? "expand_less" : "expand_more"}
                        </span>
                      </button>
                    </div>
                    {mobileAimlExpanded && (
                      <div className="pl-6 pr-2 py-1 space-y-1 bg-slate-50/70 rounded-xl mb-2">
                        {AIML_DROPDOWN_TRACKS.map((t) => (
                          <Link
                            key={t.href}
                            href={t.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center justify-between py-2 text-xs font-semibold text-slate-700 hover:text-[#00D2B4]"
                          >
                            <span className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-[15px] text-slate-400">
                                {t.icon}
                              </span>
                              <span>{t.title}</span>
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">{t.units}</span>
                          </Link>
                        ))}
                        <Link
                          href="/ai-ml"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-1 py-2 text-xs font-bold text-[#00D2B4] pt-2 border-t border-slate-200/60"
                        >
                          <span>Explore All 10 Tracks & Roadmap</span>
                          <span>→</span>
                        </Link>
                      </div>
                    )}
                  </li>
                );
              }

              if (href === "/academy") {
                return (
                  <li key={href} className="border-b border-slate-100 pb-1 mb-1">
                    <div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50">
                      <Link
                        href="/academy"
                        onClick={() => setMenuOpen(false)}
                        className="flex-1 hover:text-[#00D2B4]"
                      >
                        STEM Academy (9th–12th)
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileStemExpanded((prev) => !prev)}
                        className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
                        aria-label="Toggle STEM subjects"
                      >
                        <span className="material-symbols-outlined text-base">
                          {mobileStemExpanded ? "expand_less" : "expand_more"}
                        </span>
                      </button>
                    </div>
                    {mobileStemExpanded && (
                      <div className="pl-6 pr-2 py-1 space-y-1 bg-slate-50/70 rounded-xl mb-2">
                        {/* Grade Selector Tabs in Mobile */}
                        <div className="grid grid-cols-2 gap-1.5 py-1 mb-2">
                          {STEM_GRADE_SHORTCUTS.map((g) => {
                            const isSelected = selectedStemGrade === g.id;
                            return (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() => setSelectedStemGrade(g.id)}
                                className={`text-center py-1.5 px-2 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                                  isSelected
                                    ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                                    : "bg-white border-slate-200/60 text-slate-700 hover:text-[#00D2B4]"
                                }`}
                              >
                                {g.label}
                              </button>
                            );
                          })}
                        </div>

                        {STEM_DROPDOWN_SUBJECTS.map((s) => {
                          const href = getStemSubjectHref(
                            selectedStemGrade,
                            s.slug,
                            s.isExamPrep,
                          );
                          return (
                            <Link
                              key={s.slug}
                              href={href}
                              onClick={() => setMenuOpen(false)}
                              className="flex items-center justify-between py-2 text-xs font-semibold text-slate-700 hover:text-[#00D2B4]"
                            >
                              <span className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[15px] text-[#00A890]">
                                  {s.icon}
                                </span>
                                <span>{s.title}</span>
                              </span>
                              <span className="font-mono text-[10px] text-slate-400">
                                {s.isExamPrep ? "Prep" : selectedStemGrade}
                              </span>
                            </Link>
                          );
                        })}
                        <Link
                          href={`/academy/${selectedStemGrade}`}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-1 py-2 text-xs font-bold text-[#00D2B4] pt-2 border-t border-slate-200/60"
                        >
                          <span>Explore {selectedStemGrade} All Subjects & Syllabus</span>
                          <span>→</span>
                        </Link>
                      </div>
                    )}
                  </li>
                );
              }

              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50 hover:text-[#00D2B4]"
                  >
                    <span className="flex items-center gap-2">
                      {isLab && (
                        <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
                      )}
                      <span>{label}</span>
                    </span>
                    <span className="text-slate-400 font-mono text-xs">→</span>
                  </Link>
                </li>
              );
            })}

            {/* Mobile Collapsible "More Destinations" Accordion */}
            <li className="border-t border-slate-100 pt-1 mt-1">
              <button
                type="button"
                onClick={() => setMobileMoreExpanded((prev) => !prev)}
                className="w-full flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer"
                aria-label="Toggle more destinations"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-slate-400">
                    explore
                  </span>
                  <span>More Destinations & Vaults</span>
                </span>
                <span className="material-symbols-outlined text-base text-slate-400">
                  {mobileMoreExpanded ? "expand_less" : "expand_more"}
                </span>
              </button>

              {mobileMoreExpanded && (
                <div className="pl-4 pr-2 py-2 space-y-3 bg-slate-50/70 rounded-xl mb-2">
                  {MORE_DROPDOWN_SECTIONS.map((section) => (
                    <div key={section.category} className="space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pt-1">
                        {section.category}
                      </div>
                      {section.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center justify-between py-2 px-2 text-xs font-semibold text-slate-700 hover:text-[#00D2B4] hover:bg-white rounded-lg transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[15px] text-[#00A890]">
                              {item.icon}
                            </span>
                            <span>{item.title}</span>
                          </span>
                          <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-slate-200/60 text-slate-600 font-bold">
                            {item.badge}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </li>

            <li className="pt-2">
              <Link
                href="/ai-lab"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white text-center shadow-md hover:bg-[#1E293B]"
              >
                <span>Launch 33+ Labs</span>
                <span className="text-[#00D2B4]">→</span>
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
