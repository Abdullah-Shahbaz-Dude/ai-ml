"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "fundamentals", 
    label: "Python Fundamentals",
    topics: ["Syntax & Variables", "Data Types", "Control Flow", "Functions", "Exception Handling", "File I/O", "Modules & Packages", "Standard Library", "Best Practices"],
    chapters: [
      {
        title: "Python Syntax & Variables",
        description: "Master Python syntax, variable assignment, naming conventions, and basic programming concepts.",
        slug: "python-syntax-variables"
      },
      {
        title: "Data Types & Operations", 
        description: "Numbers, strings, booleans, and operations. Understanding Python's dynamic typing system.",
        slug: "data-types-operations"
      },
      {
        title: "Control Flow Mastery",
        description: "Conditionals, loops, break/continue, and controlling program execution flow.",
        slug: "control-flow-mastery"
      },
      {
        title: "Functions & Scope",
        description: "Function definition, parameters, return values, scope, and functional programming concepts.",
        slug: "functions-scope"
      },
      {
        title: "Exception Handling",
        description: "Try/except blocks, custom exceptions, and robust error handling strategies.",
        slug: "exception-handling"
      },
      {
        title: "File I/O & Data Persistence",
        description: "Reading/writing files, working with different file formats, and data persistence.",
        slug: "file-io-data-persistence"
      },
      {
        title: "Modules & Packages",
        description: "Creating modules, package structure, imports, and organizing Python code.",
        slug: "modules-packages"
      }
    ]
  },
  { 
    slug: "data-structures", 
    label: "Data Structures",
    topics: ["Lists & Tuples", "Dictionaries & Sets", "Strings & Methods", "Collections Module", "Data Manipulation", "Comprehensions", "Iterators", "Generators", "Advanced Structures"],
    chapters: [
      {
        title: "Lists & Tuples Mastery",
        description: "List operations, methods, slicing, and when to use tuples vs lists.",
        slug: "lists-tuples-mastery"
      },
      {
        title: "Dictionaries & Sets",
        description: "Dictionary operations, set theory, and efficient data lookups and operations.",
        slug: "dictionaries-sets"
      },
      {
        title: "String Manipulation",
        description: "String methods, formatting, regular expressions, and text processing techniques.",
        slug: "string-manipulation"
      },
      {
        title: "Collections Module",
        description: "Counter, defaultdict, OrderedDict, and specialized data structures.",
        slug: "collections-module"
      },
      {
        title: "List & Dict Comprehensions",
        description: "Pythonic data transformation with comprehensions and generator expressions.",
        slug: "comprehensions"
      },
      {
        title: "Iterators & Generators",
        description: "Creating iterators, generator functions, and memory-efficient data processing.",
        slug: "iterators-generators"
      },
      {
        title: "Advanced Data Structures",
        description: "Stacks, queues, trees, and implementing custom data structures in Python.",
        slug: "advanced-data-structures"
      }
    ]
  },
  { 
    slug: "oop-advanced", 
    label: "OOP & Advanced Python",
    topics: ["Classes & Objects", "Inheritance", "Polymorphism", "Decorators", "Context Managers", "Metaclasses", "Descriptors", "Design Patterns", "Async Programming"],
    chapters: [
      {
        title: "Object-Oriented Programming",
        description: "Classes, objects, attributes, methods, and OOP principles in Python.",
        slug: "object-oriented-programming"
      },
      {
        title: "Inheritance & Polymorphism",
        description: "Class inheritance, method overriding, and polymorphic behavior.",
        slug: "inheritance-polymorphism"
      },
      {
        title: "Decorators Deep Dive",
        description: "Function decorators, class decorators, and metaprogramming techniques.",
        slug: "decorators-deep-dive"
      },
      {
        title: "Context Managers",
        description: "With statements, creating context managers, and resource management.",
        slug: "context-managers"
      },
      {
        title: "Metaclasses & Descriptors",
        description: "Advanced Python features for framework development and metaprogramming.",
        slug: "metaclasses-descriptors"
      },
      {
        title: "Design Patterns in Python",
        description: "Common design patterns implemented in Python: Singleton, Factory, Observer, etc.",
        slug: "design-patterns-python"
      },
      {
        title: "Async Programming",
        description: "Asyncio, async/await, and building asynchronous Python applications.",
        slug: "async-programming"
      },
      {
        title: "Performance Optimization",
        description: "Profiling, optimization techniques, and writing efficient Python code.",
        slug: "performance-optimization"
      }
    ]
  },
  { 
    slug: "web-data-science", 
    label: "Web & Data Science",
    topics: ["Web Frameworks", "APIs & REST", "Database Integration", "Data Analysis", "Machine Learning", "Web Scraping", "Testing", "Deployment", "DevOps"],
    chapters: [
      {
        title: "Web Development with Flask",
        description: "Building web applications, routing, templates, and RESTful APIs with Flask.",
        slug: "web-development-flask"
      },
      {
        title: "Django Framework",
        description: "Full-stack web development with Django: models, views, templates, and admin.",
        slug: "django-framework"
      },
      {
        title: "FastAPI for Modern APIs",
        description: "Building high-performance APIs with FastAPI, automatic documentation, and async support.",
        slug: "fastapi-modern-apis"
      },
      {
        title: "Database Integration",
        description: "SQLAlchemy, database connections, and working with SQL and NoSQL databases.",
        slug: "database-integration"
      },
      {
        title: "Data Analysis with Pandas",
        description: "Data manipulation, analysis, and visualization with pandas and related libraries.",
        slug: "data-analysis-pandas"
      },
      {
        title: "Machine Learning with Python",
        description: "Scikit-learn, model building, evaluation, and ML pipeline development.",
        slug: "machine-learning-python"
      },
      {
        title: "Web Scraping & Automation",
        description: "BeautifulSoup, Scrapy, and automating web interactions with Python.",
        slug: "web-scraping-automation"
      },
      {
        title: "Testing & Quality Assurance",
        description: "Pytest, unit testing, integration testing, and maintaining code quality.",
        slug: "testing-quality-assurance"
      }
    ]
  }
] as const;

export default function PythonClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "fundamentals"; // Default to fundamentals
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
          Learn / Python
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Python Programming
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Master Python programming from basics to advanced concepts. Essential foundation 
          for AI, data science, web development, and modern software engineering in 2026.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/python?category=${slug}`;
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
            Python Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/python?category=${category.slug}`}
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
                          href={`/learn/python?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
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
                href={`/learn/python/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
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
