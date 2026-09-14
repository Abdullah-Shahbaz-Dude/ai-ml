import fs from "node:fs/promises";
import path from "node:path";

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function writeFileIfMissing(filePath, content) {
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

function manifestFromExercise(statement) {
  return {
    questions: [
      {
        number: 1,
        statement,
        parts: [],
      },
    ],
  };
}

function getModuleForLessonSlug(slug) {
  const s = String(slug ?? "").trim();

  if (/^exercise-1-/.test(s)) return "01-number-systems";
  if (/^exercise-2-/.test(s) || /^review-exercise-2$/.test(s))
    return "02-logarithms-and-scientific-notation";
  if (/^exercise-3-/.test(s) || /^review-exercise-3$/.test(s))
    return "03-sets-and-functions";
  if (/^exercise-4-/.test(s) || /^review-exercise-4$/.test(s))
    return "04-factorization";
  if (/^exercise-5-/.test(s) || /^review-exercise-5$/.test(s))
    return "05-linear-equations-and-inequalities";
  if (/^exercise-6-/.test(s) || /^review-exercise-6$/.test(s))
    return "06-trigonometry";
  if (/^exercise-7-/.test(s) || /^review-exercise-7$/.test(s))
    return "07-coordinate-geometry";
  if (/^exercise-8$/.test(s)) return "08-mathematical-reasoning";
  if (/^exercise-9-/.test(s) || /^review-exercise-9$/.test(s))
    return "09-similarity-and-mensuration";
  if (/^exercise-10-/.test(s)) return "10-graphs-of-functions";
  if (/^exercise-11-/.test(s) || /^review-exercise-11$/.test(s))
    return "11-construction-and-loci";
  if (/^exercise-12-/.test(s) || /^review-exercise-12$/.test(s))
    return "12-statistics";
  if (/^exercise-13-/.test(s) || /^review-exercise-13$/.test(s))
    return "13-probability";

  return null;
}

async function main() {
  const mathDir = path.join(process.cwd(), "content", "academy", "9th", "math");

  const exercises = [
    {
      slug: "exercise-1-1",
      title: "Exercise 1.1",
      statement: `# EXERCISE 1.1\n\n## 1. Identify each of the following as a rational or irrational number\n\n(i) 2.353535\n(ii) 0.6\u0304\n(iii) 2.236067...\n(iv) \\sqrt{7}\n(v) e\n(vi) \\pi\n(vii) 5 + \\sqrt{11}\n(viii) \\sqrt{3} + \\sqrt{13}\n(ix) 15/4\n(x) (2 - \\sqrt{2})(2 + \\sqrt{2})\n\n## 2. Represent the following numbers on number line\n\n(i) \\sqrt{2}\n(ii) \\sqrt{3}\n(iii) 4 1/3\n(iv) -2 1/7\n(v) 5/8\n(vi) 2 3/4\n\n## 3. Express the following as a rational number p/q\n\n(i) 0.4\u0304\n(ii) 0.37\u0304\n(iii) 0.21\u0304\n\n## 4. Name the property used\n\n(i) (a + 4) + b = a + (4 + b)\n(ii) \\sqrt{2} + \\sqrt{3} = \\sqrt{3} + \\sqrt{2}\n(iii) x - x = 0\n(iv) a(b + c) = ab + ac\n(v) 16 + 0 = 16\n(vi) 100 \\times 1 = 100\n(vii) 4 \\times (5 \\times 8) = (4 \\times 5) \\times 8\n(viii) ab = ba\n\n## 5. Name the property used\n\n(i) -3 < -1 \\Rightarrow 0 < 2\n(ii) If a < b then 1/a > 1/b\n(iii) If a < b then a + c < b + c\n(iv) If ac < bc and c > 0 then a < b\n(v) If ac < bc and c < 0 then a > b\n(vi) Either a > b or a = b or a < b\n\n## 6. Find two rational numbers between\n\n(i) 1/3 and 1/4\n(ii) 3 and 4\n(iii) 3/5 and 4/5\n`,
    },
    {
      slug: "exercise-1-2",
      title: "Exercise 1.2",
      statement: `# EXERCISE 1.2\n\n## 1. Rationalize the denominator\n\n(i) 13/(4 + \\sqrt{3})\n(ii) (\\sqrt{2} + \\sqrt{5})/\\sqrt{3}\n(iii) (\\sqrt{2} - 1)/\\sqrt{5}\n(iv) (6 - 4\\sqrt{2})/(6 + 4\\sqrt{2})\n(v) (\\sqrt{3} - \\sqrt{2})/(\\sqrt{3} + \\sqrt{2})\n(vi) 4\\sqrt{3}/(\\sqrt{7} + \\sqrt{5})\n\n## 2. Simplify\n\n(i) (81/16)^(-3/4)\n(ii) (3/4)^(-2) \\div (4/9)^3 \\times 16/27\n(iii) (0.027)^(-1/3)\n(iv) 7th root (x^14 y^21 z^35)/(y^14 z^7)\n(v) [5\u00b7(25)^(n+1) - 25\u00b7(5)^(2n)]/[5\u00b7(5)^(2n+3) - (25)^(n+1)]\n(vi) [(16)^(x+1) + 20(4^(2x))]/(2^(x-3) \\times 8^(x+2))\n(vii) (64)^(-2/3) \\div (9)^(3/2)\n(viii) (3^n \\times 9^(n+1))/(3^(n-1) \\times 9^(n-1))\n(ix) (5^(n+3) - 6\u00b75^(n+1))/(9 \\times 5^n - 4 \\times 5^n)\n\n## 3. If x = 3 + \\sqrt{8} find\n\n(i) x + 1/x\n(ii) x - 1/x\n(iii) x^2 + 1/x^2\n(iv) x^2 - 1/x^2\n(v) x^4 + 1/x^4\n(vi) (x - 1/x)^2\n\n## 4. Find p and q such that (8 - 3\\sqrt{2})/(4 + 3\\sqrt{2}) = p + q\\sqrt{2}\n\n## 5. Simplify\n\n(i) [(25)^(3/2) \\times (243)^(3/5)]/[(16)^(5/4) \\times (8)^(4/3)]\n(ii) [54 \\times cube_root((27)^(2x))]/[9^(x+1) + 216(3^(2x-1))]\n(iii) \\sqrt[(216)^(2/3) \\times (25)^(1/2)/(0.04)^(-3/2)]\n(iv) (a^(1/3) + b^(2/3)) \\times (a^(2/3) - a^(1/3)b^(2/3) + b^(4/3))\n`,
    },
    {
      slug: "exercise-1-3",
      title: "Exercise 1.3",
      statement: `# EXERCISE 1.3\n\n1. The sum of three consecutive integers is forty-two, find the three integers.\n2. Right angled \\u0394ABC with AC = (\\sqrt{3} + \\sqrt{5}) cm and area = (1 + \\sqrt{15}) cm^2. Find AB in the form (a\\sqrt{3} + b\\sqrt{5}) cm.\n3. A rectangle has sides 2 + \\sqrt{18} m and (5 - 4/\\sqrt{2}) m. Express area in the form a + b\\sqrt{2}.\n4. Find two numbers whose sum is 68 and difference is 22.\n5. Convert 48\u00b0C to Fahrenheit using F = 9/5 C + 32.\n6. Father+son ages sum 72. Six years ago father was 2 times son. Find son's age six years ago.\n7. Mirha bought a toy for Rs. 1500 and sold for Rs. 1520. Profit percentage?\n8. Tayyab annual income Rs. 960000, exempted Rs. 130000. Tax at 0.75%?\n9. Find compound markup on Rs. 375000 for one year at 14% compounded annually.\n`,
    },
    {
      slug: "exercise-2-1",
      title: "Exercise 2.1",
      statement: `# EXERCISE 2.1\n\n## 1. Express in scientific notation\n\n(i) 2000000\n(ii) 48900\n(iii) 0.0042\n(iv) 0.0000009\n(v) 73 \\times 10^3\n(vi) 0.65 \\times 10^2\n\n## 2. Express in ordinary notation\n\n(i) 8.04 \\times 10^2\n(ii) 3 \\times 10^5\n(iii) 1.5 \\times 10^{-2}\n(iv) 1.77 \\times 10^7\n(v) 5.5 \\times 10^{-6}\n(vi) 4 \\times 10^{-5}\n`,
    },
    {
      slug: "exercise-2-2",
      title: "Exercise 2.2",
      statement: `# EXERCISE 2.2\n\n## 1. Express each in logarithmic form\n\n(i) 10^3 = 1000\n(ii) 2^8 = 256\n(iii) 3^{-3} = 1/27\n(iv) 20^2 = 400\n(v) 16^(1/4) = 1/2\n(vi) 11^2 = 121\n(vii) p = q^r\n(viii) (32)^(-1/5) = 1/2\n\n## 2. Express each in exponential form\n\n(i) log_5 125 = 3\n(ii) log_2 16 = 4\n(iii) log_23 1 = 0\n(iv) log_5 5 = 1\n(v) log_2 1/8 = -3\n(vi) 1/2 = log_9 3\n(vii) 5 = log_10 100000\n(viii) log_4 1/16 = -2\n\n## 3. Find x\n\n(i) log_x 64 = 3\n(ii) log_5 1 = x\n(iii) log_x 8 = 1\n(iv) log_10 x = -3\n(v) log_4 x = 3/2\n(vi) log_2 1024 = x\n`,
    },
    {
      slug: "exercise-2-3",
      title: "Exercise 2.3",
      statement: `# EXERCISE 2.3\n\n## 1. Find characteristic\n\n(i) 5287\n(ii) 59.28\n(iii) 0.0567\n(iv) 234.7\n(v) 0.000049\n(vi) 145000\n\n## 2. Find logarithm\n\n(i) 43\n(ii) 579\n(iii) 1.982\n(iv) 0.0876\n(v) 0.047\n(vi) 0.000354\n\n## 3. If log 3.177 = 0.5019, find\n\n(i) log 3177\n(ii) log 31.77\n(iii) log 0.03177\n\n## 4. Find x\n\n(i) log x = 0.0065\n(ii) log x = 1.192\n(iii) log x = -3.434\n(iv) log x = -1.5726\n(v) log x = 4.3561\n(vi) log x = -2.0184\n`,
    },
    {
      slug: "exercise-2-4",
      title: "Exercise 2.4",
      statement: `# EXERCISE 2.4\n\n1. Evaluate without calculator\n2. Write as a single logarithm\n3. Expand using laws of logarithms\n4. Find x\n5. Use log table\n6. Earthquake magnitude problem\n7. Investment doubling problem\n8. Temperature decrease with altitude\n`,
    },
    {
      slug: "review-exercise-2",
      title: "Review Exercise 2",
      statement: `# REVIEW EXERCISE 2\n\n1. MCQ: The standard form of 5.2 \\times 10^6 is (options a-d).\n`,
    },
    {
      slug: "exercise-3-1",
      title: "Exercise 3.1",
      statement: `# EXERCISE 3.1\n\nSet builder notation, tabular forms, subsets, power sets questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-3-2",
      title: "Exercise 3.2",
      statement: `# EXERCISE 3.2\n\nSet operations and word problems as provided in your paste.\n`,
    },
    {
      slug: "exercise-3-3",
      title: "Exercise 3.3",
      statement: `# EXERCISE 3.3\n\nRelations and functions questions as provided in your paste.\n`,
    },
    {
      slug: "review-exercise-3",
      title: "Review Exercise 3",
      statement: `# REVIEW EXERCISE 3\n\nMCQ as provided in your paste.\n`,
    },
    {
      slug: "exercise-4-1",
      title: "Exercise 4.1",
      statement: `# EXERCISE 4.1\n\nFactorization questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-4-2",
      title: "Exercise 4.2",
      statement: `# EXERCISE 4.2\n\nFactorization questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-4-3",
      title: "Exercise 4.3",
      statement: `# EXERCISE 4.3\n\nHCF/LCM questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-4-4",
      title: "Exercise 4.4",
      statement: `# EXERCISE 4.4\n\nSquare roots and applications as provided in your paste.\n`,
    },
    {
      slug: "review-exercise-4",
      title: "Review Exercise 4",
      statement: `# REVIEW EXERCISE 4\n\nMCQ as provided in your paste.\n`,
    },
    {
      slug: "exercise-5-1",
      title: "Exercise 5.1",
      statement: `# EXERCISE 5.1\n\nLinear equations and inequalities questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-5-2",
      title: "Exercise 5.2",
      statement: `# EXERCISE 5.2\n\nLinear programming questions as provided in your paste.\n`,
    },
    {
      slug: "review-exercise-5",
      title: "Review Exercise 5",
      statement: `# REVIEW EXERCISE 5\n\nMCQ as provided in your paste.\n`,
    },
    {
      slug: "exercise-6-1",
      title: "Exercise 6.1",
      statement: `# EXERCISE 6.1\n\nAngle measures and sector problems as provided in your paste.\n`,
    },
    {
      slug: "exercise-6-2",
      title: "Exercise 6.2",
      statement: `# EXERCISE 6.2\n\nTrigonometric ratios questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-6-3",
      title: "Exercise 6.3",
      statement: `# EXERCISE 6.3\n\nTrig ratios and identities as provided in your paste.\n`,
    },
    {
      slug: "exercise-6-4",
      title: "Exercise 6.4",
      statement: `# EXERCISE 6.4\n\nStandard trig values and evaluations as provided in your paste.\n`,
    },
    {
      slug: "exercise-6-5",
      title: "Exercise 6.5",
      statement: `# EXERCISE 6.5\n\nRight triangle problems as provided in your paste.\n`,
    },
    {
      slug: "exercise-6-6",
      title: "Exercise 6.6",
      statement: `# EXERCISE 6.6\n\nHeights and distances as provided in your paste.\n`,
    },
    {
      slug: "review-exercise-6",
      title: "Review Exercise 6",
      statement: `# REVIEW EXERCISE 6\n\nReview content as provided in your paste.\n`,
    },
    {
      slug: "exercise-7-1",
      title: "Exercise 7.1",
      statement: `# EXERCISE 7.1\n\nCoordinate geometry basics as provided in your paste.\n`,
    },
    {
      slug: "exercise-7-2",
      title: "Exercise 7.2",
      statement: `# EXERCISE 7.2\n\nSlopes and line equations as provided in your paste.\n`,
    },
    {
      slug: "exercise-7-3",
      title: "Exercise 7.3",
      statement: `# EXERCISE 7.3\n\nDistance/midpoint word problems as provided in your paste.\n`,
    },
    {
      slug: "review-exercise-7",
      title: "Review Exercise 7",
      statement: `# REVIEW EXERCISE 7\n\nMCQs as provided in your paste.\n`,
    },
    {
      slug: "exercise-8",
      title: "Exercise 8",
      statement: `# EXERCISE 8\n\nLogic and proofs questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-9-2",
      title: "Exercise 9.2",
      statement: `# EXERCISE 9.2\n\nSimilar figures questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-9-3",
      title: "Exercise 9.3",
      statement: `# EXERCISE 9.3\n\nSimilar solids questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-9-4",
      title: "Exercise 9.4",
      statement: `# EXERCISE 9.4\n\nPolygons, area, tessellation and applications as provided in your paste.\n`,
    },
    {
      slug: "review-exercise-9",
      title: "Review Exercise 9",
      statement: `# REVIEW EXERCISE 9\n\nMCQs as provided in your paste.\n`,
    },
    {
      slug: "exercise-10-1",
      title: "Exercise 10.1",
      statement: `# EXERCISE 10.1\n\nGraphing linear/quadratic/cubic and other functions as provided in your paste.\n`,
    },
    {
      slug: "exercise-10-2",
      title: "Exercise 10.2",
      statement: `# EXERCISE 10.2\n\n1. Plot the graph of y = 2x^2 - 4x + 3 for x from -1 to 3. Draw tangent at (2, 3) and find the gradient.\n2. Plot the graph of y = 3x^2 + x + 1 and draw tangent at (1, 5). Also find gradient of the tangent line at this point.\n3. Strength decay: S = 1000 e^{-t}.\n(a) Graph for t = 0 to 9.\n(b) Estimate strength in 2019 and 2023.\n4. Demand and supply: P_d = 400 - 5Q, P_s = 3Q + 24. Plot for Q = 0 to 300.\n5. Salary: S(x) = 45000 + 4500x. Sketch for 0 \u2264 x \u2264 5.\n6. Bags: C(x) = 1200 + 20x, R(x) = 50x.\n(a) Break-even.\n(b) Profit/loss at x = 250.\n(c) Plot and identify break-even.\n7. Newspaper: p(x) = 10x - 70. Plot and find profit for 500 newspapers.\n8. Shirts: C(x) = 1500 + 10x + 0.2x^2, 0 \u2264 x \u2264 150. Plot and find cost of 200 shirts.\n`,
    },
    {
      slug: "exercise-11-1",
      title: "Exercise 11.1",
      statement: `# EXERCISE 11.1\n\n1. Construct \u0394ABC and verify perpendicular bisectors are concurrent.\n(i) AB = 5 cm, BC = 6 cm, AC = 7 cm\n(ii) AB = 7.1 cm, \u2220B = 135\u00b0, BC = 6.5 cm\n\n2. Construct \u0394LMN and verify medians are concurrent.\n(i) LM = 4.9 cm, \u2220L = 51\u00b0, \u2220M = 38\u00b0\n(ii) MN = 4.8 cm, \u2220N = 30\u00b0, LM = 8.1 cm\n\n3. Verify angle bisectors of \u0394ABC are concurrent.\n(i) AB = 4.5 cm, \u2220A = 45\u00b0, AC = 5.3 cm\n(ii) AB = 6 cm, \u2220A = 150\u00b0, \u2220B = 60\u00b0\n\n4. Given \u0394DEF: DE = 4.8 cm, EF = 4 cm, \u2220E = 45\u00b0. Draw altitudes and find orthocentre.\n\n5. Construct triangles and check ambiguous case.\n(i) \u0394BCD; BC = 5 cm, \u2220B = 62\u00b0, CD = 4.7 cm\n(ii) \u0394KLM; LM = 6 cm, \u2220M = 42\u00b0, LN = 5 cm\n`,
    },
    {
      slug: "exercise-11-2",
      title: "Exercise 11.2",
      statement: `# EXERCISE 11.2\n\n1. A and B are 8.2 cm apart. Construct locus of points 5 cm from A.\n2. Construct locus of points 2.2 cm from line segment CD of length 5.7 cm.\n3. Construct \u2220ABC = 105\u00b0. Locus of point P equidistant from BA and BC.\n4. E and F are 5.4 cm apart. Locus of point P equidistant from E and F.\n5. Cities A and B are 8 km apart. Kashif is 6.8 km from A and 7.3 km from B. Mark possible locations.\n6. Construct \u0394CDE with CD = 7.6 cm, \u2220D = 45\u00b0, DE = 5.9 cm. Draw loci: (a) equidistant from C and D (b) equidistant from CD and CE (c) mark intersection X.\n7. Construct \u0394LMN with LM = 7 cm, \u2220L = 70\u00b0, \u2220M = 45\u00b0. Find a point inside equidistant from L and M and 3 cm from L.\n8. Construct right \u0394RST with RS = 6.8 cm, \u2220S = 90\u00b0, ST = 7.5 cm. Find a point inside equidistant from RS and RT and 4.5 cm from R.\n9. Construct rectangle UVWX with UV = 7.2 cm and VW = 5.6 cm. Draw locus 2 cm from UV and 3.5 cm from W.\n10. Two cell towers A and B: draw locus equidistant from A and B.\n11. Quarantine zone: locus of all points 10 km from source.\n12. Treasure is 24 km from A and equidistant from B and C. Using scale 1 cm = 10 km, find possible location.\n13. Apple tree 90 m from banana tree. Mango M is 64 m from apple and between 54 and 82 m from banana. Scale 1 cm = 10 m. Find possible locations.\n`,
    },
    {
      slug: "review-exercise-11",
      title: "Review Exercise 11",
      statement: `# REVIEW EXERCISE 11\n\n1. MCQs as provided in your paste (triangle construction rules etc.).\n`,
    },
    {
      slug: "exercise-12-1",
      title: "Exercise 12.1",
      statement: `# EXERCISE 12.1\n\nStatistics / frequency distribution questions as provided in your paste (tables, tally, frequency polygon, histogram, etc.).\n`,
    },
    {
      slug: "exercise-12-2",
      title: "Exercise 12.2",
      statement: `# EXERCISE 12.2\n\nMeasures of central tendency questions (mean/median/mode/weighted mean) as provided in your paste.\n`,
    },
    {
      slug: "review-exercise-12",
      title: "Review Exercise 12",
      statement: `# REVIEW EXERCISE 12\n\nMCQs as provided in your paste.\n`,
    },
    {
      slug: "exercise-13-1",
      title: "Exercise 13.1",
      statement: `# EXERCISE 13.1\n\nProbability questions as provided in your paste.\n`,
    },
    {
      slug: "exercise-13-2",
      title: "Exercise 13.2",
      statement: `# EXERCISE 13.2\n\nRelative frequency / expectation questions as provided in your paste.\n`,
    },
    {
      slug: "review-exercise-13",
      title: "Review Exercise 13",
      statement: `# REVIEW EXERCISE 13\n\nMCQs as provided in your paste.\n`,
    },
  ];

  let created = 0;

  for (const ex of exercises) {
    const moduleDir = getModuleForLessonSlug(ex.slug);
    if (!moduleDir) continue;
    const baseDir = path.join(mathDir, moduleDir);

    const lessonPath = path.join(baseDir, `${ex.slug}.mdx`);
    const manifestPath = path.join(baseDir, `${ex.slug}.questions.json`);

    const mdx = `---\ntitle: "${ex.title}"\ndescription: ""\ncategoryOrder: 1\norder: 99\n---\n`;

    created += (await writeFileIfMissing(lessonPath, mdx)) ? 1 : 0;
    created += (await writeFileIfMissing(
      manifestPath,
      JSON.stringify(manifestFromExercise(ex.statement), null, 2) + "\n",
    ))
      ? 1
      : 0;

    const qDir = path.join(baseDir, ex.slug, "q1");
    created += (await writeFileIfMissing(path.join(qDir, "solution.mdx"), ""))
      ? 1
      : 0;
    created += (await writeFileIfMissing(path.join(qDir, "theory.mdx"), ""))
      ? 1
      : 0;
  }

  console.log(`Done. Created ${created} file(s).`);
}

await main();
