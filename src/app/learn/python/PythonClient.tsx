"use client";

import { useSearchParams } from "next/navigation";
import CourseIndexClient from "../components/CourseIndexClient";

import type { LearnTopicMeta } from "@/lib/content/learn";

const CATEGORIES = [
  {
    slug: "fundamentals",
    label: "Python Fundamentals",
    topics: [
      "Syntax & Variables",
      "Data Types",
      "Control Flow",
      "Functions",
      "Exception Handling",
      "File I/O",
      "Modules & Packages",
      "Standard Library",
      "Best Practices",
    ],
    chapters: [
      {
        title: "Python Syntax & Variables",
        description:
          "Master Python syntax, variable assignment, naming conventions, and basic programming concepts.",
        slug: "python-syntax-variables",
      },
      {
        title: "Data Types & Operations",
        description:
          "Numbers, strings, booleans, and operations. Understanding Python's dynamic typing system.",
        slug: "data-types-operations",
      },
      {
        title: "Control Flow Mastery",
        description:
          "Conditionals, loops, break/continue, and controlling program execution flow.",
        slug: "control-flow-mastery",
      },
      {
        title: "Functions & Scope",
        description:
          "Function definition, parameters, return values, scope, and functional programming concepts.",
        slug: "functions-scope",
      },
      {
        title: "Exception Handling",
        description:
          "Try/except blocks, custom exceptions, and robust error handling strategies.",
        slug: "exception-handling",
      },
      {
        title: "File I/O & Data Persistence",
        description:
          "Reading/writing files, working with different file formats, and data persistence.",
        slug: "file-io-data-persistence",
      },
      {
        title: "Modules & Packages",
        description:
          "Creating modules, package structure, imports, and organizing Python code.",
        slug: "modules-packages",
      },
    ],
  },
  {
    slug: "data-structures",
    label: "Data Structures",
    topics: [
      "Lists & Tuples",
      "Dictionaries & Sets",
      "Strings & Methods",
      "Collections Module",
      "Data Manipulation",
      "Comprehensions",
      "Iterators",
      "Generators",
      "Advanced Structures",
    ],
    chapters: [
      {
        title: "Lists & Tuples Mastery",
        description:
          "List operations, methods, slicing, and when to use tuples vs lists.",
        slug: "lists-tuples-mastery",
      },
      {
        title: "Dictionaries & Sets",
        description:
          "Dictionary operations, set theory, and efficient data lookups and operations.",
        slug: "dictionaries-sets",
      },
      {
        title: "String Manipulation",
        description:
          "String methods, formatting, regular expressions, and text processing techniques.",
        slug: "string-manipulation",
      },
      {
        title: "Collections Module",
        description:
          "Counter, defaultdict, OrderedDict, and specialized data structures.",
        slug: "collections-module",
      },
      {
        title: "List & Dict Comprehensions",
        description:
          "Pythonic data transformation with comprehensions and generator expressions.",
        slug: "comprehensions",
      },
      {
        title: "Iterators & Generators",
        description:
          "Creating iterators, generator functions, and memory-efficient data processing.",
        slug: "iterators-generators",
      },
      {
        title: "Advanced Data Structures",
        description:
          "Stacks, queues, trees, and implementing custom data structures in Python.",
        slug: "advanced-data-structures",
      },
    ],
  },
  {
    slug: "oop-advanced",
    label: "OOP & Advanced Python",
    topics: [
      "Classes & Objects",
      "Inheritance",
      "Polymorphism",
      "Decorators",
      "Context Managers",
      "Metaclasses",
      "Descriptors",
      "Design Patterns",
      "Async Programming",
    ],
    chapters: [
      {
        title: "Object-Oriented Programming",
        description:
          "Classes, objects, attributes, methods, and OOP principles in Python.",
        slug: "object-oriented-programming",
      },
      {
        title: "Inheritance & Polymorphism",
        description:
          "Class inheritance, method overriding, and polymorphic behavior.",
        slug: "inheritance-polymorphism",
      },
      {
        title: "Decorators Deep Dive",
        description:
          "Function decorators, class decorators, and metaprogramming techniques.",
        slug: "decorators-deep-dive",
      },
      {
        title: "Context Managers",
        description:
          "With statements, creating context managers, and resource management.",
        slug: "context-managers",
      },
      {
        title: "Metaclasses & Descriptors",
        description:
          "Advanced Python features for framework development and metaprogramming.",
        slug: "metaclasses-descriptors",
      },
      {
        title: "Design Patterns in Python",
        description:
          "Common design patterns implemented in Python: Singleton, Factory, Observer, etc.",
        slug: "design-patterns-python",
      },
      {
        title: "Async Programming",
        description:
          "Asyncio, async/await, and building asynchronous Python applications.",
        slug: "async-programming",
      },
      {
        title: "Performance Optimization",
        description:
          "Profiling, optimization techniques, and writing efficient Python code.",
        slug: "performance-optimization",
      },
    ],
  },
  {
    slug: "web-data-science",
    label: "Web & Data Science",
    topics: [
      "Web Frameworks",
      "APIs & REST",
      "Database Integration",
      "Data Analysis",
      "Machine Learning",
      "Web Scraping",
      "Testing",
      "Deployment",
      "DevOps",
    ],
    chapters: [
      {
        title: "Web Development with Flask",
        description:
          "Building web applications, routing, templates, and RESTful APIs with Flask.",
        slug: "web-development-flask",
      },
      {
        title: "Django Framework",
        description:
          "Full-stack web development with Django: models, views, templates, and admin.",
        slug: "django-framework",
      },
      {
        title: "FastAPI for Modern APIs",
        description:
          "Building high-performance APIs with FastAPI, automatic documentation, and async support.",
        slug: "fastapi-modern-apis",
      },
      {
        title: "Database Integration",
        description:
          "SQLAlchemy, database connections, and working with SQL and NoSQL databases.",
        slug: "database-integration",
      },
      {
        title: "Data Analysis with Pandas",
        description:
          "Data manipulation, analysis, and visualization with pandas and related libraries.",
        slug: "data-analysis-pandas",
      },
      {
        title: "Machine Learning with Python",
        description:
          "Scikit-learn, model building, evaluation, and ML pipeline development.",
        slug: "machine-learning-python",
      },
      {
        title: "Web Scraping & Automation",
        description:
          "BeautifulSoup, Scrapy, and automating web interactions with Python.",
        slug: "web-scraping-automation",
      },
      {
        title: "Testing & Quality Assurance",
        description:
          "Pytest, unit testing, integration testing, and maintaining code quality.",
        slug: "testing-quality-assurance",
      },
    ],
  },
] as const;

export default function PythonClient({ topics }: { topics: LearnTopicMeta[] }) {
  const searchParams = useSearchParams();

  const grouped = topics.reduce<Record<string, LearnTopicMeta[]>>((acc, t) => {
    const cat = t.frontmatter.category ?? "general";
    (acc[cat] ??= []).push(t);
    return acc;
  }, {});

  const categoryOrder = [
    "fundamentals",
    "data-structures",
    "oop-advanced",
    "web-data-science",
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

  const modules = moduleKeys.map((key, moduleIndex) => {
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
        key === "oop-advanced"
          ? "OOP & Advanced Python"
          : key === "web-data-science"
            ? "Web & Data Science"
            : key
                .split("-")
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(" "),
      open: key === categoryParam,
      lessons: sortedItems.map((t, lessonIndex) => ({
        label: `LESSON ${moduleIndex + 1}.${t.frontmatter.order ?? lessonIndex + 1}`,
        title: t.frontmatter.title || t.slug,
        href: `/learn/python/${key}/${t.slug}`,
      })),
    };
  });

  return (
    <CourseIndexClient
      sidebarKicker="Python"
      sidebarTitle="Module Index"
      progressPct={20}
      sidebarNav={[
        {
          label: "Syllabus",
          icon: "menu_book",
          href: "/learn/python",
          active: true,
        },
        { label: "Lectures", icon: "video_library", href: "/learn/python" },
        { label: "Labs", icon: "terminal", href: "/learn/python" },
        { label: "Quizzes", icon: "quiz", href: "/learn/python" },
        { label: "Resources", icon: "folder_open", href: "/learn/python" },
      ]}
      courseMetaKickerLeft="Advanced Track"
      courseMetaKickerRight="24 Lessons • 8 Labs"
      courseTitle="Python Programming"
      courseDescription="Master Python programming from basics to advanced concepts. Essential foundation for AI, data science, web development, and modern software engineering in 2026."
      modules={modules}
    />
  );
}
