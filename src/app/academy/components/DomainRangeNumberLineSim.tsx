"use client";

import { useState, useEffect } from "react";

export type Q4PartPreset =
  | "part-i"
  | "part-ii"
  | "part-iii"
  | "part-iv"
  | "part-v"
  | "q7-part-i"
  | "q8-part-i"
  | "ex2"
  | "ex3"
  | "ex4";

type Props = {
  initialX?: number;
  preset?: Q4PartPreset;
};

interface PresetConfig {
  title: string;
  funcFormula: string;
  funcDescription: string;
  domainBadge: string;
  rangeBadge: string;
  defaultX: number;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  presets: number[];
  lineMin: number;
  lineMax: number;
  ticks: number[];
  domainCondition: (x: number) => { isValid: boolean; reason?: string };
  calculateY: (x: number) => number | null;
  getFeedback: (x: number, y: number | null) => {
    type: string;
    title: string;
    text: string;
    col: string;
  };
  domainType: "infinite" | "right-ray" | "punctured" | "two-rays" | "double-punctured";
  domainBound?: number;
  domainBound2?: number;
  rangeType: "infinite" | "right-ray" | "left-ray" | "punctured";
  rangeBound?: number;
  graphBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
}

const PRESET_CONFIGS: Record<Q4PartPreset, PresetConfig> = {
  "part-i": {
    title: "g(x) = 5 - x",
    funcFormula: "g(x) = 5 - x",
    funcDescription: "Continuous linear polynomial extending infinitely in both directions without restriction.",
    domainBadge: "D = ℝ = (-∞, ∞)",
    rangeBadge: "R = ℝ = (-∞, ∞)",
    defaultX: 0,
    sliderMin: -15,
    sliderMax: 15,
    sliderStep: 1,
    presets: [-100, -10, -5, 0, 2, 5, 10, 100],
    lineMin: -15,
    lineMax: 15,
    ticks: [-15, -10, -5, 0, 5, 10, 15],
    domainCondition: () => ({ isValid: true }),
    calculateY: (x) => 5 - x,
    getFeedback: (x, y) => {
      if (x > 50) {
        return {
          type: "pos-inf",
          title: "Approaching +∞ in Domain",
          text: `As x → +∞ (e.g. x = ${x}), the output g(x) = 5 - (${x}) = ${y} drops indefinitely toward -∞.`,
          col: "text-rose-700 bg-rose-50 border-rose-200",
        };
      }
      if (x < -50) {
        return {
          type: "neg-inf",
          title: "Approaching -∞ in Domain",
          text: `As x → -∞ (e.g. x = ${x}), subtracting a negative yields g(x) = 5 - (${x}) = +${y}, growing indefinitely toward +∞.`,
          col: "text-emerald-700 bg-emerald-50 border-emerald-200",
        };
      }
      if (x === 0) {
        return {
          type: "y-intercept",
          title: "Y-Intercept (x = 0)",
          text: `At x = 0, g(0) = 5 - 0 = 5. On the graph, this is the y-intercept (0, 5).`,
          col: "text-teal-700 bg-teal-50 border-teal-200",
        };
      }
      if (x === 5) {
        return {
          type: "x-intercept",
          title: "X-Intercept (g(x) = 0)",
          text: `Setting 5 - x = 0 yields x = 5. On the graph, this is the x-intercept (5, 0).`,
          col: "text-blue-700 bg-blue-50 border-blue-200",
        };
      }
      return {
        type: "valid",
        title: "Valid Real Mapping",
        text: `Input x = ${x} yields real output g(${x}) = ${y}. No division by zero and no square roots of negative numbers.`,
        col: "text-slate-700 bg-slate-50 border-slate-200",
      };
    },
    domainType: "infinite",
    rangeType: "infinite",
    graphBounds: { minX: -8, maxX: 12, minY: -8, maxY: 12 },
  },

  "part-ii": {
    title: "g(x) = √(x + 2)",
    funcFormula: "g(x) = √(x + 2)",
    funcDescription: "Square root radical function defined only when the radicand x + 2 ≥ 0 (i.e. x ≥ -2).",
    domainBadge: "D = [-2, ∞)",
    rangeBadge: "R = [0, ∞)",
    defaultX: 2,
    sliderMin: -5,
    sliderMax: 15,
    sliderStep: 0.5,
    presets: [-3, -2, -1, 0, 2, 7, 14, 23],
    lineMin: -5,
    lineMax: 15,
    ticks: [-5, -2, 0, 2, 5, 7, 10, 15],
    domainCondition: (x) => ({
      isValid: x >= -2,
      reason: x < -2 ? `x = ${x} gives √(${x + 2}) = √(${x + 2}) which is not a real number!` : undefined,
    }),
    calculateY: (x) => (x >= -2 ? Math.round(Math.sqrt(x + 2) * 1000) / 1000 : null),
    getFeedback: (x, y) => {
      if (x < -2) {
        return {
          type: "invalid",
          title: "Undefined in Real Numbers (x < -2)",
          text: `For x = ${x}, the radicand is ${x} + 2 = ${x + 2} < 0. In the real number system ℝ, square roots of negative numbers do not exist. Hence, x = ${x} is strictly excluded from the domain!`,
          col: "text-rose-700 bg-rose-50 border-rose-200",
        };
      }
      if (x === -2) {
        return {
          type: "boundary",
          title: "Domain Boundary & Minimum (x = -2)",
          text: `At the starting threshold x = -2: g(-2) = √(-2 + 2) = √0 = 0. This is the minimum possible output value, confirming Range starts at 0!`,
          col: "text-emerald-700 bg-emerald-50 border-emerald-200",
        };
      }
      if (x === 2) {
        return {
          type: "integer-pt",
          title: "Clean Real Root: g(2) = 2",
          text: `Input x = 2 gives g(2) = √(2 + 2) = √4 = 2. Notice that the principal square root symbol '√' always denotes the non-negative square root.`,
          col: "text-teal-700 bg-teal-50 border-teal-200",
        };
      }
      if (x === 7) {
        return {
          type: "integer-pt",
          title: "Clean Real Root: g(7) = 3",
          text: `Input x = 7 gives g(7) = √(7 + 2) = √9 = 3.`,
          col: "text-blue-700 bg-blue-50 border-blue-200",
        };
      }
      return {
        type: "valid",
        title: "Valid Non-Negative Mapping",
        text: `Input x = ${x} gives real output g(${x}) = √(${x + 2}) ≈ ${y} ≥ 0. The output is always non-negative.`,
        col: "text-slate-700 bg-slate-50 border-slate-200",
      };
    },
    domainType: "right-ray",
    domainBound: -2,
    rangeType: "right-ray",
    rangeBound: 0,
    graphBounds: { minX: -4, maxX: 12, minY: -2, maxY: 6 },
  },

  "part-iii": {
    title: "g(x) = { 6x+7 (x ≤ -2), 4-3x (x > -2) }",
    funcFormula: "g(x) = 6x+7 (x ≤ -2) | 4-3x (x > -2)",
    funcDescription: "Piecewise linear function joined at the split boundary x = -2.",
    domainBadge: "D = ℝ = (-∞, ∞)",
    rangeBadge: "R = (-∞, 10)",
    defaultX: 0,
    sliderMin: -8,
    sliderMax: 8,
    sliderStep: 0.5,
    presets: [-5, -3, -2, -1, 0, 2, 5],
    lineMin: -8,
    lineMax: 8,
    ticks: [-8, -5, -2, 0, 2, 5, 8],
    domainCondition: () => ({ isValid: true }),
    calculateY: (x) => (x <= -2 ? 6 * x + 7 : 4 - 3 * x),
    getFeedback: (x, y) => {
      if (x <= -2) {
        if (x === -2) {
          return {
            type: "split-solid",
            title: "Split Boundary: Piece 1 (x = -2)",
            text: `Because x = -2 has the '≤' condition, we use Piece 1: g(-2) = 6(-2) + 7 = -5. This point (-2, -5) is solid and included.`,
            col: "text-emerald-700 bg-emerald-50 border-emerald-200",
          };
        }
        return {
          type: "piece-1",
          title: "Left Piece Active: 6x + 7 (x ≤ -2)",
          text: `For x = ${x} ≤ -2, using g(x) = 6(${x}) + 7 = ${y}. As x → -∞, outputs drop indefinitely into negative infinity: (-∞, -5].`,
          col: "text-blue-700 bg-blue-50 border-blue-200",
        };
      } else {
        if (x === -1.5 || (x > -2 && x < -1.8)) {
          return {
            type: "split-open",
            title: "Approaching Split from Right: (x → -2⁺)",
            text: `As x approaches -2 from above, 4 - 3(-2) = 10. Because x > -2, 10 is an open upper bound (never reached). Output range for this piece is (-∞, 10).`,
            col: "text-amber-700 bg-amber-50 border-amber-200",
          };
        }
        return {
          type: "piece-2",
          title: "Right Piece Active: 4 - 3x (x > -2)",
          text: `For x = ${x} > -2, using g(x) = 4 - 3(${x}) = ${y}. All outputs are strictly less than 10.`,
          col: "text-teal-700 bg-teal-50 border-teal-200",
        };
      }
    },
    domainType: "infinite",
    rangeType: "left-ray",
    rangeBound: 10,
    graphBounds: { minX: -6, maxX: 6, minY: -15, maxY: 12 },
  },

  "part-iv": {
    title: "g(x) = |x - 5|",
    funcFormula: "g(x) = |x - 5|",
    funcDescription: "Absolute value function measuring geometric distance from 5 along the real number line.",
    domainBadge: "D = ℝ = (-∞, ∞)",
    rangeBadge: "R = [0, ∞)",
    defaultX: 5,
    sliderMin: -5,
    sliderMax: 15,
    sliderStep: 1,
    presets: [-5, 0, 3, 5, 7, 10, 15],
    lineMin: -5,
    lineMax: 15,
    ticks: [-5, 0, 3, 5, 7, 10, 15],
    domainCondition: () => ({ isValid: true }),
    calculateY: (x) => Math.abs(x - 5),
    getFeedback: (x, y) => {
      if (x === 5) {
        return {
          type: "vertex",
          title: "Vertex & Global Minimum (x = 5)",
          text: `At x = 5: g(5) = |5 - 5| = |0| = 0. The absolute value reaches its lowest possible value (0). Range is [0, ∞).`,
          col: "text-emerald-700 bg-emerald-50 border-emerald-200",
        };
      }
      if (x === 0) {
        return {
          type: "y-intercept",
          title: "Y-Intercept (x = 0)",
          text: `At x = 0: g(0) = |0 - 5| = |-5| = 5. Distance from 0 to 5 is 5 units.`,
          col: "text-teal-700 bg-teal-50 border-teal-200",
        };
      }
      if (x === 3 || x === 7) {
        return {
          type: "symmetric",
          title: `Symmetric Distance (|${x} - 5| = 2)`,
          text: `Both x = 3 and x = 7 are exactly 2 units away from 5, so g(3) = g(7) = 2. Demonstrates V-shape symmetry!`,
          col: "text-blue-700 bg-blue-50 border-blue-200",
        };
      }
      return {
        type: "valid",
        title: "Non-Negative Distance Output",
        text: `Input x = ${x} yields g(${x}) = |${x} - 5| = ${y} ≥ 0. The absolute value is never negative.`,
        col: "text-slate-700 bg-slate-50 border-slate-200",
      };
    },
    domainType: "infinite",
    rangeType: "right-ray",
    rangeBound: 0,
    graphBounds: { minX: -3, maxX: 13, minY: -2, maxY: 10 },
  },

  "part-v": {
    title: "g(x) = (x + 2) / (3 - x)",
    funcFormula: "g(x) = (x + 2) / (3 - x)",
    funcDescription: "Rational function with vertical asymptote at x = 3 and horizontal asymptote at y = -1.",
    domainBadge: "D = ℝ \\ {3}",
    rangeBadge: "R = ℝ \\ {-1}",
    defaultX: 0,
    sliderMin: -6,
    sliderMax: 10,
    sliderStep: 0.5,
    presets: [-5, -2, 0, 2, 2.5, 3, 3.5, 5, 8],
    lineMin: -6,
    lineMax: 10,
    ticks: [-6, -4, -2, 0, 2, 3, 5, 8, 10],
    domainCondition: (x) => ({
      isValid: x !== 3,
      reason: x === 3 ? "Denominator 3 - 3 = 0. Division by zero is undefined in ℝ!" : undefined,
    }),
    calculateY: (x) => (x === 3 ? null : Math.round(((x + 2) / (3 - x)) * 1000) / 1000),
    getFeedback: (x, y) => {
      if (x === 3) {
        return {
          type: "asymptote-v",
          title: "Vertical Asymptote: Undefined at x = 3",
          text: `Substituting x = 3 makes the denominator 3 - 3 = 0: g(3) = 5 / 0. Division by zero is strictly undefined in ℝ! Hence, 3 is excluded from the domain: D = ℝ \\ {3}.`,
          col: "text-rose-700 bg-rose-50 border-rose-200",
        };
      }
      if (x === -2) {
        return {
          type: "x-intercept",
          title: "X-Intercept (x = -2)",
          text: `Setting numerator to zero: x + 2 = 0 ⟹ x = -2. Thus g(-2) = 0 / 5 = 0. Graph crosses the x-axis at (-2, 0).`,
          col: "text-emerald-700 bg-emerald-50 border-emerald-200",
        };
      }
      if (x === 0) {
        return {
          type: "y-intercept",
          title: "Y-Intercept (x = 0)",
          text: `At x = 0: g(0) = (0 + 2) / (3 - 0) = 2/3 ≈ 0.667. Graph crosses the y-axis at (0, 2/3).`,
          col: "text-teal-700 bg-teal-50 border-teal-200",
        };
      }
      if (x === 2.5) {
        return {
          type: "near-asymptote-left",
          title: "Approaching x = 3 from Left",
          text: `At x = 2.5, denominator is 0.5: g(2.5) = 4.5 / 0.5 = +9. As x approaches 3 from the left, g(x) shoots to +∞!`,
          col: "text-blue-700 bg-blue-50 border-blue-200",
        };
      }
      if (x === 3.5) {
        return {
          type: "near-asymptote-right",
          title: "Approaching x = 3 from Right",
          text: `At x = 3.5, denominator is -0.5: g(3.5) = 5.5 / -0.5 = -11. As x approaches 3 from the right, g(x) plunges to -∞!`,
          col: "text-purple-700 bg-purple-50 border-purple-200",
        };
      }
      return {
        type: "valid",
        title: "Valid Rational Evaluation",
        text: `Input x = ${x} yields output g(${x}) = (${x} + 2) / (3 - ${x}) = ${y}. Notice that g(x) can never equal -1 because 3y - 2 = x(1 + y) would require 1 + (-1) = 0!`,
        col: "text-slate-700 bg-slate-50 border-slate-200",
      };
    },
    domainType: "punctured",
    domainBound: 3,
    rangeType: "punctured",
    rangeBound: -1,
    graphBounds: { minX: -6, maxX: 10, minY: -8, maxY: 8 },
  },

  "q7-part-i": {
    title: "f(x) = 3x - 5",
    funcFormula: "f(x) = 3x - 5",
    funcDescription: "Linear polynomial function defined for all real numbers without restriction.",
    domainBadge: "D = ℝ = (-∞, ∞)",
    rangeBadge: "R = ℝ = (-∞, ∞)",
    defaultX: 2,
    sliderMin: -10,
    sliderMax: 10,
    sliderStep: 0.5,
    presets: [-10, -5, -1, 0, 1, 2, 5, 10],
    lineMin: -10,
    lineMax: 10,
    ticks: [-10, -5, 0, 2, 5, 10],
    domainCondition: () => ({ isValid: true }),
    calculateY: (x) => 3 * x - 5,
    getFeedback: (x, y) => {
      if (x === 0) {
        return {
          type: "y-intercept",
          title: "Y-Intercept (x = 0)",
          text: `At x = 0: f(0) = 3(0) - 5 = -5. Graph crosses the y-axis at (0, -5).`,
          col: "text-teal-700 bg-teal-50 border-teal-200",
        };
      }
      if (x === 2) {
        return {
          type: "positive-point",
          title: "Sample Evaluation: f(2) = 1",
          text: `At x = 2: f(2) = 3(2) - 5 = 1.`,
          col: "text-emerald-700 bg-emerald-50 border-emerald-200",
        };
      }
      return {
        type: "valid",
        title: "Valid Real Mapping",
        text: `Input x = ${x} yields real output f(${x}) = 3(${x}) - 5 = ${y}. No division by zero and no square roots.`,
        col: "text-slate-700 bg-slate-50 border-slate-200",
      };
    },
    domainType: "infinite",
    rangeType: "infinite",
    graphBounds: { minX: -5, maxX: 5, minY: -15, maxY: 15 },
  },

  "q8-part-i": {
    title: "f(x) = (2x - 3) / (x + 1)",
    funcFormula: "f(x) = (2x - 3) / (x + 1)",
    funcDescription: "Rational function with vertical asymptote at x = -1 and horizontal asymptote at y = 2.",
    domainBadge: "D = ℝ \\ {-1}",
    rangeBadge: "R = ℝ \\ {2}",
    defaultX: 0,
    sliderMin: -8,
    sliderMax: 8,
    sliderStep: 0.5,
    presets: [-5, -2, -1.5, -1, -0.5, 0, 1, 1.5, 2, 5],
    lineMin: -8,
    lineMax: 8,
    ticks: [-8, -5, -2, -1, 0, 1.5, 2, 5, 8],
    domainCondition: (x) => ({
      isValid: x !== -1,
      reason: x === -1 ? "Denominator (-1) + 1 = 0. Division by zero is undefined in ℝ!" : undefined,
    }),
    calculateY: (x) => (x === -1 ? null : Math.round(((2 * x - 3) / (x + 1)) * 1000) / 1000),
    getFeedback: (x, y) => {
      if (x === -1) {
        return {
          type: "asymptote-v",
          title: "Vertical Asymptote: Undefined at x = -1",
          text: `Substituting x = -1 causes division by zero: f(-1) = -5 / 0. Hence, -1 is strictly excluded from domain: D = ℝ \\ {-1}.`,
          col: "text-rose-700 bg-rose-50 border-rose-200",
        };
      }
      if (x === 0) {
        return {
          type: "y-intercept",
          title: "Y-Intercept (x = 0)",
          text: `At x = 0: f(0) = (2(0) - 3) / (0 + 1) = -3. Graph crosses the y-axis at (0, -3).`,
          col: "text-teal-700 bg-teal-50 border-teal-200",
        };
      }
      if (x === 1.5) {
        return {
          type: "x-intercept",
          title: "X-Intercept (x = 1.5)",
          text: `Setting numerator to zero: 2x - 3 = 0 ⟹ x = 1.5. Graph crosses the x-axis at (1.5, 0).`,
          col: "text-emerald-700 bg-emerald-50 border-emerald-200",
        };
      }
      return {
        type: "valid",
        title: "Valid Rational Mapping",
        text: `Input x = ${x} yields output f(${x}) = (2(${x}) - 3) / (${x} + 1) = ${y}. Note: f(x) can never equal 2 because x = (y+3)/(2-y) divides by zero at y = 2!`,
        col: "text-slate-700 bg-slate-50 border-slate-200",
      };
    },
    domainType: "punctured",
    domainBound: -1,
    rangeType: "punctured",
    rangeBound: 2,
    graphBounds: { minX: -6, maxX: 6, minY: -8, maxY: 10 },
  },

  ex2: {
    title: "Example 2: f(x) = x²",
    funcFormula: "f(x) = x²",
    funcDescription: "Quadratic function mapping every real number to a non-negative real output.",
    domainBadge: "D = ℝ = (-∞, ∞)",
    rangeBadge: "R = [0, ∞)",
    defaultX: 2,
    sliderMin: -5,
    sliderMax: 5,
    sliderStep: 0.5,
    presets: [-4, -2, -1, 0, 1, 2, 4],
    lineMin: -6,
    lineMax: 6,
    ticks: [-6, -4, -2, 0, 2, 4, 6],
    domainCondition: () => ({ isValid: true }),
    calculateY: (x) => Math.round(x * x * 100) / 100,
    getFeedback: (x, y) => {
      if (x === 0) {
        return {
          type: "vertex",
          title: "Global Minimum Vertex (0, 0)",
          text: "At x = 0: f(0) = 0² = 0. This is the minimum output; squares of real numbers are never negative, so the range begins at 0: [0, ∞).",
          col: "text-emerald-700 bg-emerald-50 border-emerald-200",
        };
      }
      if (x < 0) {
        return {
          type: "negative-sq",
          title: `Negative Input Squared: f(${x}) = ${y}`,
          text: `Multiplying two negative numbers produces a positive result: (${x})² = +${y} ≥ 0. Notice that f(${x}) = f(${-x}) = ${y}.`,
          col: "text-blue-700 bg-blue-50 border-blue-200",
        };
      }
      return {
        type: "positive-sq",
        title: `Positive Input Squared: f(${x}) = ${y}`,
        text: `Input x = ${x} yields f(${x}) = ${y} ≥ 0. The output is always in [0, ∞).`,
        col: "text-teal-700 bg-teal-50 border-teal-200",
      };
    },
    domainType: "infinite",
    rangeType: "right-ray",
    rangeBound: 0,
    graphBounds: { minX: -4, maxX: 4, minY: -2, maxY: 16 },
  },

  ex3: {
    title: "Example 3: f(x) = x / (x² - 4)",
    funcFormula: "f(x) = x / (x² - 4)",
    funcDescription: "Rational function with vertical asymptotes at x = -2 and x = 2 where denominator x² - 4 = 0.",
    domainBadge: "D = ℝ \\ {-2, 2}",
    rangeBadge: "R = ℝ = (-∞, ∞)",
    defaultX: 0,
    sliderMin: -5,
    sliderMax: 5,
    sliderStep: 0.25,
    presets: [-4, -2.5, -2, 0, 1, 2, 2.5, 4],
    lineMin: -6,
    lineMax: 6,
    ticks: [-6, -4, -2, 0, 2, 4, 6],
    domainCondition: (x) => ({
      isValid: Math.abs(x) !== 2,
      reason: Math.abs(x) === 2 ? `Denominator (${x})² - 4 = 0. Division by zero is undefined in ℝ!` : undefined,
    }),
    calculateY: (x) => (Math.abs(x) === 2 ? null : Math.round((x / (x * x - 4)) * 1000) / 1000),
    getFeedback: (x, y) => {
      if (Math.abs(x) === 2) {
        return {
          type: "asymptote",
          title: `Vertical Asymptote at x = ${x}`,
          text: `Substituting x = ${x} makes the denominator (${x})² - 4 = 0: f(${x}) = ${x}/0. Division by zero is undefined in ℝ! Hence ${x} is excluded from the domain.`,
          col: "text-rose-700 bg-rose-50 border-rose-200",
        };
      }
      if (x === 0) {
        return {
          type: "origin",
          title: "Origin Crossing: (0, 0)",
          text: "At x = 0, numerator is 0 while denominator is -4: f(0) = 0 / -4 = 0. Graph passes through the origin.",
          col: "text-emerald-700 bg-emerald-50 border-emerald-200",
        };
      }
      return {
        type: "valid",
        title: `Valid Rational Value: f(${x}) = ${y}`,
        text: `Input x = ${x} yields real output f(${x}) = ${x} / (${x * x} - 4) = ${y}. Since x = (1 ± √(1 + 16y²)) / (2y) is defined for every real y, the range is all of ℝ!`,
        col: "text-slate-700 bg-slate-50 border-slate-200",
      };
    },
    domainType: "double-punctured",
    domainBound: -2,
    domainBound2: 2,
    rangeType: "infinite",
    graphBounds: { minX: -5, maxX: 5, minY: -5, maxY: 5 },
  },

  ex4: {
    title: "Example 4: f(x) = √(x² - 9)",
    funcFormula: "f(x) = √(x² - 9)",
    funcDescription: "Radical function requiring radicand x² - 9 ≥ 0. Domain splits into two rays: (-∞, -3] ∪ [3, ∞).",
    domainBadge: "D = (-∞, -3] ∪ [3, ∞)",
    rangeBadge: "R = [0, ∞)",
    defaultX: 4,
    sliderMin: -6,
    sliderMax: 6,
    sliderStep: 0.5,
    presets: [-5, -4, -3, 0, 3, 4, 5],
    lineMin: -6,
    lineMax: 6,
    ticks: [-6, -4, -3, 0, 3, 4, 6],
    domainCondition: (x) => ({
      isValid: x * x - 9 >= 0,
      reason: x * x - 9 < 0 ? `Radicand (${x})² - 9 = ${x * x - 9} < 0. Square root of a negative is non-real!` : undefined,
    }),
    calculateY: (x) => (x * x - 9 < 0 ? null : Math.round(Math.sqrt(x * x - 9) * 100) / 100),
    getFeedback: (x, y) => {
      if (Math.abs(x) < 3) {
        return {
          type: "invalid",
          title: `Forbidden Interval (-3, 3): x = ${x}`,
          text: `For x = ${x}: (${x})² - 9 = ${x * x - 9} < 0. Taking the square root gives non-real complex numbers! Thus the interval (-3, 3) is strictly excluded.`,
          col: "text-rose-700 bg-rose-50 border-rose-200",
        };
      }
      if (Math.abs(x) === 3) {
        return {
          type: "boundary",
          title: `Boundary Endpoint (${x}, 0)`,
          text: `At critical root x = ${x}: f(${x}) = √(9 - 9) = √0 = 0. This is the minimum output, so range starts at 0: [0, ∞).`,
          col: "text-emerald-700 bg-emerald-50 border-emerald-200",
        };
      }
      return {
        type: "valid",
        title: `Valid Non-Negative Radical: f(${x}) = ${y}`,
        text: `For x = ${x}: (${x})² - 9 = ${x * x - 9} ≥ 0, giving real principal root f(${x}) = √${x * x - 9} ≈ ${y} ≥ 0.`,
        col: "text-teal-700 bg-teal-50 border-teal-200",
      };
    },
    domainType: "two-rays",
    domainBound: -3,
    domainBound2: 3,
    rangeType: "right-ray",
    rangeBound: 0,
    graphBounds: { minX: -6, maxX: 6, minY: -1, maxY: 6 },
  },
};

export default function DomainRangeNumberLineSim({ initialX, preset = "part-i" }: Props) {
  const config = PRESET_CONFIGS[preset] || PRESET_CONFIGS["part-i"];
  const startX = initialX !== undefined ? initialX : config.defaultX;

  const [xVal, setXVal] = useState<number>(startX);
  const [sliderVal, setSliderVal] = useState<number>(
    Math.max(config.sliderMin, Math.min(config.sliderMax, startX))
  );

  useEffect(() => {
    const cfg = PRESET_CONFIGS[preset] || PRESET_CONFIGS["part-i"];
    const defX = initialX !== undefined ? initialX : cfg.defaultX;
    setXVal(defX);
    setSliderVal(Math.max(cfg.sliderMin, Math.min(cfg.sliderMax, defX)));
  }, [preset, initialX]);

  const validity = config.domainCondition(xVal);
  const yVal = config.calculateY(xVal);

  const handlePreset = (val: number) => {
    setXVal(val);
    setSliderVal(Math.max(config.sliderMin, Math.min(config.sliderMax, val)));
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setSliderVal(val);
    setXVal(val);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val)) {
      setXVal(val);
      setSliderVal(Math.max(config.sliderMin, Math.min(config.sliderMax, val)));
    }
  };

  const feedback = config.getFeedback(xVal, yVal);

  // SVG coordinate mapping for 1D Number Line
  const svgLineW = 600;
  const linePad = 48;
  const lineMin = config.lineMin;
  const lineMax = config.lineMax;

  const toLineX = (val: number) => {
    const clamped = Math.max(lineMin, Math.min(lineMax, val));
    return linePad + ((clamped - lineMin) / (lineMax - lineMin)) * (svgLineW - 2 * linePad);
  };

  // 2D Graph SVG dimensions
  const svg2DW = 600;
  const svg2DH = 250;
  const pad2D = 36;
  const { minX: gMinX, maxX: gMaxX, minY: gMinY, maxY: gMaxY } = config.graphBounds;

  const toGraphX = (x: number) => pad2D + ((x - gMinX) / (gMaxX - gMinX)) * (svg2DW - 2 * pad2D);
  const toGraphY = (y: number) => svg2DH - pad2D - ((y - gMinY) / (gMaxY - gMinY)) * (svg2DH - 2 * pad2D);

  // Helper to draw 2D graph paths according to preset
  const renderGraphCurve = () => {
    if (preset === "part-i") {
      const p1X = toGraphX(gMinX);
      const p1Y = toGraphY(5 - gMinX);
      const p2X = toGraphX(gMaxX);
      const p2Y = toGraphY(5 - gMaxX);
      return (
        <>
          <line x1={p1X} y1={p1Y} x2={p2X} y2={p2Y} stroke="#00D2B4" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={toGraphX(0)} cy={toGraphY(5)} r="5" fill="#00A890" stroke="#FFFFFF" strokeWidth="2" />
          <text x={toGraphX(0) + 8} y={toGraphY(5) - 6} fill="#0F172A" fontSize="10" fontWeight="700">(0, 5)</text>
          <circle cx={toGraphX(5)} cy={toGraphY(0)} r="5" fill="#00A890" stroke="#FFFFFF" strokeWidth="2" />
          <text x={toGraphX(5) - 15} y={toGraphY(0) + 16} fill="#0F172A" fontSize="10" fontWeight="700">(5, 0)</text>
        </>
      );
    }

    if (preset === "part-ii") {
      const pts: string[] = [];
      const step = 0.2;
      for (let x = -2; x <= gMaxX; x += step) {
        pts.push(`${toGraphX(x)},${toGraphY(Math.sqrt(x + 2))}`);
      }
      return (
        <>
          {/* Forbidden shaded region x < -2 */}
          <rect
            x={toGraphX(gMinX)}
            y={toGraphY(gMaxY)}
            width={toGraphX(-2) - toGraphX(gMinX)}
            height={toGraphY(gMinY) - toGraphY(gMaxY)}
            fill="#FEE2E2"
            opacity="0.5"
          />
          <text x={toGraphX((gMinX - 2) / 2)} y={toGraphY(2)} fill="#DC2626" fontSize="10" fontWeight="700" textAnchor="middle">
            Forbidden: x &lt; -2
          </text>
          <path d={`M ${pts.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={toGraphX(-2)} cy={toGraphY(0)} r="5" fill="#00A890" stroke="#FFFFFF" strokeWidth="2" />
          <text x={toGraphX(-2) - 10} y={toGraphY(0) - 8} fill="#0F172A" fontSize="10" fontWeight="700">(-2, 0)</text>
          <circle cx={toGraphX(2)} cy={toGraphY(2)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(2) + 6} y={toGraphY(2) - 6} fill="#0F172A" fontSize="10" fontWeight="600">(2, 2)</text>
        </>
      );
    }

    if (preset === "part-iii") {
      // Piece 1: 6x + 7 for x <= -2
      const p1AX = toGraphX(gMinX);
      const p1AY = toGraphY(6 * gMinX + 7);
      const p1BX = toGraphX(-2);
      const p1BY = toGraphY(-5);

      // Piece 2: 4 - 3x for x > -2
      const p2AX = toGraphX(-2);
      const p2AY = toGraphY(10);
      const p2BX = toGraphX(gMaxX);
      const p2BY = toGraphY(4 - 3 * gMaxX);

      return (
        <>
          {/* Left piece */}
          <line x1={p1AX} y1={p1AY} x2={p1BX} y2={p1BY} stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={p1BX} cy={p1BY} r="5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
          <text x={p1BX - 48} y={p1BY + 4} fill="#0284C7" fontSize="10" fontWeight="700">(-2, -5) [Solid]</text>

          {/* Right piece */}
          <line x1={p2AX} y1={p2AY} x2={p2BX} y2={p2BY} stroke="#00D2B4" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={p2AX} cy={p2AY} r="5" fill="#FFFFFF" stroke="#00D2B4" strokeWidth="2.5" />
          <text x={p2AX + 8} y={p2AY - 4} fill="#00A890" fontSize="10" fontWeight="700">(-2, 10) (Open)</text>
        </>
      );
    }

    if (preset === "part-iv") {
      const p1X = toGraphX(gMinX);
      const p1Y = toGraphY(Math.abs(gMinX - 5));
      const vX = toGraphX(5);
      const vY = toGraphY(0);
      const p2X = toGraphX(gMaxX);
      const p2Y = toGraphY(Math.abs(gMaxX - 5));

      return (
        <>
          <polyline points={`${p1X},${p1Y} ${vX},${vY} ${p2X},${p2Y}`} fill="none" stroke="#00D2B4" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={vX} cy={vY} r="5" fill="#00A890" stroke="#FFFFFF" strokeWidth="2" />
          <text x={vX} y={vY + 16} fill="#0F172A" fontSize="10" fontWeight="700" textAnchor="middle">(5, 0) Vertex</text>
          <circle cx={toGraphX(0)} cy={toGraphY(5)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(0) + 6} y={toGraphY(5) - 6} fill="#0F172A" fontSize="10" fontWeight="600">(0, 5)</text>
        </>
      );
    }

    if (preset === "part-v") {
      // Hyperbola with asymptotes at x = 3 and y = -1
      const asympX = toGraphX(3);
      const asympY = toGraphY(-1);

      const ptsLeft: string[] = [];
      for (let x = gMinX; x <= 2.8; x += 0.2) {
        ptsLeft.push(`${toGraphX(x)},${toGraphY((x + 2) / (3 - x))}`);
      }

      const ptsRight: string[] = [];
      for (let x = 3.2; x <= gMaxX; x += 0.2) {
        ptsRight.push(`${toGraphX(x)},${toGraphY((x + 2) / (3 - x))}`);
      }

      return (
        <>
          {/* Asymptotes */}
          <line x1={asympX} y1={toGraphY(gMaxY)} x2={asympX} y2={toGraphY(gMinY)} stroke="#EF4444" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={asympX + 4} y={toGraphY(gMaxY) + 12} fill="#EF4444" fontSize="9" fontWeight="700">x = 3 (V.A.)</text>

          <line x1={toGraphX(gMinX)} y1={asympY} x2={toGraphX(gMaxX)} y2={asympY} stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={toGraphX(gMaxX) - 65} y={asympY - 4} fill="#F59E0B" fontSize="9" fontWeight="700">y = -1 (H.A.)</text>

          {/* Left Branch */}
          <path d={`M ${ptsLeft.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3" strokeLinecap="round" />
          {/* Right Branch */}
          <path d={`M ${ptsRight.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3" strokeLinecap="round" />

          {/* Intercepts */}
          <circle cx={toGraphX(-2)} cy={toGraphY(0)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(-2) - 8} y={toGraphY(0) + 14} fill="#0F172A" fontSize="9" fontWeight="700">(-2, 0)</text>
          <circle cx={toGraphX(0)} cy={toGraphY(2 / 3)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(0) + 6} y={toGraphY(2 / 3) - 4} fill="#0F172A" fontSize="9" fontWeight="600">(0, 2/3)</text>
        </>
      );
    }

    if (preset === "q7-part-i") {
      const x1 = gMinX;
      const y1 = 3 * x1 - 5;
      const x2 = gMaxX;
      const y2 = 3 * x2 - 5;

      return (
        <>
          <line
            x1={toGraphX(x1)}
            y1={toGraphY(y1)}
            x2={toGraphX(x2)}
            y2={toGraphY(y2)}
            stroke="#00D2B4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Intercepts */}
          <circle cx={toGraphX(0)} cy={toGraphY(-5)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(0) + 6} y={toGraphY(-5) + 4} fill="#0F172A" fontSize="9" fontWeight="600">(0, -5)</text>
          <circle cx={toGraphX(5 / 3)} cy={toGraphY(0)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(5 / 3) - 10} y={toGraphY(0) - 8} fill="#0F172A" fontSize="9" fontWeight="600">(5/3, 0)</text>
        </>
      );
    }

    if (preset === "q8-part-i") {
      const asympX = toGraphX(-1);
      const asympY = toGraphY(2);

      const ptsLeft: string[] = [];
      for (let x = gMinX; x <= -1.15; x += 0.15) {
        ptsLeft.push(`${toGraphX(x)},${toGraphY((2 * x - 3) / (x + 1))}`);
      }

      const ptsRight: string[] = [];
      for (let x = -0.85; x <= gMaxX; x += 0.15) {
        ptsRight.push(`${toGraphX(x)},${toGraphY((2 * x - 3) / (x + 1))}`);
      }

      return (
        <>
          {/* Asymptotes */}
          <line x1={asympX} y1={toGraphY(gMaxY)} x2={asympX} y2={toGraphY(gMinY)} stroke="#EF4444" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={asympX + 4} y={toGraphY(gMaxY) + 12} fill="#EF4444" fontSize="9" fontWeight="700">x = -1 (V.A.)</text>

          <line x1={toGraphX(gMinX)} y1={asympY} x2={toGraphX(gMaxX)} y2={asympY} stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={toGraphX(gMaxX) - 65} y={asympY - 4} fill="#F59E0B" fontSize="9" fontWeight="700">y = 2 (H.A.)</text>

          {/* Left Branch */}
          <path d={`M ${ptsLeft.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3" strokeLinecap="round" />
          {/* Right Branch */}
          <path d={`M ${ptsRight.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3" strokeLinecap="round" />

          {/* Intercepts */}
          <circle cx={toGraphX(0)} cy={toGraphY(-3)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(0) + 6} y={toGraphY(-3) + 4} fill="#0F172A" fontSize="9" fontWeight="600">(0, -3)</text>
          <circle cx={toGraphX(1.5)} cy={toGraphY(0)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(1.5) - 8} y={toGraphY(0) - 8} fill="#0F172A" fontSize="9" fontWeight="600">(1.5, 0)</text>
        </>
      );
    }

    if (preset === "ex2") {
      const pts: string[] = [];
      const step = 0.2;
      for (let x = gMinX; x <= gMaxX; x += step) {
        pts.push(`${toGraphX(x)},${toGraphY(x * x)}`);
      }
      return (
        <>
          <path d={`M ${pts.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3" strokeLinecap="round" />
          <circle cx={toGraphX(0)} cy={toGraphY(0)} r="5" fill="#00A890" stroke="#FFFFFF" strokeWidth="2" />
          <text x={toGraphX(0)} y={toGraphY(0) + 16} fill="#0F172A" fontSize="10" fontWeight="700" textAnchor="middle">(0, 0) Vertex</text>
          <circle cx={toGraphX(2)} cy={toGraphY(4)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(2) + 6} y={toGraphY(4) - 6} fill="#0F172A" fontSize="9" fontWeight="600">(2, 4)</text>
          <circle cx={toGraphX(-2)} cy={toGraphY(4)} r="4" fill="#00A890" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={toGraphX(-2) - 24} y={toGraphY(4) - 6} fill="#0F172A" fontSize="9" fontWeight="600">(-2, 4)</text>
        </>
      );
    }

    if (preset === "ex3") {
      const asympX1 = toGraphX(-2);
      const asympX2 = toGraphX(2);

      const ptsLeft: string[] = [];
      for (let x = gMinX; x <= -2.15; x += 0.1) {
        ptsLeft.push(`${toGraphX(x)},${toGraphY(x / (x * x - 4))}`);
      }

      const ptsMid: string[] = [];
      for (let x = -1.85; x <= 1.85; x += 0.1) {
        ptsMid.push(`${toGraphX(x)},${toGraphY(x / (x * x - 4))}`);
      }

      const ptsRight: string[] = [];
      for (let x = 2.15; x <= gMaxX; x += 0.1) {
        ptsRight.push(`${toGraphX(x)},${toGraphY(x / (x * x - 4))}`);
      }

      return (
        <>
          {/* Vertical Asymptotes */}
          <line x1={asympX1} y1={toGraphY(gMaxY)} x2={asympX1} y2={toGraphY(gMinY)} stroke="#EF4444" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={asympX1 - 32} y={toGraphY(gMaxY) + 12} fill="#EF4444" fontSize="9" fontWeight="700">x = -2 (V.A.)</text>

          <line x1={asympX2} y1={toGraphY(gMaxY)} x2={asympX2} y2={toGraphY(gMinY)} stroke="#EF4444" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={asympX2 + 4} y={toGraphY(gMaxY) + 12} fill="#EF4444" fontSize="9" fontWeight="700">x = 2 (V.A.)</text>

          {/* Curves */}
          <path d={`M ${ptsLeft.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3" strokeLinecap="round" />
          <path d={`M ${ptsMid.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3" strokeLinecap="round" />
          <path d={`M ${ptsRight.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3" strokeLinecap="round" />

          {/* Origin Crossing */}
          <circle cx={toGraphX(0)} cy={toGraphY(0)} r="5" fill="#00A890" stroke="#FFFFFF" strokeWidth="2" />
          <text x={toGraphX(0) + 6} y={toGraphY(0) - 6} fill="#0F172A" fontSize="10" fontWeight="700">(0, 0)</text>
        </>
      );
    }

    if (preset === "ex4") {
      const ptsLeft: string[] = [];
      for (let x = gMinX; x <= -3; x += 0.1) {
        ptsLeft.push(`${toGraphX(x)},${toGraphY(Math.sqrt(x * x - 9))}`);
      }

      const ptsRight: string[] = [];
      for (let x = 3; x <= gMaxX; x += 0.1) {
        ptsRight.push(`${toGraphX(x)},${toGraphY(Math.sqrt(x * x - 9))}`);
      }

      return (
        <>
          {/* Forbidden shaded region -3 < x < 3 */}
          <rect
            x={toGraphX(-3)}
            y={toGraphY(gMaxY)}
            width={toGraphX(3) - toGraphX(-3)}
            height={toGraphY(gMinY) - toGraphY(gMaxY)}
            fill="#FEE2E2"
            opacity="0.55"
          />
          <text x={toGraphX(0)} y={toGraphY(2.5)} fill="#DC2626" fontSize="10" fontWeight="700" textAnchor="middle">
            Forbidden Region: -3 &lt; x &lt; 3
          </text>

          {/* Left and Right Curves */}
          <path d={`M ${ptsLeft.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3.5" strokeLinecap="round" />
          <path d={`M ${ptsRight.join(" L ")}`} fill="none" stroke="#00D2B4" strokeWidth="3.5" strokeLinecap="round" />

          {/* Critical roots */}
          <circle cx={toGraphX(-3)} cy={toGraphY(0)} r="5" fill="#00A890" stroke="#FFFFFF" strokeWidth="2" />
          <text x={toGraphX(-3) - 10} y={toGraphY(0) - 8} fill="#0F172A" fontSize="10" fontWeight="700">(-3, 0)</text>

          <circle cx={toGraphX(3)} cy={toGraphY(0)} r="5" fill="#00A890" stroke="#FFFFFF" strokeWidth="2" />
          <text x={toGraphX(3) + 6} y={toGraphY(0) - 8} fill="#0F172A" fontSize="10" fontWeight="700">(3, 0)</text>
        </>
      );
    }

    return null;
  };

  return (
    <div className="my-8 not-prose w-full max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <span className="material-symbols-outlined text-[16px]">linear_scale</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Interactive Number Lines & Evaluation Lab
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-1">
            Real Number Line: Domain & Range of {config.title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{config.funcDescription}</p>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/80 text-xs font-bold text-emerald-800 self-start sm:self-auto">
          <span>{config.domainBadge}</span>
          <span>•</span>
          <span>{config.rangeBadge}</span>
        </div>
      </div>

      {/* Interactive Controls & Sample Numbers */}
      <div className="space-y-3 bg-slate-50/80 p-4 sm:p-5 rounded-2xl border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
            <span>Input Value (x):</span>
            <input
              type="number"
              step={config.sliderStep}
              value={xVal}
              onChange={handleInputChange}
              className="w-24 px-2.5 py-1 text-sm font-mono font-bold text-[#0F172A] bg-white border border-slate-300 rounded-lg shadow-2xs focus:outline-none focus:border-[#00A890]"
            />
          </label>

          {/* Quick Sample Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500 mr-1">Presets:</span>
            {config.presets.map((presetVal) => (
              <button
                key={presetVal}
                type="button"
                onClick={() => handlePreset(presetVal)}
                className={`px-2 py-0.5 text-xs font-mono font-semibold rounded-md border transition-all cursor-pointer ${
                  xVal === presetVal
                    ? "border-[#00D2B4] bg-[#E6FAF7] text-[#00A890] shadow-2xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {presetVal}
              </button>
            ))}
          </div>
        </div>

        {/* Range Slider for Live Scrubbing */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>{config.sliderMin}</span>
            <span className="text-slate-600 font-bold">Scrub x along number line</span>
            <span>+{config.sliderMax}</span>
          </div>
          <input
            type="range"
            min={config.sliderMin}
            max={config.sliderMax}
            step={config.sliderStep}
            value={sliderVal}
            onChange={handleSliderChange}
            className="w-full accent-[#00A890] cursor-pointer"
          />
        </div>

        {/* Output Evaluation Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60 text-xs">
          <div className="flex items-center gap-2 font-mono">
            <span className="text-slate-500">Evaluation:</span>
            <span className="font-bold text-[#0F172A] bg-white px-2 py-0.5 rounded border border-slate-200">
              g({xVal}) = {validity.isValid && yVal !== null ? yVal : "UNDEFINED ∉ ℝ"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                validity.isValid
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-rose-50 text-rose-700 border-rose-200"
              }`}
            >
              <span className="material-symbols-outlined text-[13px]">
                {validity.isValid ? "check_circle" : "cancel"}
              </span>
              <span>{validity.isValid ? "In Real Domain (Valid)" : "Excluded from Domain"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Contextual Feedback Text */}
      <div className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-1 transition-all ${feedback.col}`}>
        <div className="font-bold flex items-center gap-1.5 text-sm">
          <span className="material-symbols-outlined text-[17px]">
            {feedback.type === "invalid" || feedback.type.includes("asymptote") ? "warning" : "info"}
          </span>
          <span>{feedback.title}</span>
        </div>
        <p>{feedback.text}</p>
      </div>

      {/* Visualizer 1: Dual 1D Number Lines (Domain & Range) */}
      <div className="space-y-4 bg-slate-50/50 p-4 sm:p-5 rounded-2xl border border-slate-200">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">straighten</span>
          <span>1D Continuous Real Number Lines</span>
        </h4>

        {/* Domain Line */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-emerald-700 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block"></span>
              Domain Axis (Inputs: x)
            </span>
            <span className="font-mono text-[11px] text-slate-500">{config.domainBadge}</span>
          </div>
          <svg viewBox={`0 0 ${svgLineW} 55`} className="w-full h-auto overflow-visible select-none">
            {/* Shaded domain coverage */}
            {config.domainType === "infinite" && (
              <line x1={linePad} y1="28" x2={svgLineW - linePad} y2="28" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
            )}
            {config.domainType === "right-ray" && config.domainBound !== undefined && (
              <>
                <line x1={toLineX(config.domainBound)} y1="28" x2={svgLineW - linePad} y2="28" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
                <line x1={linePad} y1="28" x2={toLineX(config.domainBound)} y2="28" stroke="#EF4444" strokeWidth="4" strokeOpacity="0.2" strokeDasharray="3 3" />
              </>
            )}
            {config.domainType === "punctured" && config.domainBound !== undefined && (
              <>
                <line x1={linePad} y1="28" x2={toLineX(config.domainBound) - 8} y2="28" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
                <line x1={toLineX(config.domainBound) + 8} y1="28" x2={svgLineW - linePad} y2="28" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
              </>
            )}
            {config.domainType === "double-punctured" && config.domainBound !== undefined && config.domainBound2 !== undefined && (
              <>
                <line x1={linePad} y1="28" x2={toLineX(config.domainBound) - 8} y2="28" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
                <line x1={toLineX(config.domainBound) + 8} y1="28" x2={toLineX(config.domainBound2) - 8} y2="28" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
                <line x1={toLineX(config.domainBound2) + 8} y1="28" x2={svgLineW - linePad} y2="28" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
              </>
            )}
            {config.domainType === "two-rays" && config.domainBound !== undefined && config.domainBound2 !== undefined && (
              <>
                <line x1={linePad} y1="28" x2={toLineX(config.domainBound)} y2="28" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
                <line x1={toLineX(config.domainBound2)} y1="28" x2={svgLineW - linePad} y2="28" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
                <line x1={toLineX(config.domainBound)} y1="28" x2={toLineX(config.domainBound2)} y2="28" stroke="#EF4444" strokeWidth="4" strokeOpacity="0.2" strokeDasharray="3 3" />
              </>
            )}

            {/* Base axis line */}
            <line x1={linePad} y1="28" x2={svgLineW - linePad} y2="28" stroke="#0F172A" strokeWidth="2.5" />

            {/* Left and Right infinity arrows */}
            <polygon points={`${linePad - 12},28 ${linePad},22 ${linePad},34`} fill="#0F172A" />
            <polygon points={`${svgLineW - linePad + 12},28 ${svgLineW - linePad},22 ${svgLineW - linePad},34`} fill="#0F172A" />
            <text x={linePad - 32} y="32" fill="#0F172A" fontSize="12" fontWeight="800">-∞</text>
            <text x={svgLineW - linePad + 18} y="32" fill="#0F172A" fontSize="12" fontWeight="800">+∞</text>

            {/* Ticks */}
            {config.ticks.map((t) => (
              <g key={`d-tick-${t}`} transform={`translate(${toLineX(t)}, 28)`}>
                <line y1="-5" y2="5" stroke="#64748B" strokeWidth="1.5" />
                <text y="18" fill="#64748B" fontSize="10" fontWeight="600" textAnchor="middle">{t}</text>
              </g>
            ))}

            {/* Special bound markers */}
            {config.domainType === "right-ray" && config.domainBound !== undefined && (
              <circle cx={toLineX(config.domainBound)} cy="28" r="5" fill="#10B981" stroke="#0F172A" strokeWidth="2" />
            )}
            {config.domainType === "punctured" && config.domainBound !== undefined && (
              <circle cx={toLineX(config.domainBound)} cy="28" r="5" fill="#FFFFFF" stroke="#EF4444" strokeWidth="2.5" />
            )}
            {config.domainType === "double-punctured" && config.domainBound !== undefined && config.domainBound2 !== undefined && (
              <>
                <circle cx={toLineX(config.domainBound)} cy="28" r="5" fill="#FFFFFF" stroke="#EF4444" strokeWidth="2.5" />
                <circle cx={toLineX(config.domainBound2)} cy="28" r="5" fill="#FFFFFF" stroke="#EF4444" strokeWidth="2.5" />
              </>
            )}
            {config.domainType === "two-rays" && config.domainBound !== undefined && config.domainBound2 !== undefined && (
              <>
                <circle cx={toLineX(config.domainBound)} cy="28" r="5" fill="#10B981" stroke="#0F172A" strokeWidth="2" />
                <circle cx={toLineX(config.domainBound2)} cy="28" r="5" fill="#10B981" stroke="#0F172A" strokeWidth="2" />
              </>
            )}

            {/* Active input dot */}
            {validity.isValid ? (
              <g transform={`translate(${toLineX(xVal)}, 28)`}>
                <circle r="7" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.5" className="animate-pulse" />
                <text y="-12" fill="#065F46" fontSize="11" fontWeight="800" textAnchor="middle">x = {xVal}</text>
              </g>
            ) : (
              <g transform={`translate(${toLineX(xVal)}, 28)`}>
                <circle r="7" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2.5" />
                <text y="-12" fill="#DC2626" fontSize="11" fontWeight="800" textAnchor="middle">x = {xVal} (Excluded)</text>
              </g>
            )}
          </svg>
        </div>

        {/* Range Line */}
        <div className="space-y-1 pt-3 border-t border-slate-200/80">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-teal-700 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-teal-500 inline-block"></span>
              Range Axis (Outputs: g(x) or y)
            </span>
            <span className="font-mono text-[11px] text-slate-500">{config.rangeBadge}</span>
          </div>
          <svg viewBox={`0 0 ${svgLineW} 55`} className="w-full h-auto overflow-visible select-none">
            {/* Shaded range coverage */}
            {config.rangeType === "infinite" && (
              <line x1={linePad} y1="28" x2={svgLineW - linePad} y2="28" stroke="#00D2B4" strokeWidth="8" strokeOpacity="0.3" />
            )}
            {config.rangeType === "right-ray" && config.rangeBound !== undefined && (
              <line x1={toLineX(config.rangeBound)} y1="28" x2={svgLineW - linePad} y2="28" stroke="#00D2B4" strokeWidth="8" strokeOpacity="0.3" />
            )}
            {config.rangeType === "left-ray" && config.rangeBound !== undefined && (
              <line x1={linePad} y1="28" x2={toLineX(config.rangeBound)} y2="28" stroke="#00D2B4" strokeWidth="8" strokeOpacity="0.3" />
            )}
            {config.rangeType === "punctured" && config.rangeBound !== undefined && (
              <>
                <line x1={linePad} y1="28" x2={toLineX(config.rangeBound) - 8} y2="28" stroke="#00D2B4" strokeWidth="8" strokeOpacity="0.3" />
                <line x1={toLineX(config.rangeBound) + 8} y1="28" x2={svgLineW - linePad} y2="28" stroke="#00D2B4" strokeWidth="8" strokeOpacity="0.3" />
              </>
            )}

            {/* Base axis line */}
            <line x1={linePad} y1="28" x2={svgLineW - linePad} y2="28" stroke="#0F172A" strokeWidth="2.5" />

            {/* Left and Right infinity arrows */}
            <polygon points={`${linePad - 12},28 ${linePad},22 ${linePad},34`} fill="#0F172A" />
            <polygon points={`${svgLineW - linePad + 12},28 ${svgLineW - linePad},22 ${svgLineW - linePad},34`} fill="#0F172A" />
            <text x={linePad - 32} y="32" fill="#0F172A" fontSize="12" fontWeight="800">-∞</text>
            <text x={svgLineW - linePad + 18} y="32" fill="#0F172A" fontSize="12" fontWeight="800">+∞</text>

            {/* Ticks */}
            {config.ticks.map((t) => (
              <g key={`r-tick-${t}`} transform={`translate(${toLineX(t)}, 28)`}>
                <line y1="-5" y2="5" stroke="#64748B" strokeWidth="1.5" />
                <text y="18" fill="#64748B" fontSize="10" fontWeight="600" textAnchor="middle">{t}</text>
              </g>
            ))}

            {/* Special bound markers */}
            {config.rangeType === "right-ray" && config.rangeBound !== undefined && (
              <circle cx={toLineX(config.rangeBound)} cy="28" r="5" fill="#00D2B4" stroke="#0F172A" strokeWidth="2" />
            )}
            {config.rangeType === "left-ray" && config.rangeBound !== undefined && (
              <circle cx={toLineX(config.rangeBound)} cy="28" r="5" fill="#FFFFFF" stroke="#00D2B4" strokeWidth="2.5" />
            )}
            {config.rangeType === "punctured" && config.rangeBound !== undefined && (
              <circle cx={toLineX(config.rangeBound)} cy="28" r="5" fill="#FFFFFF" stroke="#EF4444" strokeWidth="2.5" />
            )}

            {/* Active output dot */}
            {validity.isValid && yVal !== null ? (
              <g transform={`translate(${toLineX(yVal)}, 28)`}>
                <circle r="7" fill="#00A890" stroke="#FFFFFF" strokeWidth="2.5" className="animate-pulse" />
                <text y="-12" fill="#00796B" fontSize="11" fontWeight="800" textAnchor="middle">g({xVal}) = {yVal}</text>
              </g>
            ) : (
              <g transform={`translate(${linePad + (svgLineW - 2 * linePad) / 2}, 28)`}>
                <text y="-12" fill="#DC2626" fontSize="11" fontWeight="800" textAnchor="middle">No Output (∉ ℝ)</text>
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Visualizer 2: 2D Cartesian Coordinate Graph */}
      <div className="space-y-3 bg-slate-50/50 p-4 sm:p-5 rounded-2xl border border-slate-200">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">show_chart</span>
          <span>2D Cartesian Coordinate Plane</span>
        </h4>

        <div className="relative w-full overflow-hidden rounded-xl bg-white border border-slate-200">
          <svg viewBox={`0 0 ${svg2DW} ${svg2DH}`} className="w-full h-auto select-none">
            {/* Grid background */}
            <defs>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#F1F5F9" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width={svg2DW} height={svg2DH} fill="url(#grid)" />

            {/* Axes */}
            <line x1={pad2D} y1={toGraphY(0)} x2={svg2DW - pad2D} y2={toGraphY(0)} stroke="#94A3B8" strokeWidth="1.5" />
            <line x1={toGraphX(0)} y1={svg2DH - pad2D} x2={toGraphX(0)} y2={pad2D} stroke="#94A3B8" strokeWidth="1.5" />
            <text x={svg2DW - pad2D + 6} y={toGraphY(0) + 4} fill="#64748B" fontSize="11" fontWeight="700">x</text>
            <text x={toGraphX(0) - 4} y={pad2D - 8} fill="#64748B" fontSize="11" fontWeight="700">y</text>

            {/* Graph Curve for Preset */}
            {renderGraphCurve()}

            {/* Active Point Probe */}
            {validity.isValid && yVal !== null && (
              <g>
                <line
                  x1={toGraphX(xVal)}
                  y1={toGraphY(0)}
                  x2={toGraphX(xVal)}
                  y2={toGraphY(yVal)}
                  stroke="#10B981"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <line
                  x1={toGraphX(0)}
                  y1={toGraphY(yVal)}
                  x2={toGraphX(xVal)}
                  y2={toGraphY(yVal)}
                  stroke="#00A890"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <circle cx={toGraphX(xVal)} cy={toGraphY(yVal)} r="6" fill="#00A890" stroke="#FFFFFF" strokeWidth="2.5" />
                <rect
                  x={toGraphX(xVal) + 8}
                  y={toGraphY(yVal) - 22}
                  width="78"
                  height="18"
                  rx="4"
                  fill="#0F172A"
                  opacity="0.85"
                />
                <text
                  x={toGraphX(xVal) + 47}
                  y={toGraphY(yVal) - 10}
                  fill="#FFFFFF"
                  fontSize="10"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  ({xVal}, {yVal})
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
