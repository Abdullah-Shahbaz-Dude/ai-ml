// Only the Physics chapters included in this reviewed release candidate get
// the new generic guided reader or newly expanded chapter-question routes.
// Other chapters and subjects keep their existing reader/routes.
const releasePhysicsModules: Record<string, ReadonlySet<string>> = {
  "9th": new Set(["physical-quantities-and-measurements","turning-effects-of-force","mechanical-properties-of-matter","thermal-properties-of-matter","magnetism","nature-of-science"]),
  "10th": new Set(["thermal-physics","transfer-of-thermal-energy","waves","sound","light","electrostatics","electricity","electromagnetism","electromagnetic-induction-and-em-waves","electronics","atomic-and-nuclear-physics","space-and-environment"]),
  "11th": new Set(["measurements","circular-and-rotational-motion","solids-and-fluid-dynamics","heat-and-thermodynamics","waves-and-vibrations","physical-optics-and-gravitational-waves","electrostatics-and-current-electricity","electromagnetism","special-theory-of-relativity","nuclear-and-particle-physics"]),
  "12th": new Set(["thermal-physics","simple-harmonic-motion","physical-optics","electrostatics","alternating-current","quantum-physics","nuclear-and-particle-physics","medical-physics","space-and-environment"]),
};

export function isNationalBoardReader(grade: string, subject: string, module: string) {
  return subject === "physics" &&
    !!releasePhysicsModules[grade]?.has(module.replace(/^\d+-/, ""));
}
