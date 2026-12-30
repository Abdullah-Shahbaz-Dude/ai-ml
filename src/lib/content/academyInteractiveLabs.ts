/**
 * Simulations are opt-in by curriculum route, not inferred from lesson prose,
 * filenames, examples, or incidental keywords.
 */
export type AcademyLabContext = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
};

type Placement = { lab: string; section?: RegExp };
const placements: Record<string, Placement> = {
  "11th/physics/force-and-motion/2-6-projectile-motion": { lab: "KinematicsSimulator" },
  "11th/physics/force-and-motion/2-3-vector-multiplication": { lab: "VectorProjectionLab", section: /^scalar \(dot\) product$/i },
  "12th/physics/physical-optics/15-5-youngs-double-slit-experiment": { lab: "WaveOpticsLab" },
  "10th/physics/electromagnetic-induction-and-em-waves/18-4-deflection-of-electron-beam": { lab: "ElectromagnetismLab" },
  "11th/physics/electromagnetism/10-4-motion-of-a-charged-particle-in-a-magnetic-field": { lab: "ElectromagnetismLab" },
  "11th/physics/electromagnetism/10-5-velocity-selector": { lab: "ElectromagnetismLab" },
  "10th/physics/electronics/19-6-logic-gates": { lab: "LogicCircuitLab" },
  "9th/computer/digital-systems-and-logic-design/3-2-boolean-algebra-and-logic-gates": { lab: "LogicCircuitLab" },
  "12th/computer/computational-thinking-and-algorithms/2-5-truth-tables": { lab: "LogicCircuitLab" },
  "10th/math/complex-numbers/1-3-complex-numbers": { lab: "ArgandPlaneLab" },
  "11th/math/complex-numbers/1-1-complex-numbers": { lab: "ArgandPlaneLab", section: /^1\.1\.5 argand diagram$/i },
  "11th/math/vectors-in-space/14-2-dot-product": { lab: "VectorProjectionLab", section: /^(?:14\.2 )?dot or scalar product$/i },
  "11th/math/differentiation/13-1-tangent-and-derivative": { lab: "CalculusTangentLab", section: /^13\.1\.1 tangent to a curve at a point$/i },
  "12th/math/further-differentiation/2-7-equations-of-tangent-and-normal-lines": { lab: "CalculusTangentLab" },
  "12th/math/integration/3-6-definite-integrals-and-ftc": { lab: "RiemannIntegralLab" },
  "12th/math/integration/3-7-applications-of-definite-integrals": { lab: "RiemannIntegralLab" },
  "11th/math/matrices-and-determinants/4-4-determinants": { lab: "MatrixTransformLab" },
  "o-level/math/matrices-and-transformations/7-1-matrices-and-determinants": { lab: "MatrixTransformLab" },
  "ai-ml/linear-algebra/vectors/1-3-dot-product": { lab: "VectorProjectionLab" },
  "dsa/trees-and-graphs/trees/1-1-binary-trees-and-traversals": { lab: "BinaryTreeLab" },
};

export function resolveAcademyInteractiveLab(
  context: AcademyLabContext | undefined,
  title: string,
  sectionIndex: number,
): string | undefined {
  if (!context) return undefined;
  const moduleSlug = context.module.replace(/^\d+-/, "");
  const route = [context.grade, context.subject, moduleSlug, context.lesson].join("/");
  const placement = placements[route];
  if (!placement) return undefined;
  // One insertion in the relevant section; a whole-topic match uses its first section.
  return (placement.section ? placement.section.test(title.trim()) : sectionIndex === 0)
    ? placement.lab
    : undefined;
}
