import "server-only";

export type StudyPack = {
  slug: string;
  title: string;
  summary: string;
  audience: string;
  sections: Array<{ heading: string; body: string }>;
};

export const STUDY_PACKS: StudyPack[] = [
  {
    slug: "fsc-physics-derivations",
    title: "FSc Physics Derivation Pack",
    summary:
      "Board-style derivations for motion, work-energy, electrostatics, and current electricity, written from first principles.",
    audience: "Class 11–12 FBISE / Punjab Boards",
    sections: [
      {
        heading: "Equations of motion from constant acceleration",
        body: "Start from a = (v − u) / t, so v = u + at. Displacement is the area under the v–t graph: s = ut + ½at². Eliminate t to obtain v² = u² + 2as. Each identity is a rearrangement of the same constant-acceleration model, not a separate law.",
      },
      {
        heading: "Work-energy theorem",
        body: "For a constant net force, W = Fs and F = ma, so W = mas. Substitute as = (v² − u²) / 2 to get W = ½mv² − ½mu². The theorem says the net work equals the change in kinetic energy.",
      },
      {
        heading: "Coulomb to electric field",
        body: "The electric field of a point charge is the force per unit test charge: E = F / q0 = kQ / r². Superposition lets you add vector fields from several charges before computing the force on a new charge.",
      },
    ],
  },
  {
    slug: "math-for-ml-foundations",
    title: "Mathematics for ML Foundations Pack",
    summary:
      "Study notes connecting Class 9–12 matrices, calculus, and probability to tensors, gradients, and softmax.",
    audience: "AI / ML track learners",
    sections: [
      {
        heading: "Matrices as linear maps",
        body: "A matrix A multiplies a vector x to produce Ax. Columns of A are the images of the basis vectors. Neural network layers are affine maps y = Wx + b, which is Class 9 matrix multiplication plus a bias shift.",
      },
      {
        heading: "Gradient descent",
        body: "The gradient ∇L points in the direction of steepest increase. Updating θ ← θ − η∇L moves parameters toward lower loss. The learning rate η is the step size; too large a step overshoots the bowl.",
      },
      {
        heading: "Softmax and probability",
        body: "Softmax turns logits into a probability distribution: p_i = exp(z_i) / Σ_j exp(z_j). It is the multi-class generalization of the logistic function and sums to 1 by construction.",
      },
    ],
  },
];

export function getStudyPack(slug: string): StudyPack | undefined {
  return STUDY_PACKS.find((pack) => pack.slug === slug);
}

export function listStudyPackSummaries() {
  return STUDY_PACKS.map(({ slug, title, summary, audience }) => ({
    slug,
    title,
    summary,
    audience,
  }));
}
