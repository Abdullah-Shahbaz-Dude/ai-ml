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

function normalizeParts(parts) {
  return (parts ?? []).map((p) => ({
    label: String(p.label ?? "").trim(),
    text: String(p.text ?? "").trim(),
  }));
}

function q(number, statement, parts) {
  return {
    number,
    statement: String(statement ?? "").trim(),
    parts: normalizeParts(parts),
  };
}

async function ensureQuestionFiles(exerciseDirAbs, questions) {
  let created = 0;
  for (const question of questions) {
    const qDir = path.join(exerciseDirAbs, `q${question.number}`);
    created += (await writeIfMissing(path.join(qDir, "solution.mdx"), "")) ? 1 : 0;
    created += (await writeIfMissing(path.join(qDir, "theory.mdx"), "")) ? 1 : 0;

    const parts = Array.isArray(question.parts) ? question.parts : [];
    for (let i = 0; i < parts.length; i += 1) {
      created +=
        (await writeIfMissing(path.join(qDir, `p-p${i + 1}.mdx`), "")) ? 1 : 0;
    }
  }
  return created;
}

async function main() {
  const repoRoot = process.cwd();
  const base = path.join(repoRoot, "content", "academy", "10th", "math");

  const modules = [
    {
      dir: "01-complex-numbers",
      intro: { slug: "1-1-complex-numbers-intro", title: "Complex Numbers (Introduction)", order: 1 },
      lessons: [
        {
          slug: "exercise-1-1",
          title: "Exercise 1.1",
          order: 2,
          questions: [
            q(1, "Simplify the following:", [
              { label: "i", text: "$i^{5}$" },
              { label: "ii", text: "$i^{16}$" },
              { label: "iii", text: "$(-i)^{-19}$" },
              { label: "iv", text: "$27i^{-26}$" },
              { label: "v", text: "$i^{11} + i^{5}$" },
              { label: "vi", text: "$(i^{4} + i^{3} + i^{2} + i)^{2}$" },
              { label: "vii", text: "$\\left(\\dfrac{i^{8}}{i^{3}}\\right)^{-5}$" },
              { label: "viii", text: "$i^{13} \\times i^{29}$" },
            ]),
            q(2, "Write in terms of $i$.", [
              { label: "i", text: "$2 + \\sqrt{-4}$" },
              { label: "ii", text: "$3 - \\sqrt{-7}$" },
              { label: "iii", text: "$\\dfrac{2}{5} + \\dfrac{\\sqrt{-16}}{5}$" },
              { label: "iv", text: "$\\sqrt{2} - \\sqrt{-3}$" },
            ]),
            q(3, "Find the values of $x$ and $y$.", [
              { label: "i", text: "$(2x + 5) + (y - 3)i = 1 + 2i$" },
              { label: "ii", text: "$(3x + 2) - (4 - y)i = 5 + 3i$" },
              { label: "iii", text: "$(2 + i)x + (1 - 2i)y = 3 + 4i$" },
              { label: "iv", text: "$(1 - i)x + (2 + i)y = 4 - i$" },
              { label: "v", text: "$(3x - 1) + (2y - 3)i = 8 + 7i$" },
            ]),
          ],
        },
        {
          slug: "exercise-1-2",
          title: "Exercise 1.2",
          order: 3,
          questions: [
            q(1, "Simplify and write in the form $a + bi$:", [
              { label: "i", text: "$(2 + 5i) + (3 - 2i)$" },
              { label: "ii", text: "$(16 - 3i) + (9 + 2i)$" },
              { label: "iii", text: "$(9 - 2i) - (7 - 3i)$" },
              { label: "iv", text: "$(11 + 9i) - (9 - 7i)$" },
              { label: "v", text: "$(3 + 4i)(2 - 3i)$" },
              { label: "vi", text: "$(5 - 2i)(3 - 4i)$" },
              { label: "vii", text: "$(3 - 5i) \\div (2 - 4i)$" },
              { label: "viii", text: "$(5 + 2i) \\div (6 - 3i)$" },
            ]),
            q(2, "Write additive inverse for each complex number:", [
              { label: "i", text: "$3 + 2i$" },
              { label: "ii", text: "$4 - 3i$" },
              { label: "iii", text: "$5 - 7i$" },
              { label: "iv", text: "$-\\dfrac{2}{3} + \\dfrac{5}{4}i$" },
            ]),
            q(3, "Find multiplicative inverse for each complex number:", [
              { label: "i", text: "$4 + 5i$" },
              { label: "ii", text: "$6 + 2i$" },
              { label: "iii", text: "$7 - 3i$" },
              { label: "iv", text: "$\\sqrt{5} - 4i$" },
            ]),
            q(4, "If $z_{1} = 2 + 5i$, $z_{2} = 1 - 3i$ and $z_{3} = 2 + i$, then verify that", [
              { label: "i", text: "$z_{1} + z_{2} = z_{2} + z_{1}$" },
              { label: "ii", text: "$z_{1}z_{2} = z_{2}z_{1}$" },
              { label: "iii", text: "$(z_{1} + z_{2}) + z_{3} = z_{1} + (z_{2} + z_{3})$" },
              { label: "iv", text: "$(z_{1}z_{2})z_{3} = z_{1}(z_{2}z_{3})$" },
              { label: "v", text: "$z_{1} + (-z_{1}) = (-z_{1}) + z_{1} = 0$" },
            ]),
            q(5, "If $\\dfrac{(1 + i)^{2}}{2 - i} = x + iy$, then find the values of $x$ and $y$.", []),
            q(6, "If $(2x + iy)(1 - i) = 4 + 2i$, then find the values of $x$ and $y$.", []),
            q(7, "Find the values of $a$ and $b$, if $(a + bi)(1 + 3i) = -8 + 11i$.", []),
          ],
        },
        {
          slug: "exercise-1-3",
          title: "Exercise 1.3",
          order: 4,
          questions: [
            q(1, "Find the modulus of the following complex numbers:", [
              { label: "i", text: "$4 + 3i$" },
              { label: "ii", text: "$-5 - 4i$" },
              { label: "iii", text: "$\\dfrac{3}{5} + \\dfrac{4}{5}i$" },
              { label: "iv", text: "$-\\sqrt{2} - \\sqrt{3}i$" },
            ]),
            q(2, "If $z_{1} = 2 + 7i$ and $z_{2} = 4 - 3i$, then verify that", [
              { label: "i", text: "$z_{1} + z_{2} = z_{1} + z_{2}$" },
              { label: "ii", text: "$z_{1}z_{2} = z_{1} \\cdot z_{2}$" },
              { label: "iii", text: "$\\left(\\dfrac{z_{1}}{z_{2}}\\right) = \\dfrac{z_{1}}{z_{2}}$" },
            ]),
            q(3, "If $z = 5 - 2i$, then verify that", [
              { label: "i", text: "$\\overline{z} = z$" },
              { label: "ii", text: "$|z| = |\\overline{z}|$" },
              { label: "iii", text: "$|z| = |-z|$" },
              { label: "iv", text: "$z\\overline{z} = |z|^{2}$" },
              { label: "v", text: "$|z| = |-\\overline{z}|$" },
            ]),
            q(4, "If $z = 4 - 3i$, then verify that $|z| = |-z| = |\\overline{z}| = |-\\overline{z}|$.", []),
            q(5, "If $z_{1} = 2 + 3i$, $z_{2} = -1 + i$, then evaluate:", [
              { label: "i", text: "$\\operatorname{Re}(z_{1}z_{2})$" },
              { label: "ii", text: "$\\operatorname{Im}(z_{1}z_{2})$" },
            ]),
          ],
        },
        {
          slug: "exercise-1-4",
          title: "Exercise 1.4",
          order: 5,
          questions: [
            q(1, "Find the real and imaginary parts of the following complex numbers:", [
              { label: "i", text: "$(8 - 3i)^{2}$" },
              { label: "ii", text: "$(5 + 3i)^{-1}$" },
              { label: "iii", text: "$(4 - 5i)^{-1}$" },
              { label: "iv", text: "$(4 - 3i)^{-2}$" },
              { label: "v", text: "$\\left[\\dfrac{(3 + 2i)}{(4 + 3i)}\\right]^{-1}$" },
              { label: "vi", text: "$\\left[\\dfrac{(2 - i)}{(2 + i)}\\right]^{-2}$" },
              { label: "vii", text: "$\\left[\\dfrac{(1 - 2i)}{(1 + i)}\\right]^{2}$" },
            ]),
            q(2, "Solve the following simultaneous linear equations with complex coefficients for $w$ and $z$:", [
              { label: "i", text: "$3z + (2 + i)w = 11 - i$, $(2 - i)z - w = -1 + i$" },
              { label: "ii", text: "$2z + (3 + i)w = 9 - i$, $-iz - iw = -1 + i$" },
              { label: "iii", text: "$z - 4w = 3i$, $2z + 3w = 11 - 5i$" },
              { label: "iv", text: "$z + w = 3i$, $2z + 3w = 2$" },
              { label: "v", text: "$2z + (3 + i)w = 1$, $-z - (1 - i)w = 2$" },
            ]),
          ],
        },
        {
          slug: "review-exercise-1",
          title: "Review Exercise 1",
          order: 6,
          questions: [
            q(1, "Choose the correct answer:", [
              { label: "i", text: "$i^{2} + i^{4} = $ (a) -1 (b) 0 (c) 1 (d) 2" },
              { label: "ii", text: "Real part of $(2 - 3i)(2 + 3i)$ is: (a) -3 (b) 1 (c) 4 (d) 13" },
              { label: "iii", text: "Imaginary part of $(2 - i)(2 + i)$ is: (a) 0 (b) 1 (c) 7 (d) 9" },
              { label: "iv", text: "$x + iy$ will be pure imaginary when: (a) $y = 0$ (b) $x = 0$ (c) $i = 0$ (d) $x = 0, y = 0$" },
              { label: "v", text: "Additive inverse of $5 - 2i$ is: (a) $5 + 2i$ (b) $-5 - 2i$ (c) $5 - 2i$ (d) $-5 + 2i$" },
              { label: "vi", text: "Multiplicative inverse of $z = 1 + i$ is: (a) $1 - i$ (b) $i$ (c) $\\dfrac{1}{2} - \\dfrac{1}{2}i$ (d) $-\\dfrac{1}{\\sqrt{2}} + \\dfrac{1}{\\sqrt{2}}i$" },
              { label: "vii", text: "If $z = 4 - 3i$, then $z\\overline{z} =$ (a) 3 (b) 9 (c) 16 (d) 25" },
              { label: "viii", text: "Conjugate of $9 - 4i$ is: (a) $-9 - 4i$ (b) $9 + 4i$ (c) $9 + 9i$ (d) $4 - 9i$" },
              { label: "ix", text: "If $z = 4 + 4i$, then $z + \\overline{z} =$ (a) 8 (b) $8 + 8i$ (c) $8i$ (d) 0" },
              { label: "x", text: "If $z = 5 + 4i$, then $|z| =$ (a) 9 (b) 25 (c) 41 (d) $\\sqrt{41}$" },
            ]),
            q(2, "Answer the following:", [
              { label: "i", text: "Is $0$ a complex number? Explain." },
              { label: "ii", text: "What is the result of multiplying a complex number by its conjugate?" },
              { label: "iii", text: "State the condition for two complex numbers to be equal." },
            ]),
            q(3, "Simplify:", [
              { label: "i", text: "$i^{37}$" },
              { label: "ii", text: "$i^{13} \\times i^{11}$" },
              { label: "iii", text: "$(-i)^{-9}$" },
              { label: "iv", text: "$(3 - 4i)(5 - 6i)$" },
              { label: "v", text: "$(3 + 4i) \\div (5 - 7i)$" },
            ]),
            q(4, "Find additive and multiplicative inverse of $z = 8 + 9i$.", []),
            q(5, "If $z_{1} = 3 + 4i$ and $z_{2} = 2 + 3i$, then verify that", [
              { label: "i", text: "$z_{1} + z_{2} = z_{1} + z_{2}$" },
              { label: "ii", text: "$z_{1}z_{2} = z_{1} \\cdot z_{2}$" },
              { label: "iii", text: "$\\left(\\dfrac{z_{1}}{z_{2}}\\right) = \\dfrac{z_{1}}{z_{2}}$" },
              { label: "iv", text: "$|z_{1}| = |-z_{1}|$" },
              { label: "v", text: "$z_{2} / z_{2} = z_{2}$" },
              { label: "vi", text: "$z_{1}z_{1} = |z_{1}|^{2}$" },
            ]),
            q(6, "If $z_{1} = 5 + 4i$, $z_{2} = 3 + 2i$, then find", [
              { label: "i", text: "$z_{1}z_{2}$" },
              { label: "ii", text: "$z_{1} / z_{2}$" },
              { label: "iii", text: "$z_{1}z_{2}$" },
              { label: "iv", text: "$|z_{1}z_{2}|$" },
            ]),
            q(7, "Find real and imaginary parts of $z = (2 + 7i)^{-1}$.", []),
            q(8, "Solve simultaneous equations with complex coefficients for $z$ and $w$:", [
              { label: "i", text: "$iz + (2 - i)w = 4 + i$" },
              { label: "ii", text: "$iz + (3 + i)w = 3 + 3i$" },
            ]),
            q(9, "Solve $(3 - 4i)(a + bi) = 1 + 0i$ and find $a$ and $b$.", []),
            q(10, "Solve for $x$ and $y$: $(3 - 2i)(x + yi) = 2(x - 2yi) + 2i - 1$.", []),
          ],
        },
      ],
    },
    {
      dir: "02-quadratic-equations",
      intro: { slug: "2-1-quadratic-equations-intro", title: "Quadratic Equations (Introduction)", order: 1 },
      lessons: [
        {
          slug: "exercise-2-1",
          title: "Exercise 2.1",
          order: 2,
          questions: [
            q(1, "Write the following quadratic equations in standard form:", [
              { label: "i", text: "$3x - 1 = 2x^{2}$" },
              { label: "ii", text: "$2x(x + 1) = 4(2x + 3)$" },
              { label: "iii", text: "$2x^{2} - 4x = 4x + 7$" },
              { label: "iv", text: "$4(3x - 2) = 9x^{2}$" },
              { label: "v", text: "$\\dfrac{2x + 1}{x} = 5 - \\dfrac{1}{x},\\; x \\ne 0$" },
              { label: "vi", text: "$\\dfrac{6x + 6}{20 - x} = \\dfrac{1}{x},\\; x \\ne 0, 20$" },
            ]),
            q(2, "Solve the following quadratic equations by factorization method:", [
              { label: "i", text: "$x^{2} - x - 6 = 0$" },
              { label: "ii", text: "$x^{2} + 3x - 28 = 0$" },
              { label: "iii", text: "$6x^{2} + 13x - 5 = 0$" },
              { label: "iv", text: "$x^{2} - \\dfrac{3}{2}x = \\dfrac{9}{2}$" },
              { label: "v", text: "$\\dfrac{3x - 8}{x - 2} = \\dfrac{5x - 2}{x + 5},\\; x \\ne 2, -5$" },
              { label: "vi", text: "$\\dfrac{1}{x - 1} - \\dfrac{1}{x + 3} = \\dfrac{1}{35},\\; x \\ne 1, -3$" },
            ]),
            q(3, "Solve the following quadratic equations by completing square method:", [
              { label: "i", text: "$2x^{2} + 5x + 2 = 0$" },
              { label: "ii", text: "$x^{2} + x = 42$" },
              { label: "iii", text: "$12x^{2} + 7x = 12$" },
              { label: "iv", text: "$\\dfrac{x + 3}{2x - 7} = \\dfrac{2x - 1}{x - 3},\\; x \\ne \\dfrac{7}{2}, 3$" },
              { label: "v", text: "$\\dfrac{1}{1 + x} - \\dfrac{1}{3 - x} = \\dfrac{6}{35},\\; x \\ne -1, 3$" },
              { label: "vi", text: "$\\dfrac{3x - 1}{4x + 7} = 1 - \\dfrac{6}{x + 7},\\; x \\ne -\\dfrac{7}{4}, -7$" },
            ]),
            q(4, "Use quadratic formula to solve the following equations:", [
              { label: "i", text: "$2x^{2} - 5x + 3 = 0$" },
              { label: "ii", text: "$2x^{2} - 7x - 15 = 0$" },
              { label: "iii", text: "$2x^{2} + 7x = 15$" },
              { label: "iv", text: "$x^{2} + 11 = 7x$" },
              { label: "v", text: "$\\dfrac{x + 4}{x - 4} + \\dfrac{x - 2}{x - 3} = 6\\dfrac{1}{3},\\; x \\ne 4, 3$" },
              { label: "vi", text: "$\\dfrac{3x - 3}{x + 1} = \\dfrac{2x - 1}{x - 1},\\; x \\ne -1, 1$" },
            ]),
            q(5, "Solve the following quadratic equations graphically:", [
              { label: "i", text: "$x^{2} - 3x - 18 = 0$" },
              { label: "ii", text: "$x^{2} - 5x - 14 = 0$" },
              { label: "iii", text: "$2x^{2} + 13x + 6 = 0$" },
              { label: "iv", text: "$4x^{2} + 12x - 27 = 0$" },
            ]),
          ],
        },
        {
          slug: "exercise-2-2",
          title: "Exercise 2.2",
          order: 3,
          questions: [
            q(1, "Find the points of intersection of the following linear equations with coordinate axes graphically:", [
              { label: "i", text: "$x + y = 8$" },
              { label: "ii", text: "$x - y = 1$" },
              { label: "iii", text: "$x - 2y = 1$" },
              { label: "iv", text: "$x - 2y + 2 = 0$" },
              { label: "v", text: "$5x - 5y = 1$" },
            ]),
            q(2, "Solve the following system of linear equations graphically:", [
              { label: "i", text: "$x + y = 8$, $3x - y = 4$" },
              { label: "ii", text: "$x - y = 1$, $x + 2y = 7$" },
              { label: "iii", text: "$x - 2y = 1$, $2x + y = 2$" },
              { label: "iv", text: "$y = 2x + 2$, $3x + 2y = 4$" },
              { label: "v", text: "$3y = 2x + 8$, $x + y = 1$" },
            ]),
            q(3, "Solve the following equations graphically:", [
              { label: "i", text: "$y = 8x - 32$, $y = x^{2} - 6x + 8$" },
              { label: "ii", text: "$y + x = 2$, $y = 2x^{2} + x - 10$" },
            ]),
          ],
        },
        {
          slug: "exercise-2-3",
          title: "Exercise 2.3",
          order: 4,
          questions: [
            q(1, "Form a quadratic equation whose roots are given below:", [
              { label: "i", text: "$-4, 9$" },
              { label: "ii", text: "$5, -7$" },
              { label: "iii", text: "$-\\dfrac{7}{5}, -\\dfrac{6}{5}$" },
              { label: "iv", text: "$-\\dfrac{3}{2}, \\dfrac{7}{2}$" },
              { label: "v", text: "$3 + \\sqrt{5}, 3 - \\sqrt{5}$" },
              { label: "vi", text: "$-2 + \\sqrt{3}, -2 - \\sqrt{3}$" },
            ]),
            q(2, "Find the quadratic equation with roots exceeding by 2 than those of roots of $x^{2} + 9x + 20 = 0$.", []),
            q(3, "Find the equation whose roots are double the roots of $x^{2} - px + q = 0$.", []),
            q(4, "If $\\alpha, \\beta$ are the roots of $x^{2} + 2x + 4 = 0$, then find the equation whose roots are:", [
              { label: "i", text: "$\\dfrac{1}{\\alpha}, \\dfrac{1}{\\beta}$" },
              { label: "ii", text: "$\\dfrac{\\alpha}{\\beta}, \\dfrac{\\beta}{\\alpha}$" },
              { label: "iii", text: "$2\\alpha - \\dfrac{1}{\\beta}, 2\\beta - \\dfrac{1}{\\alpha}$" },
              { label: "iv", text: "$\\alpha^{2}, \\beta^{2}$" },
              { label: "v", text: "$2\\alpha - 1, 2\\beta - 1$" },
            ]),
            q(5, "Find the condition that roots of $ax^{2} + bx + c = 0$ should be reciprocals of each other.", []),
            q(6, "Find the value of $k$, given that one root of $x^{2} - (2k + 4)x + (7k + 1) = 0$ is 3.", []),
            q(7, "Find the value of $m$ in $2x^{2} + 3x + m = 0$ when sum of its roots is equal to double the product of its roots.", []),
            q(8, "If $\\alpha, \\beta$ are the roots of $x^{2} + ax + b = 0$ and $\\alpha^{2}, \\beta^{2}$ are the roots of $x^{2} + Ax + B = 0$, then prove that $A = 2b - a^{2}$, $B = b^{2}$.", []),
            q(9, "If $\\alpha, \\beta$ are the roots of $x^{2} + px + q = 0$, then find the condition that:", [
              { label: "i", text: "$\\alpha = \\beta$" },
              { label: "ii", text: "$\\alpha = \\dfrac{1}{\\beta}$" },
            ]),
          ],
        },
        {
          slug: "exercise-2-4",
          title: "Exercise 2.4",
          order: 5,
          questions: [
            q(1, "Examine the nature of roots of the following quadratic equations:", [
              { label: "i", text: "$3x^{2} - 9x - 2 = 0$" },
              { label: "ii", text: "$x^{2} + 6x + 9 = 0$" },
              { label: "iii", text: "$2x^{2} + 4x + 5 = 0$" },
              { label: "iv", text: "$7x^{2} - 6x - 1 = 0$" },
              { label: "v", text: "$5x^{2} - 2x + 10 = 0$" },
              { label: "vi", text: "$x^{2} - 8x + 16 = 0$" },
            ]),
          ],
        },
        {
          slug: "exercise-2-5",
          title: "Exercise 2.5",
          order: 6,
          questions: [
            q(1, "Solve the following inequalities:", [
              { label: "i", text: "$x^{2} + 3x - 4 > 0$" },
              { label: "ii", text: "$2x^{2} - 8x + 6 > 0$" },
              { label: "iii", text: "$x^{2} + x - 6 < 0$" },
              { label: "iv", text: "$x^{2} - 6x + 9 < 0$" },
              { label: "v", text: "$4x^{2} - 16x + 15 \\le 0$" },
              { label: "vi", text: "$-x^{2} + 3x - 2 \\ge 0$" },
            ]),
          ],
        },
        {
          slug: "exercise-2-6",
          title: "Exercise 2.6",
          order: 7,
          questions: [
            q(1, "Make $F$ the subject of the formula, $C = \\dfrac{5}{9}(F - 32)$.", []),
            q(2, "The formula for finding simple interest is $I = PRT$.", [
              { label: "a", text: "Make $P$ the subject of the formula." },
              { label: "b", text: "Make $T$ the subject of the formula." },
            ]),
            q(3, "Make $a$ the subject of the formula $S = 2a + (n - 1)d$.", []),
            q(4, "The volume of a cylinder is $V = \\pi r^{2}h$. Make $h$ the subject of this formula.", []),
            q(5, "The area of a trapezoid is $A = \\dfrac{1}{2}h(b_{1} + b_{2})$. Make $h$ the subject of this formula.", []),
            q(6, "If $y = mx + c$, then make $x$ the subject of this equation.", []),
            q(7, "Perimeter of a rectangle is $P = 2(\\ell + w)$. Make $\\ell$ the subject of this formula.", []),
            q(8, "The equation of a parabola is $y^{2} = 4ax$. Make $x$ the subject of this equation.", []),
            q(9, "If $P = S - C$, where $S$ is selling price and $C$ is cost price. Make $S$ the subject of the equation.", []),
            q(10, "Volume of a cone is $V = \\dfrac{1}{3}\\pi r^{2}h$. Make $h$ the subject of this formula.", []),
          ],
        },
        {
          slug: "exercise-2-7",
          title: "Exercise 2.7",
          order: 8,
          questions: [
            q(1, "A town's population is modeled by $P(t) = -2t^{2} + 40t + 800$, where $t$ is years since 2020. Find the years when the population will be at least 1000.", []),
            q(2, "A company models its profit $P$ (in thousands of rupees) by $P(x) = -5x^{2} + 150x - 1000$, where $x$ is the price per item in rupees. Find the price that gives maximum profit.", []),
            q(3, "A toy car rolls down an incline and covers a distance given by $d = t^{2} - 0.5t$ metres, where $t$ is time in seconds. Find the time when the car has travelled a distance 12.5 metres.", []),
            q(4, "A ball's height (in metres) after $t$ seconds is $h(t) = -4t^{2} + 24t$. For what time interval is the ball at least 20 m above the ground?", []),
            q(5, "A ball is thrown upward with an initial velocity of $40\\,\\text{m s}^{-1}$. Calculate the maximum height it reaches above ground level.", []),
            q(6, "A freelancer's earnings follow the model $E(h) = -2h^{2} + 40h$, where $E$ is earning in rupees and $h$ is hours worked per week. What is the maximum number of hours he should work to maximize earnings?", []),
          ],
        },
      ],
    },
  ];

  let created = 0;

  for (const mod of modules) {
    const modDirAbs = path.join(base, mod.dir);
    await ensureDir(modDirAbs);

    created += (await writeIfMissing(
      path.join(modDirAbs, `${mod.intro.slug}.mdx`),
      lessonMdx(mod.intro.title, mod.intro.order),
    ))
      ? 1
      : 0;

    for (const lesson of mod.lessons) {
      created += (await writeIfMissing(
        path.join(modDirAbs, `${lesson.slug}.mdx`),
        lessonMdx(lesson.title, lesson.order),
      ))
        ? 1
        : 0;

      created += (await writeJsonIfMissing(
        path.join(modDirAbs, `${lesson.slug}.questions.json`),
        { questions: lesson.questions },
      ))
        ? 1
        : 0;

      created += await ensureQuestionFiles(path.join(modDirAbs, lesson.slug), lesson.questions);
    }
  }

  console.log(`Done. Created ${created} file(s).`);
}

await main();
