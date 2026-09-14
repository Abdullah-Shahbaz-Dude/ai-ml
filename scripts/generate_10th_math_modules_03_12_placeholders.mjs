import fs from "node:fs/promises";
import path from "node:path";

async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true });
}

async function writeIfMissing(filePath, content) {
  try {
    const st = await fs.stat(filePath);
    if (st.isFile()) return false;
  } catch {
    // continue
  }
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content, "utf8");
  return true;
}

async function writeJsonIfMissing(filePath, obj) {
  return writeIfMissing(filePath, JSON.stringify(obj, null, 2) + "\n");
}

function lessonMdx(title, order) {
  return `---\ntitle: ${JSON.stringify(title)}\norder: ${order}\n---\n`;
}

function placeholderQuestions(title) {
  return {
    questions: [
      {
        number: 1,
        statement: `Content coming soon for ${title}.`,
        parts: [],
      },
    ],
  };
}

async function ensureQuestionFiles(exerciseDirAbs, questions) {
  let created = 0;
  for (const q of questions) {
    const qDir = path.join(exerciseDirAbs, `q${q.number}`);
    created += (await writeIfMissing(path.join(qDir, "solution.mdx"), "")) ? 1 : 0;
    created += (await writeIfMissing(path.join(qDir, "theory.mdx"), "")) ? 1 : 0;
  }
  return created;
}

async function main() {
  const base = path.join(process.cwd(), "content", "academy", "10th", "math");

  const modules = [
    {
      dir: "03-matrices",
      intro: { slug: "3-1-matrices-intro", title: "Matrices (Introduction)", order: 1 },
      lessons: [
        { slug: "exercise-3-1", title: "Exercise 3.1", order: 2 },
        { slug: "exercise-3-2", title: "Exercise 3.2", order: 3 },
        { slug: "exercise-3-3", title: "Exercise 3.3", order: 4 },
        { slug: "exercise-3-4", title: "Exercise 3.4", order: 5 },
        { slug: "exercise-3-5", title: "Exercise 3.5", order: 6 },
        { slug: "exercise-3-6", title: "Exercise 3.6", order: 7 },
        { slug: "review-exercise-3", title: "Review Exercise 3", order: 8 },
      ],
    },
    {
      dir: "04-functions",
      intro: { slug: "4-1-functions-intro", title: "Functions (Introduction)", order: 1 },
      lessons: [
        { slug: "exercise-4-1", title: "Exercise 4.1", order: 2 },
        { slug: "exercise-4-2", title: "Exercise 4.2", order: 3 },
        { slug: "exercise-4-3", title: "Exercise 4.3", order: 4 },
        { slug: "review-exercise-4", title: "Review Exercise 4", order: 5 },
      ],
    },
    {
      dir: "05-rational-expressions",
      intro: {
        slug: "5-1-rational-expressions-intro",
        title: "Rational Expressions (Introduction)",
        order: 1,
      },
      lessons: [
        { slug: "exercise-5-1", title: "Exercise 5.1", order: 2 },
        { slug: "exercise-5-2", title: "Exercise 5.2", order: 3 },
        { slug: "exercise-5-3", title: "Exercise 5.3", order: 4 },
        { slug: "exercise-5-4", title: "Exercise 5.4", order: 5 },
        { slug: "exercise-5-5", title: "Exercise 5.5", order: 6 },
        { slug: "review-exercise-5", title: "Review Exercise 5", order: 7 },
      ],
    },
    {
      dir: "06-vectors",
      intro: { slug: "6-1-vectors-intro", title: "Vectors (Introduction)", order: 1 },
      lessons: [
        { slug: "exercise-6-1", title: "Exercise 6.1", order: 2 },
        { slug: "exercise-6-2", title: "Exercise 6.2", order: 3 },
        { slug: "exercise-6-3", title: "Exercise 6.3", order: 4 },
        { slug: "review-exercise-6", title: "Review Exercise 6", order: 5 },
      ],
    },
    {
      dir: "07-trigonometry",
      intro: {
        slug: "7-1-trigonometry-intro",
        title: "Trigonometry (Introduction)",
        order: 1,
      },
      lessons: [
        { slug: "exercise-7-1", title: "Exercise 7.1", order: 2 },
        { slug: "exercise-7-2", title: "Exercise 7.2", order: 3 },
        { slug: "exercise-7-3", title: "Exercise 7.3", order: 4 },
        { slug: "exercise-7-4", title: "Exercise 7.4", order: 5 },
      ],
    },
    {
      dir: "08-circles",
      intro: { slug: "8-1-circles-intro", title: "Circles (Introduction)", order: 1 },
      lessons: [
        { slug: "exercise-8-1", title: "Exercise 8.1", order: 2 },
        { slug: "exercise-8-2", title: "Exercise 8.2", order: 3 },
        { slug: "review-exercise-8", title: "Review Exercise 8", order: 4 },
      ],
    },
    {
      dir: "09-circle-theorems-and-mensuration",
      intro: {
        slug: "9-1-circle-theorems-and-mensuration-intro",
        title: "Circle Theorems & Mensuration (Introduction)",
        order: 1,
      },
      lessons: [
        { slug: "exercise-9-1", title: "Exercise 9.1", order: 2 },
        { slug: "exercise-9-2", title: "Exercise 9.2", order: 3 },
      ],
    },
    {
      dir: "10-constructions",
      intro: {
        slug: "10-1-constructions-intro",
        title: "Constructions (Introduction)",
        order: 1,
      },
      lessons: [
        { slug: "exercise-10-1", title: "Exercise 10.1", order: 2 },
        { slug: "exercise-10-2", title: "Exercise 10.2", order: 3 },
        { slug: "review-exercise-10", title: "Review Exercise 10", order: 4 },
      ],
    },
    {
      dir: "11-statistics",
      intro: { slug: "11-1-statistics-intro", title: "Statistics (Introduction)", order: 1 },
      lessons: [
        { slug: "exercise-11-1", title: "Exercise 11.1", order: 2 },
        { slug: "exercise-11-2", title: "Exercise 11.2", order: 3 },
        { slug: "review-exercise-11", title: "Review Exercise 11", order: 4 },
      ],
    },
    {
      dir: "12-probability",
      intro: {
        slug: "12-1-probability-intro",
        title: "Probability (Introduction)",
        order: 1,
      },
      lessons: [
        { slug: "exercise-12-1", title: "Exercise 12.1", order: 2 },
        { slug: "exercise-12-2", title: "Exercise 12.2", order: 3 },
        { slug: "exercise-12-3", title: "Exercise 12.3", order: 4 },
        { slug: "review-exercise-12", title: "Review Exercise 12", order: 5 },
      ],
    },
  ];

  let created = 0;

  for (const mod of modules) {
    const modDirAbs = path.join(base, mod.dir);
    await ensureDir(modDirAbs);

    created +=
      (await writeIfMissing(
        path.join(modDirAbs, `${mod.intro.slug}.mdx`),
        lessonMdx(mod.intro.title, mod.intro.order),
      ))
        ? 1
        : 0;

    for (const lesson of mod.lessons) {
      created +=
        (await writeIfMissing(
          path.join(modDirAbs, `${lesson.slug}.mdx`),
          lessonMdx(lesson.title, lesson.order),
        ))
          ? 1
          : 0;

      const manifest = placeholderQuestions(lesson.title);
      created +=
        (await writeJsonIfMissing(
          path.join(modDirAbs, `${lesson.slug}.questions.json`),
          manifest,
        ))
          ? 1
          : 0;

      created += await ensureQuestionFiles(
        path.join(modDirAbs, lesson.slug),
        manifest.questions,
      );
    }
  }

  console.log(`Done. Created ${created} file(s).`);
}

await main();
