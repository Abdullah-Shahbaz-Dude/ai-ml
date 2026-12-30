// Only reviewed release chapters get the generic guided reader or expanded
// chapter-question routes.
// Other chapters and subjects keep their existing reader/routes.
const releasePhysicsModules: Record<string, ReadonlySet<string>> = {
  "9th": new Set(["physical-quantities-and-measurements","kinematics","dynamics","turning-effects-of-force","work-energy-and-power","mechanical-properties-of-matter","thermal-properties-of-matter","magnetism","nature-of-science"]),
  "10th": new Set(["thermal-physics","transfer-of-thermal-energy","waves","sound","light","electrostatics","electricity","electromagnetism","electromagnetic-induction-and-em-waves","electronics","atomic-and-nuclear-physics","space-and-environment"]),
  "11th": new Set(["measurements","force-and-motion","circular-and-rotational-motion","work-energy-and-power","solids-and-fluid-dynamics","heat-and-thermodynamics","waves-and-vibrations","physical-optics-and-gravitational-waves","electrostatics-and-current-electricity","electromagnetism","special-theory-of-relativity","nuclear-and-particle-physics"]),
  "12th": new Set(["thermal-physics","simple-harmonic-motion","physical-optics","electrostatics","alternating-current","quantum-physics","nuclear-and-particle-physics","medical-physics","space-and-environment"]),
};

// The separately reviewed Class 12 Mathematics book remains enabled.
const releaseMath9Modules = new Set([
  "number-systems", "logarithms-and-scientific-notation", "sets-and-functions", "factorization", "linear-equations-and-inequalities", "trigonometry", "coordinate-geometry", "mathematical-reasoning", "similarity-and-mensuration", "graphs-of-functions", "construction-and-loci", "statistics", "probability",
]);

const releaseMath10Modules = new Set([
  "complex-numbers", "quadratic-equations", "matrices", "functions", "rational-expressions", "vectors", "trigonometry", "circles", "circle-theorems-and-mensuration", "constructions", "statistics", "probability",
]);

const releaseMath11Modules = new Set([
  "complex-numbers", "functions-and-graphs", "theory-of-quadratic-functions", "matrices-and-determinants", "sequences-and-series", "permutations-and-combinations", "mathematical-inductions-and-binomial-theorem", "division-of-polynomials", "trigonometric-identities", "trigonometric-functions-and-their-graphs", "limit-and-continuity", "differentiation", "vectors-in-space",
]);

const releaseMath12Modules = new Set([
  "graphical-representation-of-functions", "further-differentiation",
  "integration", "differential-equations", "analytical-geometry", "conic-section",
  "kinematics", "numerical-method", "inverse-trigonometric-functions-and-their-graphs",
  "solution-of-trigonometric-equations", "vector-valued-functions-and-their-differentiations",
]);

const releaseComputerModules: Record<string, ReadonlySet<string>> = {
  "9th": new Set(["systems","number-systems","digital-systems-and-logic-design","system-troubleshooting","software-system","introduction-to-computer-networks","computational-thinking","web-development-with-html-css-and-javascript","data-science-and-data-gathering","emerging-technologies-in-computer-science","ethical-social-and-legal-concerns-in-computer-usage","entrepreneurship-in-digital-age"]),
  "12th": new Set(["computer-networks","computational-thinking-and-algorithms","object-oriented-programming-using-python","development-of-graphical-user-interface","code-testing-and-debugging","data-and-analysis","hypothesis-testing","applications-of-computer-science","cybersecurity-and-safe-digital-collaboration"]),
  "10th": new Set(["operating-systems","system-recovery","introduction-to-python","control-structures","introduction-to-data-science","introduction-to-ai-ml","applications-of-ai","digital-entrepreneurship"]),
  "11th": new Set(["introduction-to-software-development","python-programming","algorithms-and-problem-solving","computational-structures","data-analytics","emerging-technologies","legal-and-ethical-aspects-of-computing-system","online-research-and-digital-literacy","entrepreneurship-in-digital-age"]),
};

export function isNationalBoardReader(grade: string, subject: string, module: string) {
  const slug = module.replace(/^\d+-/, "");
  if (subject === "math" && grade === "9th") return releaseMath9Modules.has(slug);
  if (subject === "math" && grade === "10th") return releaseMath10Modules.has(slug);
  if (subject === "math" && grade === "11th") return releaseMath11Modules.has(slug);
  if (subject === "math" && grade === "12th") return releaseMath12Modules.has(slug);
  if (subject === "computer") return !!releaseComputerModules[grade]?.has(slug);
  return subject === "physics" && !!releasePhysicsModules[grade]?.has(slug);
}
