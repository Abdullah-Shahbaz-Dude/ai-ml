import { notFound } from "next/navigation";
import { Suspense } from "react";
import PythonCategoryClient from "./PythonCategoryClient";

type Params = { slug: string };

// Python categories data
const PYTHON_CATEGORIES = [
  {
    slug: "basics",
    title: "Python Basics",
    description: "Start your Python journey with syntax, variables, data types, and control structures.",
    topics: ["Syntax & Variables", "Data Types", "Conditionals", "Loops", "Functions", "Exception Handling"],
    color: "emerald"
  },
  {
    slug: "data-structures",
    title: "Data Structures",
    description: "Master Python's built-in data structures and string manipulation techniques.",
    topics: ["Lists & Tuples", "Dictionaries & Sets", "Strings & Methods"],
    color: "blue"
  },
  {
    slug: "advanced",
    title: "Advanced Python",
    description: "Dive into object-oriented programming, decorators, and advanced Python concepts.",
    topics: ["Classes & Objects", "Modules & Packages", "File I/O", "Decorators", "Generators", "Context Managers"],
    color: "purple"
  },
  {
    slug: "frameworks",
    title: "Web Frameworks",
    description: "Build web applications and APIs with popular Python frameworks.",
    topics: ["Django Framework", "Flask Framework", "FastAPI"],
    color: "orange"
  },
  {
    slug: "databases",
    title: "Databases",
    description: "Connect Python to databases and manage data persistence.",
    topics: ["SQLite & SQL", "PostgreSQL & MySQL", "MongoDB & NoSQL"],
    color: "yellow"
  },
  {
    slug: "testing",
    title: "Testing",
    description: "Write robust tests and ensure code quality with testing frameworks.",
    topics: ["Unit Testing", "Pytest Framework", "Mocking & Test Doubles"],
    color: "red"
  },
  {
    slug: "ai-ml",
    title: "AI & Machine Learning",
    description: "Use Python for data science, machine learning, and AI applications.",
    topics: ["NumPy Arrays", "Pandas DataFrames", "Data Visualization", "Scikit-learn", "TensorFlow & Keras"],
    color: "indigo"
  }
];

// Sample content for the first topic
const getFirstTopicContent = (categorySlug: string) => {
  const category = PYTHON_CATEGORIES.find(c => c.slug === categorySlug);
  if (!category) return null;

  const firstTopic = category.topics[0];
  
  // Sample content based on category
  const contentMap: { [key: string]: any } = {
    "basics": {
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
      `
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
      `
    }
  };

  return {
    title: firstTopic,
    content: contentMap[categorySlug]?.content || `# ${firstTopic}\n\nContent for ${firstTopic} will be available soon.`
  };
};

export function generateStaticParams() {
  return PYTHON_CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export default async function PythonCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const category = PYTHON_CATEGORIES.find(c => c.slug === slug);
  
  if (!category) {
    notFound();
  }

  const firstTopicContent = getFirstTopicContent(slug);

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PythonCategoryClient 
        category={category}
        categories={PYTHON_CATEGORIES}
        firstTopicContent={firstTopicContent}
        currentSlug={slug}
      />
    </Suspense>
  );
}
