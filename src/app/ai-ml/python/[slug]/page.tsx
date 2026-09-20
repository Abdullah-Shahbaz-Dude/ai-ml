import { notFound } from "next/navigation";
import { Suspense } from "react";
import CourseCatalogClient from "../../components/CourseCatalogClient";

type Params = { slug: string };

// Python categories data - updated to match new structure
const PYTHON_CATEGORIES = [
  {
    slug: "fundamentals",
    title: "Python Fundamentals",
    description:
      "Master Python syntax, variable assignment, naming conventions, and basic programming concepts.",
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
    color: "emerald",
  },
  {
    slug: "data-structures",
    title: "Data Structures",
    description:
      "List operations, methods, slicing, and when to use tuples vs lists.",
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
    color: "blue",
  },
  {
    slug: "oop-advanced",
    title: "OOP & Advanced Python",
    description:
      "Classes, objects, attributes, methods, and OOP principles in Python.",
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
    color: "purple",
  },
  {
    slug: "web-data-science",
    title: "Web & Data Science",
    description:
      "Building web applications, routing, templates, and RESTful APIs with Flask.",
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
    color: "orange",
  },
];

// Sample content for the first topic
const getFirstTopicContent = (categorySlug: string) => {
  const category = PYTHON_CATEGORIES.find((c) => c.slug === categorySlug);
  if (!category) return null;

  const firstTopic = category.topics[0];

  // Sample content based on category
  const contentMap: { [key: string]: any } = {
    fundamentals: {
      title: "Syntax & Variables",
      content: `
# Python Syntax & Variables

Python is known for its clean, readable syntax. Let's start with the fundamentals.

## Variables and Assignment

In Python, you don't need to declare variables explicitly. Simply assign a value:

\`\`\`python
# Variable assignment
name = "Alice"
age = 25
height = 5.6
is_student = True
\`\`\`

## Basic Data Types

Python has several built-in data types:

- **Strings**: Text data enclosed in quotes
- **Integers**: Whole numbers
- **Floats**: Decimal numbers
- **Booleans**: True or False values

\`\`\`python
# Examples of different data types
message = "Hello, World!"  # String
count = 42                 # Integer
price = 19.99             # Float
is_available = True       # Boolean
\`\`\`

## Variable Naming Rules

- Must start with a letter or underscore
- Can contain letters, numbers, and underscores
- Case-sensitive
- Cannot use Python keywords

\`\`\`python
# Valid variable names
user_name = "john"
age_2 = 30
_private_var = "secret"

# Invalid variable names
# 2nd_name = "invalid"  # Cannot start with number
# class = "invalid"     # Cannot use keywords
\`\`\`
      `,
    },
    "data-structures": {
      title: "Lists & Tuples",
      content: `
# Lists & Tuples

Lists and tuples are fundamental data structures in Python for storing collections of items.

## Lists

Lists are ordered, mutable collections that can hold items of different types:

\`\`\`python
# Creating lists
fruits = ["apple", "banana", "orange"]
numbers = [1, 2, 3, 4, 5]
mixed = ["hello", 42, True, 3.14]

# Accessing elements
first_fruit = fruits[0]  # "apple"
last_number = numbers[-1]  # 5
\`\`\`

## List Methods

\`\`\`python
# Adding elements
fruits.append("grape")        # Add to end
fruits.insert(1, "kiwi")     # Insert at index

# Removing elements
fruits.remove("banana")      # Remove by value
popped = fruits.pop()        # Remove and return last item

# Other useful methods
length = len(fruits)         # Get length
fruits.sort()               # Sort in place
\`\`\`

## Tuples

Tuples are ordered, immutable collections:

\`\`\`python
# Creating tuples
coordinates = (10, 20)
colors = ("red", "green", "blue")

# Accessing elements (same as lists)
x = coordinates[0]  # 10
y = coordinates[1]  # 20

# Tuple unpacking
x, y = coordinates
\`\`\`
      `,
    },
  };

  return {
    title: firstTopic,
    content:
      contentMap[categorySlug]?.content ||
      `# ${firstTopic}\n\nContent for ${firstTopic} will be available soon.`,
  };
};

export function generateStaticParams() {
  return PYTHON_CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export default async function PythonCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const category = PYTHON_CATEGORIES.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const topicChapters = (category.topics || []).map((t) => ({
    title: t,
    description: category.description,
    slug: t
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, ""),
  }));

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CourseCatalogClient
        brandLabel="ScholarAI"
        sidebarTitle="Course Catalog"
        sidebarSubtitle="Python Series"
        sidebarItems={[
          {
            label: "All Courses",
            href: "/learn/python",
            active: false,
            icon: "school",
          },
          ...PYTHON_CATEGORIES.map((c) => ({
            label: c.title,
            href: `/learn/python/${c.slug}`,
            active: c.slug === slug,
            icon: "code",
          })),
        ]}
        pageTitle="Visual Exploration"
        pageDescription="Discover our curated library of Python modules. Each path is designed for clarity, depth, and scholarly excellence."
        chapters={topicChapters}
        baseHref={`/learn/python/${slug}`}
      />
    </Suspense>
  );
}
