import fs from "node:fs/promises";
import path from "node:path";

async function updateVideos() {
  const p = path.join(process.cwd(), "content/academy/videos/12th/math.json");
  const data = JSON.parse(await fs.readFile(p, "utf8"));
  
  const newVideos = { ...data.videos };
  
  const theoryMap = {
    "graphical-representation-of-functions": [
      ["1-1-graphical-representation-of-functions", "1.1 Graphical Representation of Functions"],
      ["1-2-algebraic-and-transcendental-functions", "1.2 Algebraic and Transcendental Functions"],
      ["1-3-graph-transformations", "1.3 Graph Transformations"],
      ["1-4-rational-functions-and-asymptotes", "1.4 Rational Functions and Asymptotes"],
      ["1-5-applications-of-functions", "1.5 Applications of Functions and Graph Modeling"]
    ],
    "further-differentiation": [
      ["2-1-derivatives-of-inverse-trigonometric-functions", "2.1 Derivatives of Inverse Trigonometric Functions"],
      ["2-2-exponential-and-logarithmic-differentiation", "2.2 Differentiation of Exponential and Logarithmic Functions"],
      ["2-3-implicit-differentiation", "2.3 Implicit Differentiation"],
      ["2-4-parametric-differentiation", "2.4 Parametric Differentiation"],
      ["2-5-higher-order-derivatives", "2.5 Higher Order Derivatives"],
      ["2-6-taylor-and-maclaurin-series", "2.6 Taylor and Maclaurin Series"],
      ["2-7-maxima-minima-and-optimization", "2.7 Maxima, Minima, and Optimization"]
    ],
    "integration": [
      ["3-1-indefinite-integrals", "3.1 Indefinite Integrals"],
      ["3-2-integration-by-substitution", "3.2 Integration by Substitution"],
      ["3-3-integrals-of-trigonometric-functions", "3.3 Trigonometric Integrals and Substitutions"],
      ["3-4-integration-by-parts", "3.4 Integration by Parts"],
      ["3-5-integration-by-partial-fractions", "3.5 Integration by Partial Fractions"],
      ["3-6-definite-integrals-and-ftc", "3.6 Definite Integrals and Fundamental Theorem of Calculus"],
      ["3-7-area-under-curve-and-between-curves", "3.7 Area Under and Between Curves"]
    ],
    "differential-equations": [
      ["4-1-differential-equations-order-and-degree", "4.1 Introduction to Differential Equations"],
      ["4-2-separable-differential-equations", "4.2 Separable Differential Equations"],
      ["4-3-homogeneous-equations-and-applications", "4.3 Homogeneous Differential Equations and Applications"]
    ],
    "analytical-geometry": [
      ["5-1-distance-ratio-and-collinearity", "5.1 Coordinate Systems and Distance Formula"],
      ["5-2-straight-lines-and-forms-of-equations", "5.2 Slope and Equations of Straight Lines"],
      ["5-3-angle-between-lines-and-distance-from-point", "5.3 Angle Between Lines and Perpendicular Distance"]
    ],
    "conic-section": [
      ["6-1-circle-equations-and-tangents", "6.1 The Circle"],
      ["6-2-parabola-focus-directrix-axis", "6.2 The Parabola"],
      ["6-3-ellipse-eccentricity-foci-vertices", "6.3 The Ellipse"],
      ["6-4-hyperbola-asymptotes-and-standard-equations", "6.4 The Hyperbola"],
      ["6-5-tangents-and-normals-to-conics", "6.5 Tangents and Normals to Conics"],
      ["6-6-applications-and-reflective-properties", "6.6 Applications and Reflective Properties of Conics"]
    ],
    "kinematics": [
      ["7-1-rectilinear-motion-velocity-and-acceleration", "7.1 Rectilinear Motion, Velocity, and Acceleration"]
    ],
    "numerical-method": [
      ["8-1-bisection-method", "8.1 Errors and The Bisection Method"],
      ["8-2-regula-falsi-method", "8.2 Regula-Falsi Method (False Position Method)"],
      ["8-3-newton-raphson-method", "8.3 Newton-Raphson Method"],
      ["8-4-numerical-integration-trapezoidal-and-simpson", "8.4 Numerical Integration"]
    ],
    "inverse-trigonometric-functions-and-their-graphs": [
      ["9-1-inverse-trig-domains-ranges-and-graphs", "9.1 Inverse Trigonometric Functions and Graphs"],
      ["9-2-addition-and-subtraction-formulas", "9.2 Addition and Subtraction Formulas for Inverse Trig"]
    ],
    "solution-of-trigonometric-equations": [
      ["10-1-trigonometric-equations-first-and-second-degree", "10.1 First and Second Degree Trigonometric Equations"],
      ["10-2-general-solutions-of-trigonometric-equations", "10.2 General Solutions of Trigonometric Equations"]
    ],
    "vector-valued-functions-and-their-differentiations": [
      ["11-1-vector-valued-functions-and-curves", "11.1 Vector-Valued Functions and Space Curves"],
      ["11-2-differentiation-and-integration-of-vector-functions", "11.2 Differentiation and Integration of Vector Functions"],
      ["11-3-tangent-velocity-acceleration-and-curvature", "11.3 Tangent Vectors, Velocity, Acceleration, and Curvature"]
    ]
  };

  for (const [modSlug, list] of Object.entries(theoryMap)) {
    for (const [slug, title] of list) {
      newVideos[`${modSlug}/${slug}`] = {
        youtubeId: "",
        title
      };
    }
  }

  data.videos = newVideos;
  await fs.writeFile(p, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log("Updated videos json with", Object.keys(newVideos).length, "entries");
}

updateVideos().catch(console.error);
