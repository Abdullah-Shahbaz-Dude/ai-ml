// Only the Physics chapters included in this reviewed release candidate get
// the new generic guided reader or newly expanded chapter-question routes.
// Other chapters and subjects keep their existing reader/routes.
const releasePhysicsModules: Record<string, ReadonlySet<string>> = {
  "9th": new Set(["physical-quantities-and-measurements","kinematics","dynamics","turning-effects-of-force","work-energy-and-power","mechanical-properties-of-matter","thermal-properties-of-matter","magnetism","nature-of-science"]),
  "10th": new Set(["thermal-physics","transfer-of-thermal-energy","waves","sound","light","electrostatics","electricity","electromagnetism","electromagnetic-induction-and-em-waves","electronics","atomic-and-nuclear-physics","space-and-environment"]),
  "11th": new Set(["measurements","force-and-motion","circular-and-rotational-motion","work-energy-and-power","solids-and-fluid-dynamics","heat-and-thermodynamics","waves-and-vibrations","physical-optics-and-gravitational-waves","electrostatics-and-current-electricity","electromagnetism","special-theory-of-relativity","nuclear-and-particle-physics"]),
  "12th": new Set(["thermal-physics","simple-harmonic-motion","physical-optics","electrostatics","alternating-current","quantum-physics","nuclear-and-particle-physics","medical-physics","space-and-environment"]),
};

// The separately reviewed Class 12 Mathematics book is the only additional
// non-Physics subject enabled in this release; all Physics chapters now use
// the reviewed reader.
const releaseMath12Modules = new Set([
  "graphical-representation-of-functions", "further-differentiation",
  "integration", "differential-equations", "analytical-geometry", "conic-section",
  "kinematics", "numerical-method", "inverse-trigonometric-functions-and-their-graphs",
  "solution-of-trigonometric-equations", "vector-valued-functions-and-their-differentiations",
]);

export function isNationalBoardReader(grade: string, subject: string, module: string) {
  const slug = module.replace(/^\d+-/, "");
  if (subject === "math" && grade === "12th") return releaseMath12Modules.has(slug);
  return subject === "physics" && !!releasePhysicsModules[grade]?.has(slug);
}
