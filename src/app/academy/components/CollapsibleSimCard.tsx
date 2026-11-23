"use client";

import React, { useState } from "react";

type Props = {
  title?: string;
  simType?: string;
  preset?: string;
  mode?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
};

function getSimMeta(simType?: string, preset?: string, mode?: string, customTitle?: string) {
  if (customTitle) {
    return {
      title: customTitle,
      subtitle: "Dynamic visual modeling & interactive controls",
      badge: "Interactive Lab",
    };
  }

  if (simType === "reducible-quadratic" || simType === "reducible-quadratic-sim" || simType === "quadratic-reducible") {
    return {
      title: "Equation Balance Scale & Solution Verifier",
      subtitle: "Interactive LHS vs RHS balance scale, root intersections & extraneous root diagnostics",
      badge: "Algebraic Lab",
    };
  }

  if (simType === "word-problem" || simType === "quadratic-word-problem" || simType === "word-problem-sim") {
    if (preset === "q2-sheep") {
      return {
        title: "Farmer's Sheep Budget & Volume Tradeoff",
        subtitle: "Interactive paddock, purse balance & rate per sheep curve",
        badge: "Economics Lab",
      };
    }
    if (preset === "q3-eggs") {
      return {
        title: "Egg Merchant Stock & Rate per Dozen",
        subtitle: "Crate stacks, discount tradeoff & revenue hyperbola",
        badge: "Economics Lab",
      };
    }
    if (preset === "q4-cyclist") {
      return {
        title: "Cyclist 48 km Split-Track Race Animation",
        subtitle: "Dual-track race with live speedometer and finish line clocks",
        badge: "Kinematics Lab",
      };
    }
    if (preset === "q5-work") {
      return {
        title: "Work Rate & Shared Productivity Pipeline",
        subtitle: "Individual daily progress bars vs combined 12-day completion",
        badge: "Productivity Lab",
      };
    }
    return {
      title: "Real-World Quadratic Modeling Lab",
      subtitle: "Dynamic visual modeling, physical balances & exact algebraic roots",
      badge: "Applied Math Lab",
    };
  }

  if (
    simType === "seismometer" ||
    simType === "inertial-seismometer" ||
    simType === "seismometer-response"
  ) {
    return {
      title: "Inertial Seismometer & Earthquake Waveform Lab",
      subtitle: "Interactive Runge-Kutta numerical integration, bedrock vs. inertial mass displacement, and damping regimes",
      badge: "Geophysics Lab",
    };
  }

  if (simType === "braking-distance" || simType === "braking-sim" || simType === "car-braking") {
    return {
      title: "Vehicle Kinematics & Braking Runway Simulation",
      subtitle: "Interactive car deceleration track with 50m barrier and safe speed zone",
      badge: "Kinematics Lab",
    };
  }

  if (simType === "rocket-trajectory" || simType === "rocket-sim" || simType === "rocket-flight") {
    return {
      title: "Rocket Atmospheric Launch & 40m Flight Window",
      subtitle: "Animated liftoff, apex summit & target altitude flight window",
      badge: "Flight Lab",
    };
  }

  if (mode === "building-tree") {
    return {
      title: "Real-Life Model: Building vs. Growing Tree",
      subtitle: "Dynamic month slider, overtaking point & height comparison",
      badge: "Real-Life Simulator",
    };
  }
  if (simType === "radioactive-decay" || mode === "half-life") {
    return {
      title: "Radioactive Half-Life & Exponential Decay Animation",
      subtitle: "Watch 200g decay into 25g across 6 years with live atom chamber and graphical projection",
      badge: "Nuclear Decay Lab",
    };
  }
  if (
    simType === "matrix-multiplication-lab" ||
    simType === "matrix-mult" ||
    simType === "matrix-multiplication"
  ) {
    if (preset === "q1-i") {
      return {
        title: "Matrix Identity Left-Multiplication (I₃ A = A)",
        subtitle: "Interactive Kronecker Delta scanner filtering target elements",
        badge: "Matrix Lab",
      };
    }
    if (preset === "q1-ii") {
      return {
        title: "Matrix Identity Right-Multiplication (A I₃ = A)",
        subtitle: "Interactive Kronecker Delta scanner filtering target elements",
        badge: "Matrix Lab",
      };
    }
    if (preset === "q3-i") {
      return {
        title: "Complex Matrix Associativity: (AB)C = A(BC)",
        subtitle: "Verify multi-path algebraic equivalence under complex arithmetic (i² = -1)",
        badge: "Complex Matrix Lab",
      };
    }
    if (preset === "q3-ii") {
      return {
        title: "Complex Matrix Distributivity: A(B + C) = AB + AC",
        subtitle: "Verify distributive expansion with complex arithmetic",
        badge: "Complex Matrix Lab",
      };
    }
    return {
      title: "Matrix Multiplication & Properties Lab",
      subtitle: "Interactive row-column dot products, identity filtering & complex algebra",
      badge: "Matrix Lab",
    };
  }

  if (
    simType === "matrix-arithmetic-grid" ||
    simType === "matrix-arithmetic" ||
    simType === "matrix-transpose"
  ) {
    if (preset?.startsWith("q2")) {
      return {
        title: "Matrix Subtraction & Grouping Visualizer",
        subtitle: "Element-by-element subtraction grid & non-associativity inspection",
        badge: "Matrix Arithmetic",
      };
    }
    return {
      title: "Matrix Transpose, Symmetry & Gram Products",
      subtitle: "3D diagonal flip reflection, symmetric/skew-symmetric decomposition & involution",
      badge: "Matrix Geometry",
    };
  }

  if (
    simType === "matrix-commutator-geometry" ||
    simType === "matrix-commutator" ||
    simType === "matrix-geometry"
  ) {
    return {
      title: "Matrix Non-Commutativity & Transformation Plane",
      subtitle: "2D coordinate transformation canvas & commutator [A, B] ≠ O inspector",
      badge: "Transformation Lab",
    };
  }

  if (
    simType === "matrix-polynomial-algebra" ||
    simType === "matrix-polynomial" ||
    simType === "matrix-algebra"
  ) {
    if (preset === "q6") {
      return {
        title: "Matrix Polynomial Accumulator: X = A² - 5A + 4I",
        subtitle: "Stage-by-stage linear combination with interactive cell inspector",
        badge: "Polynomial Lab",
      };
    }
    return {
      title: "Matrix Idempotency & Associative Proof Engine",
      subtitle: "Formal algebraic proof flowchart & live numerical projection verification",
      badge: "Proof Lab",
    };
  }

  if (
    simType === "matrix-row-operations-inverse-lab" ||
    simType === "matrix-row-inverse" ||
    simType === "matrix-row-operations" ||
    simType === "matrix-gauss-jordan"
  ) {
    return {
      title: "Matrix Inversion & 3D Space Un-Warping Visualizer",
      subtitle: "Interactive 3D geometry morphing, basis vector un-shearing & Gauss-Jordan elimination",
      badge: "Inversion Lab",
    };
  }

  if (simType === "intersection-graph" && (preset?.startsWith("q1-") || mode === "axes")) {
    return {
      title: "Interactive Coordinate Axes & Intercepts",
      subtitle: "Hover over the grid to trace coordinates and key axis intercepts",
      badge: "Graphing Lab",
    };
  }
  if (simType === "intersection-graph" && (preset?.startsWith("q2-") || mode === "lines" || mode === "parabola")) {
    return {
      title: "Simultaneous Curves & Intersection Graph",
      subtitle: "Inspect intersection coordinates, contact tangency & value tables",
      badge: "Intersection Lab",
    };
  }
  if (simType === "root-function-graph" || (simType === "intersection-graph" && preset?.startsWith("q3-"))) {
    return {
      title: "Radical Function Curve & Coordinate Table",
      subtitle: "Examine domain boundaries, radical curvature & inflection points",
      badge: "Radical Grapher",
    };
  }
  if (simType === "difference-quotient") {
    return {
      title: "Rate of Change & Difference Quotient Lab",
      subtitle: "Drag base point a and step size h to see secant rotate to tangent",
      badge: "Calculus Lab",
    };
  }
  if (simType === "function-bijectivity") {
    return {
      title: "Horizontal Line Test & Bijectivity Probe",
      subtitle: "Drag test line y = k across co-domain to verify 1-to-1 and onto",
      badge: "Bijectivity Lab",
    };
  }
  if (simType === "domain-range-number-line") {
    return {
      title: "Real Number Line & Domain/Range Projection",
      subtitle: "Slider-controlled input tracking valid domain and range intervals",
      badge: "Number Line Lab",
    };
  }

  return {
    title: "Interactive Graphical Simulator",
    subtitle: "Explore key coordinates, dynamic visual behavior & controls",
    badge: "Interactive Lab",
  };
}

export default function CollapsibleSimCard({
  title,
  simType,
  preset,
  mode,
  defaultOpen = true,
  children,
}: Props) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const meta = getSimMeta(simType, preset, mode, title);

  return (
    <div className="not-prose my-5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all hover:border-slate-300">
      {/* Collapsible Header Banner */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-4.5 transition-colors ${
          isOpen
            ? "border-b border-slate-100 bg-slate-50/70"
            : "bg-gradient-to-r from-teal-50/40 via-white to-slate-50/60 hover:bg-slate-50/80 cursor-pointer"
        }`}
        onClick={() => {
          if (!isOpen) setIsOpen(true);
        }}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-teal-200/70 text-[#00A890] shadow-2xs">
            <span className="material-symbols-outlined text-[20px]">
              {isOpen ? "polyline" : "show_chart"}
            </span>
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
                {meta.badge}
              </span>
              <span className="text-slate-300 text-xs">•</span>
              <span className="text-[11px] font-mono text-slate-500">
                {isOpen ? "Interactive" : "Click to Expand"}
              </span>
            </div>
            <h4 className="text-sm sm:text-[15px] font-bold text-[#0F172A] leading-snug">
              {meta.title}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Action Toggle Button */}
        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen((prev) => !prev);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs ${
              isOpen
                ? "bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900 border border-slate-200"
                : "bg-[#0F172A] text-white hover:bg-[#1E293B]"
            }`}
            aria-expanded={isOpen}
          >
            <span
              className={`material-symbols-outlined text-[17px] ${
                isOpen ? "text-slate-500" : "text-[#00D2B4]"
              }`}
            >
              {isOpen ? "visibility_off" : "visibility"}
            </span>
            <span>{isOpen ? "Hide Interactive Graph" : "Show Interactive Graph"}</span>
            <span className="material-symbols-outlined text-sm">
              {isOpen ? "expand_less" : "expand_more"}
            </span>
          </button>
        </div>
      </div>

      {/* Expanded Simulator Body */}
      {isOpen && (
        <div className="p-3 sm:p-5 bg-white animate-in fade-in-50 duration-200">
          {children}
        </div>
      )}
    </div>
  );
}
