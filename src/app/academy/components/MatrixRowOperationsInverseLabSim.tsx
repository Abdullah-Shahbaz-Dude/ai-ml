"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Layers,
  Box,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Activity,
  ArrowRight,
  FileText,
} from "lucide-react";
import Matrix3DSpaceViewer from "./Matrix3DSpaceViewer";

export type Q1PresetKey = "q1-i" | "q1-ii" | "q1-iii";

interface MatrixRowOperationsInverseLabSimProps {
  preset?: Q1PresetKey;
}

interface RowOpStep {
  stepIndex: number;
  operationLatex: string;
  operationTitle: string;
  geometricEffect: string;
  leftMatrix: number[][];
  rightMatrix: number[][];
  leftFractions: string[][];
  rightFractions: string[][];
  highlightRows: number[];
  pivotRow?: number;
}

interface QuestionConfig {
  key: Q1PresetKey;
  label: string;
  defaultA: number[][];
  determinant: number;
  finalInverseFractions: string[][];
  steps: RowOpStep[];
}

function FractionDisplay({ text }: { text: string }) {
  if (!text) return null;
  const fracMatch = text.match(/^(-?)\\frac\{([^}]+)\}\{([^}]+)\}$/);
  if (fracMatch) {
    const isNeg = fracMatch[1] === "-";
    const num = fracMatch[2];
    const den = fracMatch[3];
    return (
      <span className="inline-flex items-center gap-0.5 font-mono">
        {isNeg && <span className="text-sm font-bold mr-0.5">−</span>}
        <span className="inline-flex flex-col items-center justify-center leading-none text-[11px] sm:text-xs">
          <span className="border-b border-slate-400 pb-0.5 px-0.5 font-bold">
            {num}
          </span>
          <span className="pt-0.5 px-0.5 font-bold">{den}</span>
        </span>
      </span>
    );
  }
  return <span>{text}</span>;
}

const QUESTION_DATA: Record<Q1PresetKey, QuestionConfig> = {
  "q1-i": {
    key: "q1-i",
    label: "Part (i)",
    defaultA: [
      [2, 6, -3],
      [0, -2, 0],
      [-2, 5, 6],
    ],
    determinant: -12,
    finalInverseFractions: [
      ["1", "\\frac{17}{4}", "\\frac{1}{2}"],
      ["0", "-\\frac{1}{2}", "0"],
      ["\\frac{1}{3}", "\\frac{11}{6}", "\\frac{1}{3}"],
    ],
    steps: [
      {
        stepIndex: 0,
        operationLatex: "[A \\mid I_3]",
        operationTitle: "Initial Augmented State",
        geometricEffect:
          "Original deformed space. The columns of A form a skewed 3D parallelepiped with volume = 12.00.",
        leftMatrix: [
          [2, 6, -3],
          [0, -2, 0],
          [-2, 5, 6],
        ],
        rightMatrix: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        leftFractions: [
          ["2", "6", "-3"],
          ["0", "-2", "0"],
          ["-2", "5", "6"],
        ],
        rightFractions: [
          ["1", "0", "0"],
          ["0", "1", "0"],
          ["0", "0", "1"],
        ],
        highlightRows: [],
      },
      {
        stepIndex: 1,
        operationLatex: "R_1 \\to \\frac{1}{2} R_1",
        operationTitle: "Row Scaling: Create Pivot 1",
        geometricEffect:
          "Scales Row 1 by 1/2. In 3D space, this stretches/scales vector a₁ along the X axis.",
        leftMatrix: [
          [1, 3, -1.5],
          [0, -2, 0],
          [-2, 5, 6],
        ],
        rightMatrix: [
          [0.5, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        leftFractions: [
          ["1", "3", "-\\frac{3}{2}"],
          ["0", "-2", "0"],
          ["-2", "5", "6"],
        ],
        rightFractions: [
          ["\\frac{1}{2}", "0", "0"],
          ["0", "1", "0"],
          ["0", "0", "1"],
        ],
        highlightRows: [0],
        pivotRow: 0,
      },
      {
        stepIndex: 2,
        operationLatex: "R_3 \\to R_3 + 2 R_1",
        operationTitle: "Row Addition: Eliminate Column 1 Entry",
        geometricEffect:
          "Shears space to eliminate the -2 sub-diagonal entry, aligning Row 3 with the YZ plane.",
        leftMatrix: [
          [1, 3, -1.5],
          [0, -2, 0],
          [0, 11, 3],
        ],
        rightMatrix: [
          [0.5, 0, 0],
          [0, 1, 0],
          [1, 0, 1],
        ],
        leftFractions: [
          ["1", "3", "-\\frac{3}{2}"],
          ["0", "-2", "0"],
          ["0", "11", "3"],
        ],
        rightFractions: [
          ["\\frac{1}{2}", "0", "0"],
          ["0", "1", "0"],
          ["1", "0", "1"],
        ],
        highlightRows: [2],
        pivotRow: 0,
      },
      {
        stepIndex: 3,
        operationLatex: "R_2 \\to -\\frac{1}{2} R_2",
        operationTitle: "Row Scaling: Establish Pivot 1 in Row 2",
        geometricEffect:
          "Normalizes vector a₂ along the Y axis, establishing a perpendicular unit pivot.",
        leftMatrix: [
          [1, 3, -1.5],
          [0, 1, 0],
          [0, 11, 3],
        ],
        rightMatrix: [
          [0.5, 0, 0],
          [0, -0.5, 0],
          [1, 0, 1],
        ],
        leftFractions: [
          ["1", "3", "-\\frac{3}{2}"],
          ["0", "1", "0"],
          ["0", "11", "3"],
        ],
        rightFractions: [
          ["\\frac{1}{2}", "0", "0"],
          ["0", "-\\frac{1}{2}", "0"],
          ["1", "0", "1"],
        ],
        highlightRows: [1],
        pivotRow: 1,
      },
      {
        stepIndex: 4,
        operationLatex: "R_1 \\to R_1 - 3 R_2, \\; R_3 \\to R_3 - 11 R_2",
        operationTitle: "Shear Elimination: Zero Out Column 2",
        geometricEffect:
          "Shears away all off-diagonal tilt in column 2, aligning Rows 1 and 3 with primary coordinate planes.",
        leftMatrix: [
          [1, 0, -1.5],
          [0, 1, 0],
          [0, 0, 3],
        ],
        rightMatrix: [
          [0.5, 1.5, 0],
          [0, -0.5, 0],
          [1, 5.5, 1],
        ],
        leftFractions: [
          ["1", "0", "-\\frac{3}{2}"],
          ["0", "1", "0"],
          ["0", "0", "3"],
        ],
        rightFractions: [
          ["\\frac{1}{2}", "\\frac{3}{2}", "0"],
          ["0", "-\\frac{1}{2}", "0"],
          ["1", "\\frac{11}{2}", "1"],
        ],
        highlightRows: [0, 2],
        pivotRow: 1,
      },
      {
        stepIndex: 5,
        operationLatex: "R_3 \\to \\frac{1}{3} R_3",
        operationTitle: "Row Scaling: Final Pivot 1 in Row 3",
        geometricEffect: "Scales vector a₃ to unit length along the Z axis.",
        leftMatrix: [
          [1, 0, -1.5],
          [0, 1, 0],
          [0, 0, 1],
        ],
        rightMatrix: [
          [0.5, 1.5, 0],
          [0, -0.5, 0],
          [1 / 3, 11 / 6, 1 / 3],
        ],
        leftFractions: [
          ["1", "0", "-\\frac{3}{2}"],
          ["0", "1", "0"],
          ["0", "0", "1"],
        ],
        rightFractions: [
          ["\\frac{1}{2}", "\\frac{3}{2}", "0"],
          ["0", "-\\frac{1}{2}", "0"],
          ["\\frac{1}{3}", "\\frac{11}{6}", "\\frac{1}{3}"],
        ],
        highlightRows: [2],
        pivotRow: 2,
      },
      {
        stepIndex: 6,
        operationLatex: "R_1 \\to R_1 + \\frac{3}{2} R_3",
        operationTitle: "Complete Identity Restoration [I₃ | A⁻¹]",
        geometricEffect:
          "Eliminates the final tilt in Row 1. The left block is now the standard orthogonal unit cube I₃, and the right block is A⁻¹!",
        leftMatrix: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        rightMatrix: [
          [1, 4.25, 0.5],
          [0, -0.5, 0],
          [1 / 3, 11 / 6, 1 / 3],
        ],
        leftFractions: [
          ["1", "0", "0"],
          ["0", "1", "0"],
          ["0", "0", "1"],
        ],
        rightFractions: [
          ["1", "\\frac{17}{4}", "\\frac{1}{2}"],
          ["0", "-\\frac{1}{2}", "0"],
          ["\\frac{1}{3}", "\\frac{11}{6}", "\\frac{1}{3}"],
        ],
        highlightRows: [0],
        pivotRow: 2,
      },
    ],
  },
  "q1-ii": {
    key: "q1-ii",
    label: "Part (ii)",
    defaultA: [
      [1, 2, -1],
      [0, -2, 8],
      [1, 0, 2],
    ],
    determinant: 10,
    finalInverseFractions: [
      ["-\\frac{2}{5}", "-\\frac{2}{5}", "\\frac{7}{5}"],
      ["\\frac{4}{5}", "\\frac{3}{10}", "-\\frac{4}{5}"],
      ["\\frac{1}{5}", "\\frac{1}{5}", "-\\frac{1}{5}"],
    ],
    steps: [
      {
        stepIndex: 0,
        operationLatex: "[A \\mid I_3]",
        operationTitle: "Initial Augmented State",
        geometricEffect: "Skewed 3D parallelepiped with volume = 10.00.",
        leftMatrix: [
          [1, 2, -1],
          [0, -2, 8],
          [1, 0, 2],
        ],
        rightMatrix: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        leftFractions: [
          ["1", "2", "-1"],
          ["0", "-2", "8"],
          ["1", "0", "2"],
        ],
        rightFractions: [
          ["1", "0", "0"],
          ["0", "1", "0"],
          ["0", "0", "1"],
        ],
        highlightRows: [],
      },
      {
        stepIndex: 1,
        operationLatex: "R_3 \\to R_3 - R_1",
        operationTitle: "Row Subtraction: Clear Column 1 in Row 3",
        geometricEffect:
          "Eliminates X-component of Row 3, shearing space toward the YZ plane.",
        leftMatrix: [
          [1, 2, -1],
          [0, -2, 8],
          [0, -2, 3],
        ],
        rightMatrix: [
          [1, 0, 0],
          [0, 1, 0],
          [-1, 0, 1],
        ],
        leftFractions: [
          ["1", "2", "-1"],
          ["0", "-2", "8"],
          ["0", "-2", "3"],
        ],
        rightFractions: [
          ["1", "0", "0"],
          ["0", "1", "0"],
          ["-1", "0", "1"],
        ],
        highlightRows: [2],
        pivotRow: 0,
      },
      {
        stepIndex: 2,
        operationLatex: "R_2 \\to -\\frac{1}{2} R_2",
        operationTitle: "Row Scaling: Establish Pivot 1 in Row 2",
        geometricEffect:
          "Scales Row 2 by -1/2 to normalize the pivot entry in column 2.",
        leftMatrix: [
          [1, 2, -1],
          [0, 1, -4],
          [0, -2, 3],
        ],
        rightMatrix: [
          [1, 0, 0],
          [0, -0.5, 0],
          [-1, 0, 1],
        ],
        leftFractions: [
          ["1", "2", "-1"],
          ["0", "1", "-4"],
          ["0", "-2", "3"],
        ],
        rightFractions: [
          ["1", "0", "0"],
          ["0", "-\\frac{1}{2}", "0"],
          ["-1", "0", "1"],
        ],
        highlightRows: [1],
        pivotRow: 1,
      },
      {
        stepIndex: 3,
        operationLatex: "R_1 \\to R_1 - 2 R_2, \\; R_3 \\to R_3 + 2 R_2",
        operationTitle: "Shear Elimination: Zero Out Column 2",
        geometricEffect:
          "Shears Rows 1 and 3 using Row 2 pivot to clear column 2.",
        leftMatrix: [
          [1, 0, 7],
          [0, 1, -4],
          [0, 0, -5],
        ],
        rightMatrix: [
          [1, 1, 0],
          [0, -0.5, 0],
          [-1, -1, 1],
        ],
        leftFractions: [
          ["1", "0", "7"],
          ["0", "1", "-4"],
          ["0", "0", "-5"],
        ],
        rightFractions: [
          ["1", "1", "0"],
          ["0", "-\\frac{1}{2}", "0"],
          ["-1", "-1", "1"],
        ],
        highlightRows: [0, 2],
        pivotRow: 1,
      },
      {
        stepIndex: 4,
        operationLatex: "R_3 \\to -\\frac{1}{5} R_3",
        operationTitle: "Row Scaling: Final Pivot 1 in Row 3",
        geometricEffect:
          "Scales Row 3 by -1/5 to normalize the final pivot along the Z axis.",
        leftMatrix: [
          [1, 0, 7],
          [0, 1, -4],
          [0, 0, 1],
        ],
        rightMatrix: [
          [1, 1, 0],
          [0, -0.5, 0],
          [0.2, 0.2, -0.2],
        ],
        leftFractions: [
          ["1", "0", "7"],
          ["0", "1", "-4"],
          ["0", "0", "1"],
        ],
        rightFractions: [
          ["1", "1", "0"],
          ["0", "-\\frac{1}{2}", "0"],
          ["\\frac{1}{5}", "\\frac{1}{5}", "-\\frac{1}{5}"],
        ],
        highlightRows: [2],
        pivotRow: 2,
      },
      {
        stepIndex: 5,
        operationLatex: "R_1 \\to R_1 - 7 R_3, \\; R_2 \\to R_2 + 4 R_3",
        operationTitle: "Complete Identity Restoration [I₃ | A⁻¹]",
        geometricEffect:
          "Clears Column 3 in Rows 1 and 2. Restores space to the orthonormal identity unit cube I₃!",
        leftMatrix: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        rightMatrix: [
          [-0.4, -0.4, 1.4],
          [0.8, 0.3, -0.8],
          [0.2, 0.2, -0.2],
        ],
        leftFractions: [
          ["1", "0", "0"],
          ["0", "1", "0"],
          ["0", "0", "1"],
        ],
        rightFractions: [
          ["-\\frac{2}{5}", "-\\frac{2}{5}", "\\frac{7}{5}"],
          ["\\frac{4}{5}", "\\frac{3}{10}", "-\\frac{4}{5}"],
          ["\\frac{1}{5}", "\\frac{1}{5}", "-\\frac{1}{5}"],
        ],
        highlightRows: [0, 1],
        pivotRow: 2,
      },
    ],
  },
  "q1-iii": {
    key: "q1-iii",
    label: "Part (iii)",
    defaultA: [
      [1, 6, 2],
      [2, 13, 0],
      [0, -1, 1],
    ],
    determinant: -3,
    finalInverseFractions: [
      ["-\\frac{13}{3}", "\\frac{8}{3}", "\\frac{26}{3}"],
      ["\\frac{2}{3}", "-\\frac{1}{3}", "-\\frac{4}{3}"],
      ["\\frac{2}{3}", "-\\frac{1}{3}", "-\\frac{1}{3}"],
    ],
    steps: [
      {
        stepIndex: 0,
        operationLatex: "[A \\mid I_3]",
        operationTitle: "Initial Augmented State",
        geometricEffect: "Skewed 3D parallelepiped with volume = 3.00.",
        leftMatrix: [
          [1, 6, 2],
          [2, 13, 0],
          [0, -1, 1],
        ],
        rightMatrix: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        leftFractions: [
          ["1", "6", "2"],
          ["2", "13", "0"],
          ["0", "-1", "1"],
        ],
        rightFractions: [
          ["1", "0", "0"],
          ["0", "1", "0"],
          ["0", "0", "1"],
        ],
        highlightRows: [],
      },
      {
        stepIndex: 1,
        operationLatex: "R_2 \\to R_2 - 2 R_1",
        operationTitle: "Row Subtraction: Clear Column 1 in Row 2",
        geometricEffect:
          "Subtracts 2 times Row 1 from Row 2 to align with the primary axes.",
        leftMatrix: [
          [1, 6, 2],
          [0, 1, -4],
          [0, -1, 1],
        ],
        rightMatrix: [
          [1, 0, 0],
          [-2, 1, 0],
          [0, 0, 1],
        ],
        leftFractions: [
          ["1", "6", "2"],
          ["0", "1", "-4"],
          ["0", "-1", "1"],
        ],
        rightFractions: [
          ["1", "0", "0"],
          ["-2", "1", "0"],
          ["0", "0", "1"],
        ],
        highlightRows: [1],
        pivotRow: 0,
      },
      {
        stepIndex: 2,
        operationLatex: "R_1 \\to R_1 - 6 R_2, \\; R_3 \\to R_3 + R_2",
        operationTitle: "Shear Elimination: Zero Out Column 2",
        geometricEffect:
          "Clears column 2 off-diagonal entries using Row 2 pivot.",
        leftMatrix: [
          [1, 0, 26],
          [0, 1, -4],
          [0, 0, -3],
        ],
        rightMatrix: [
          [13, -6, 0],
          [-2, 1, 0],
          [-2, 1, 1],
        ],
        leftFractions: [
          ["1", "0", "26"],
          ["0", "1", "-4"],
          ["0", "0", "-3"],
        ],
        rightFractions: [
          ["13", "-6", "0"],
          ["-2", "1", "0"],
          ["-2", "1", "1"],
        ],
        highlightRows: [0, 2],
        pivotRow: 1,
      },
      {
        stepIndex: 3,
        operationLatex: "R_3 \\to -\\frac{1}{3} R_3",
        operationTitle: "Row Scaling: Final Pivot 1 in Row 3",
        geometricEffect:
          "Scales Row 3 by -1/3 to normalize the final pivot along the Z axis.",
        leftMatrix: [
          [1, 0, 26],
          [0, 1, -4],
          [0, 0, 1],
        ],
        rightMatrix: [
          [13, -6, 0],
          [-2, 1, 0],
          [2 / 3, -1 / 3, -1 / 3],
        ],
        leftFractions: [
          ["1", "0", "26"],
          ["0", "1", "-4"],
          ["0", "0", "1"],
        ],
        rightFractions: [
          ["13", "-6", "0"],
          ["-2", "1", "0"],
          ["\\frac{2}{3}", "-\\frac{1}{3}", "-\\frac{1}{3}"],
        ],
        highlightRows: [2],
        pivotRow: 2,
      },
      {
        stepIndex: 4,
        operationLatex: "R_1 \\to R_1 - 26 R_3, \\; R_2 \\to R_2 + 4 R_3",
        operationTitle: "Complete Identity Restoration [I₃ | A⁻¹]",
        geometricEffect:
          "Eliminates all remaining tilts in column 3. Space is restored to the orthonormal identity unit cube I₃!",
        leftMatrix: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        rightMatrix: [
          [-13 / 3, 8 / 3, 26 / 3],
          [2 / 3, -1 / 3, -4 / 3],
          [2 / 3, -1 / 3, -1 / 3],
        ],
        leftFractions: [
          ["1", "0", "0"],
          ["0", "1", "0"],
          ["0", "0", "1"],
        ],
        rightFractions: [
          ["-\\frac{13}{3}", "\\frac{8}{3}", "\\frac{26}{3}"],
          ["\\frac{2}{3}", "-\\frac{1}{3}", "-\\frac{4}{3}"],
          ["\\frac{2}{3}", "-\\frac{1}{3}", "-\\frac{1}{3}"],
        ],
        highlightRows: [0, 1],
        pivotRow: 2,
      },
    ],
  },
};

export default function MatrixRowOperationsInverseLabSim({
  preset = "q1-i",
}: MatrixRowOperationsInverseLabSimProps) {
  const [activePreset, setActivePreset] = useState<Q1PresetKey>(preset);
  const [labMode, setLabMode] = useState<
    "step-geometry" | "continuous-morph" | "identity-verify"
  >("step-geometry");

  const qData = QUESTION_DATA[activePreset];

  // Interactive Matrix State
  const [currentA, setCurrentA] = useState<number[][]>(qData.defaultA);

  useEffect(() => {
    setActivePreset(preset);
  }, [preset]);

  useEffect(() => {
    setCurrentA(QUESTION_DATA[activePreset].defaultA);
    setCurrentStep(0);
    setMorphProgress(0);
    setIsPlayingAuto(false);
  }, [activePreset]);

  // Row operations step navigation
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlayingAuto, setIsPlayingAuto] = useState<boolean>(false);
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Geometric Inversion Morph Progress (t in [0, 1])
  const [morphProgress, setMorphProgress] = useState<number>(0);
  const [isMorphPlaying, setIsMorphPlaying] = useState<boolean>(false);
  const morphIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Verification cell selection (r, c)
  const [selectedVerifyCell, setSelectedVerifyCell] = useState<{
    r: number;
    c: number;
  }>({ r: 0, c: 0 });

  // Auto-play for row operations
  useEffect(() => {
    if (isPlayingAuto) {
      autoPlayTimerRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= qData.steps.length - 1) {
            setIsPlayingAuto(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2000);
    } else {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    }
    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isPlayingAuto, qData.steps.length]);

  // Auto-play for continuous inversion morph
  useEffect(() => {
    if (isMorphPlaying) {
      morphIntervalRef.current = setInterval(() => {
        setMorphProgress((prev) => {
          if (prev >= 1) {
            setIsMorphPlaying(false);
            return 1;
          }
          return Math.min(1, +(prev + 0.03).toFixed(3));
        });
      }, 40);
    } else {
      if (morphIntervalRef.current) clearInterval(morphIntervalRef.current);
    }
    return () => {
      if (morphIntervalRef.current) clearInterval(morphIntervalRef.current);
    };
  }, [isMorphPlaying]);

  const handleCellAdjust = (r: number, c: number, delta: number) => {
    setCurrentA((prev) => {
      return prev.map((row, i) =>
        row.map((val, j) => (i === r && j === c ? val + delta : val)),
      );
    });
  };

  const handleResetA = () => {
    setCurrentA(QUESTION_DATA[activePreset].defaultA);
    setCurrentStep(0);
    setMorphProgress(0);
  };

  // Compute live determinant for custom matrix
  const liveDeterminant = useMemo(() => {
    const m = currentA;
    return (
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
  }, [currentA]);

  // Active step data
  const currentStepData =
    qData.steps[Math.min(currentStep, qData.steps.length - 1)];

  // Compute active morphed matrix M(t) = (1 - t) * A + t * I₃
  const continuousMorphedMatrix = useMemo(() => {
    const t = morphProgress;
    return currentA.map((row, r) =>
      row.map((val, c) => {
        const target = r === c ? 1 : 0;
        return +(val * (1 - t) + target * t).toFixed(3);
      }),
    );
  }, [currentA, morphProgress]);

  return (
    <div className="w-full space-y-6">
      {/* =========================== CHAPTER FUNCTION EXERCISE UI HEADER =========================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        {/* Side-by-side horizontal tabs */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs font-mono font-bold shrink-0 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setLabMode("step-geometry")}
            className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 whitespace-nowrap ${
              labMode === "step-geometry"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-teal-400" />
            <span>1. Step Geometry</span>
          </button>

          <button
            type="button"
            onClick={() => setLabMode("continuous-morph")}
            className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 whitespace-nowrap ${
              labMode === "continuous-morph"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <Box className="w-3.5 h-3.5 text-teal-400" />
            <span>2. Space Morph</span>
          </button>

          <button
            type="button"
            onClick={() => setLabMode("identity-verify")}
            className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 whitespace-nowrap ${
              labMode === "identity-verify"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
            <span>3. Product A · A⁻¹</span>
          </button>
        </div>
      </div>

      {/* =========================== TAB 1: GEOMETRIC STEP-BY-STEP INVERSION =========================== */}
      {labMode === "step-geometry" && (
        <div className="space-y-6">
          {/* Stepper Command Deck */}
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
                Step {currentStep} of {qData.steps.length - 1}:
              </span>
              <span className="px-3 py-1 rounded-full bg-[#0F172A] text-white font-mono text-xs font-bold shadow-2xs">
                {currentStepData.operationTitle}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-teal-100 text-teal-900 border border-teal-300 font-mono text-xs font-bold">
                ${currentStepData.operationLatex}$
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep(0)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-mono font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="First Step"
              >
                |&lt;
              </button>
              <button
                type="button"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-mono font-bold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPlayingAuto((prev) => !prev)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  isPlayingAuto
                    ? "bg-amber-500 hover:bg-amber-600 text-white shadow-xs"
                    : "bg-[#0F172A] hover:bg-slate-800 text-white shadow-xs"
                }`}
              >
                {isPlayingAuto ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Auto-Play</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={currentStep >= qData.steps.length - 1}
                onClick={() =>
                  setCurrentStep((prev) =>
                    Math.min(qData.steps.length - 1, prev + 1),
                  )
                }
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-mono font-bold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={currentStep >= qData.steps.length - 1}
                onClick={() => setCurrentStep(qData.steps.length - 1)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-mono font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Final Step"
              >
                &gt;|
              </button>
            </div>
          </div>

          {/* Quick Math Notes: Elementary Row Operations Sequence */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-teal-600" />
                <span>Short Math Notes: Row Reduction Sequence</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">Click any step to jump</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {qData.steps.map((st, sIdx) => {
                const isCurrent = currentStep === sIdx;
                return (
                  <button
                    key={`math-step-${sIdx}`}
                    type="button"
                    onClick={() => {
                      setIsPlayingAuto(false);
                      setCurrentStep(sIdx);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                      isCurrent
                        ? "bg-[#0F172A] text-white border-slate-900 shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:border-teal-400 hover:bg-teal-50/50"
                    }`}
                  >
                    <span className={isCurrent ? "text-teal-400" : "text-slate-400"}>#{sIdx}</span>
                    <span>{st.stepIndex === 0 ? "Initial [A|I]" : st.operationLatex}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Physical Geometric Meaning Card */}
          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 flex items-start gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-600 text-white shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <div className="space-y-0.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-800">
                Geometric Transformation Effect:
              </span>
              <p className="text-xs sm:text-sm text-teal-950 font-sans leading-relaxed">
                {currentStepData.geometricEffect}
              </p>
            </div>
          </div>

          {/* Main Full-Width Visualizer Canvas showing the step's matrix state */}
          <div className="w-full shadow-lg rounded-3xl overflow-hidden">
            <Matrix3DSpaceViewer
              matrixA={currentStepData.leftMatrix}
              labelA={
                currentStep === 0
                  ? "Initial Deformed Matrix A"
                  : currentStep === qData.steps.length - 1
                    ? "Standard Orthogonal Unit Cube I₃"
                    : `Intermediate State: Step ${currentStep}`
              }
              subtitle={
                currentStep === qData.steps.length - 1
                  ? "Inversion Complete: Basis vectors fully straightened into standard orthogonal axes i, j, k."
                  : "Watch the vectors physically untangle and rotate toward standard coordinate axes."
              }
            />
          </div>

          {/* Live Augmented Matrix [A | I] Status Grid */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                  Left Block: Current Matrix
                </span>
                <span className="text-slate-300 font-mono">|</span>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-700">
                  Right Block: Accumulated Inverse Operations
                </span>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-400 hidden sm:inline">
                Format: [ A | I ] → [ I | A⁻¹ ]
              </span>
            </div>

            {/* Clean Fraction Grid */}
            <div className="relative py-2">
              <div className="grid grid-cols-6 gap-2 sm:gap-2.5 max-w-xl mx-auto font-mono">
                {currentStepData.leftFractions.map((leftRow, r) => {
                  const isHighlighted =
                    currentStepData.highlightRows.includes(r);
                  const isPivot = currentStepData.pivotRow === r;
                  const rightRow = currentStepData.rightFractions[r];

                  return (
                    <React.Fragment key={`r-${r}`}>
                      {/* Left 3 columns */}
                      {leftRow.map((val, c) => (
                        <div
                          key={`L-${r}-${c}`}
                          className={`p-2.5 sm:p-3 rounded-xl border text-center text-xs sm:text-sm font-bold shadow-2xs transition-all flex items-center justify-center min-h-[50px] ${
                            isPivot && c === r
                              ? "bg-teal-50 border-teal-400 text-teal-900 ring-2 ring-teal-200"
                              : isHighlighted
                                ? "bg-amber-50/70 border-amber-300 text-amber-950"
                                : "bg-white border-slate-200 text-[#0F172A]"
                          }`}
                        >
                          <FractionDisplay text={val} />
                        </div>
                      ))}

                      {/* Right 3 columns */}
                      {rightRow.map((val, c) => (
                        <div
                          key={`R-${r}-${c}`}
                          className={`p-2.5 sm:p-3 rounded-xl border text-center text-xs sm:text-sm font-bold shadow-2xs transition-all flex items-center justify-center min-h-[50px] ${
                            isHighlighted
                              ? "bg-teal-50/70 border-teal-300 text-teal-950"
                              : "bg-slate-50 border-slate-200 text-slate-800"
                          }`}
                        >
                          <FractionDisplay text={val} />
                        </div>
                      ))}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Vertical Augmented Divider in the middle */}
              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-slate-300 pointer-events-none" />
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-600 flex items-center justify-between">
              <span>
                Progress:{" "}
                <strong className="text-teal-700">
                  {Math.round((currentStep / (qData.steps.length - 1)) * 100)}%
                  Complete
                </strong>
              </span>
              <span>
                {currentStep === qData.steps.length - 1 ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Inverse A⁻¹ Solved</span>
                  </span>
                ) : (
                  <span>Row Operations Active</span>
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =========================== TAB 2: CONTINUOUS SPACE UN-WARPING ANIMATION =========================== */}
      {labMode === "continuous-morph" && (
        <div className="space-y-6">
          {/* Top Control Deck: Matrix A & Animation Slider */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            {/* Matrix A Stepper Grid */}
            <div className="md:col-span-6 p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                  Transform Matrix A (3×3):
                </span>
                <button
                  type="button"
                  onClick={handleResetA}
                  className="text-xs font-mono text-teal-600 hover:text-teal-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset A</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 font-mono text-center max-w-sm mx-auto py-1">
                {currentA.map((row, r) =>
                  row.map((val, c) => (
                    <div
                      key={`a-${r}-${c}`}
                      className="relative group p-2.5 sm:p-3 rounded-2xl border-2 border-slate-200 bg-white transition-all text-sm font-bold shadow-2xs flex flex-col items-center justify-center hover:border-teal-400"
                    >
                      <div className="text-lg sm:text-xl font-bold text-[#0F172A] py-0.5">
                        {val}
                      </div>
                      <div className="flex items-center justify-center gap-1.5 mt-1">
                        <button
                          type="button"
                          onClick={() => handleCellAdjust(r, c, -1)}
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-2xs"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCellAdjust(r, c, 1)}
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-2xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )),
                )}
              </div>

              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs font-mono text-slate-600 flex items-center justify-between">
                <span>Determinant det(A):</span>
                <span className="font-bold text-teal-600 text-base">
                  {liveDeterminant}
                </span>
              </div>
            </div>

            {/* Animation Slider & Explanation */}
            <div className="md:col-span-6 flex flex-col justify-between p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>The Geometry of Inversion: Un-Shearing Space</span>
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  The original matrix A deforms orthogonal space into a skewed
                  3D parallelepiped. Applying the inverse A⁻¹ un-shears the
                  vectors and restores the standard unit axes e₁, e₂, e₃.
                </p>
              </div>

              {/* Slider & Play Button */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">
                    Space Un-Warping Progress:
                  </span>
                  <span className="text-teal-300 font-bold">
                    {morphProgress === 0
                      ? "Original Operator A"
                      : morphProgress === 1
                        ? "Restored Identity I₃"
                        : `${Math.round(morphProgress * 100)}% Inverse Un-Warp`}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (morphProgress >= 1) setMorphProgress(0);
                      setIsMorphPlaying((prev) => !prev);
                    }}
                    className="p-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white shadow-xs cursor-pointer transition-all"
                  >
                    {isMorphPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={morphProgress}
                    onChange={(e) => {
                      setIsMorphPlaying(false);
                      setMorphProgress(parseFloat(e.target.value));
                    }}
                    className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
                  />
                  <button
                    type="button"
                    onClick={() => setMorphProgress(0)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Full Width Visualizer Canvas */}
          <div className="w-full shadow-lg rounded-3xl overflow-hidden">
            <Matrix3DSpaceViewer
              matrixA={continuousMorphedMatrix}
              labelA={
                morphProgress === 1
                  ? "Standard Identity Basis I₃"
                  : morphProgress === 0
                    ? "Transformed Matrix A"
                    : `M(t) = ${(1 - morphProgress).toFixed(2)}A + ${morphProgress.toFixed(2)}I₃`
              }
              subtitle={`Volume: ${(Math.abs(liveDeterminant) * (1 - morphProgress) + 1.0 * morphProgress).toFixed(2)} — Switch between 3D View and Flat Plan View anytime.`}
            />
          </div>
        </div>
      )}

      {/* =========================== TAB 3: PRODUCT IDENTITY VERIFICATION =========================== */}
      {labMode === "identity-verify" && (
        <div className="space-y-6">
          <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                Matrix Identity Law: A · A⁻¹ = I₃
              </span>
              <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-teal-100 text-teal-800 font-bold">
                Kronecker Delta
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 font-sans leading-relaxed">
              Click any element of the identity product matrix below to inspect
              why the dot product of Row i in A and Column j in A⁻¹ yields
              exactly 1 on the diagonal and 0 on off-diagonals.
            </p>
          </div>

          {/* Verification Multiplier Display */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Matrix A */}
            <div className="lg:col-span-4 p-4 rounded-3xl bg-white border border-slate-200 text-center space-y-2">
              <div className="text-xs font-mono font-bold text-slate-700">
                Original Matrix A:
              </div>
              <div className="grid grid-cols-3 gap-1.5 font-mono max-w-[200px] mx-auto">
                {currentA.map((row, r) =>
                  row.map((val, c) => {
                    const isSelectedRow = selectedVerifyCell.r === r;
                    return (
                      <div
                        key={`ma-${r}-${c}`}
                        className={`p-2 rounded-xl text-xs font-bold border transition-all ${
                          isSelectedRow
                            ? "bg-amber-100 border-amber-400 text-amber-900 font-extrabold"
                            : "bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        {val}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>

            <div className="lg:col-span-1 text-center font-bold text-xl text-slate-400">
              ×
            </div>

            {/* Matrix A⁻¹ */}
            <div className="lg:col-span-4 p-4 rounded-3xl bg-white border border-slate-200 text-center space-y-2">
              <div className="text-xs font-mono font-bold text-teal-700">
                Calculated Inverse A⁻¹:
              </div>
              <div className="grid grid-cols-3 gap-1.5 font-mono max-w-[240px] mx-auto">
                {qData.finalInverseFractions.map((row, r) =>
                  row.map((val, c) => {
                    const isSelectedCol = selectedVerifyCell.c === c;
                    return (
                      <div
                        key={`mai-${r}-${c}`}
                        className={`p-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center min-h-[44px] ${
                          isSelectedCol
                            ? "bg-teal-100 border-teal-400 text-teal-900 font-extrabold"
                            : "bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <FractionDisplay text={val} />
                      </div>
                    );
                  }),
                )}
              </div>
            </div>

            <div className="lg:col-span-1 text-center font-bold text-xl text-slate-400">
              =
            </div>

            {/* Result Identity I₃ */}
            <div className="lg:col-span-2 p-4 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-2 text-white">
              <div className="text-xs font-mono font-bold text-teal-300">
                Identity Matrix I₃:
              </div>
              <div className="grid grid-cols-3 gap-1.5 font-mono max-w-[150px] mx-auto">
                {[0, 1, 2].map((r) =>
                  [0, 1, 2].map((c) => {
                    const isSelected =
                      selectedVerifyCell.r === r && selectedVerifyCell.c === c;
                    const val = r === c ? 1 : 0;
                    return (
                      <button
                        key={`res-${r}-${c}`}
                        type="button"
                        onClick={() => setSelectedVerifyCell({ r, c })}
                        className={`p-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                          isSelected
                            ? "bg-teal-400 text-slate-950 border-white ring-2 ring-teal-300"
                            : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {val}
                      </button>
                    );
                  }),
                )}
              </div>
            </div>
          </div>

          {/* Interactive Dot Product Breakdown Card */}
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold text-teal-400 uppercase tracking-wider">
                Dot Product Calculation: (Row {selectedVerifyCell.r + 1} of A) ·
                (Column {selectedVerifyCell.c + 1} of A⁻¹)
              </span>
              <span className="px-2.5 py-0.5 rounded bg-slate-800 text-xs font-mono font-bold text-slate-300">
                Entry ({selectedVerifyCell.r + 1}, {selectedVerifyCell.c + 1}) ={" "}
                {selectedVerifyCell.r === selectedVerifyCell.c ? "1" : "0"}
              </span>
            </div>

            <div className="text-xs font-mono text-slate-300 space-y-1">
              <div>
                Row {selectedVerifyCell.r + 1} = [
                {currentA[selectedVerifyCell.r].join(", ")}]
              </div>
              <div className="flex items-center gap-1.5">
                <span>Column {selectedVerifyCell.c + 1} = [</span>
                {qData.finalInverseFractions.map((row, idx) => (
                  <span key={idx} className="inline-flex items-center">
                    <FractionDisplay text={row[selectedVerifyCell.c]} />
                    {idx < 2 && <span className="mr-1">,</span>}
                  </span>
                ))}
                <span>]</span>
              </div>
              <div className="text-teal-300 font-bold pt-1">
                {selectedVerifyCell.r === selectedVerifyCell.c
                  ? "✓ Unit Normalization: The vector components combine to exactly 1.00."
                  : "✓ Orthogonal Cancellation: The positive and negative terms cancel out to exactly 0.00."}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
