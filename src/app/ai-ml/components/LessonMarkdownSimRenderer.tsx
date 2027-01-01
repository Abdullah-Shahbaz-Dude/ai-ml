"use client";

import UniformAccelerationSim from "@/app/academy/components/UniformAccelerationSim";
import FunctionVendingMachineSim from "@/app/academy/components/FunctionVendingMachineSim";
import OneToOneMachineSim from "@/app/academy/components/OneToOneMachineSim";
import GeometricFunctionMachineSim, { type GeometricPart } from "@/app/academy/components/GeometricFunctionMachineSim";
import FunctionEvaluationGraphSim, { type Q1Part } from "@/app/academy/components/FunctionEvaluationGraphSim";
import FallingStoneSim, { type FallingStonePart } from "@/app/academy/components/FallingStoneSim";
import DesmosEmbed from "@/app/academy/components/DesmosEmbed";
import FunctionDependencySim, { type DependencyMode } from "@/app/academy/components/FunctionDependencySim";
import DomainCodomainRangeSim from "@/app/academy/components/DomainCodomainRangeSim";
import EulerFunctionMachineSim from "@/app/academy/components/EulerFunctionMachineSim";
import VerticalLineTestSim from "@/app/academy/components/VerticalLineTestSim";
import PiecewiseFunctionSim from "@/app/academy/components/PiecewiseFunctionSim";
import IntersectionGraphSim, { type IntersectionMode } from "@/app/academy/components/IntersectionGraphSim";
import RootFunctionGraphSim, { type RootMode } from "@/app/academy/components/RootFunctionGraphSim";
import RealLifeGrowthDecaySim, { type ApplicationMode } from "@/app/academy/components/RealLifeGrowthDecaySim";
import DomainRangeNumberLineSim from "@/app/academy/components/DomainRangeNumberLineSim";
import CubicParameterSim from "@/app/academy/components/CubicParameterSim";
import DifferenceQuotientSim, { type DifferenceQuotientPart } from "@/app/academy/components/DifferenceQuotientSim";
import FunctionBijectivitySim, { type BijectivityPreset } from "@/app/academy/components/FunctionBijectivitySim";
import RadioactiveDecaySim from "@/app/academy/components/RadioactiveDecaySim";
import LakePollutionDecaySim, { type LakeDecayPart } from "@/app/academy/components/LakePollutionDecaySim";
import BuildingTreeRaceSim, { type BuildingTreePart } from "@/app/academy/components/BuildingTreeRaceSim";
import StockGrowthSim, { type StockGrowthPart } from "@/app/academy/components/StockGrowthSim";
import QuadraticVertexSim, { type VertexPresetKey } from "@/app/academy/components/QuadraticVertexSim";
import InteractiveFunctionPlotter from "@/app/academy/components/InteractiveFunctionPlotter";
import PartialFractionsExplorer from "@/app/academy/components/PartialFractionsExplorer";
import QuadraticExplorerSim, { type QuadraticExplorerMode } from "@/app/academy/components/QuadraticExplorerSim";
import QuadraticInverseSim, { type InversePresetKey } from "@/app/academy/components/QuadraticInverseSim";
import AbsoluteValueQuadraticSim, { type AbsolutePresetKey } from "@/app/academy/components/AbsoluteValueQuadraticSim";
import ReducibleQuadraticSim, { type ReduciblePresetKey } from "@/app/academy/components/ReducibleQuadraticSim";
import QuadraticWordProblemSim, { type WordProblemPresetKey } from "@/app/academy/components/QuadraticWordProblemSim";
import BrakingDistanceSim from "@/app/academy/components/BrakingDistanceSim";
import RocketTrajectorySim from "@/app/academy/components/RocketTrajectorySim";
import MatrixMultiplicationLabSim from "@/app/academy/components/MatrixMultiplicationLabSim";
import MatrixArithmeticGridSim from "@/app/academy/components/MatrixArithmeticGridSim";
import MatrixCommutatorGeometrySim from "@/app/academy/components/MatrixCommutatorGeometrySim";
import MatrixPolynomialAlgebraSim from "@/app/academy/components/MatrixPolynomialAlgebraSim";
import MatrixCofactorLabSim from "@/app/academy/components/MatrixCofactorLabSim";
import MatrixDeterminantRootLabSim from "@/app/academy/components/MatrixDeterminantRootLabSim";
import MatrixGramAndInverseLabSim from "@/app/academy/components/MatrixGramAndInverseLabSim";
import MatrixRowOperationsInverseLabSim from "@/app/academy/components/MatrixRowOperationsInverseLabSim";
import NeuronLabSim from "@/app/academy/components/NeuronLabSim";
import ActivationDerivativePlotterSim from "@/app/academy/components/ActivationDerivativePlotterSim";
import SeismometerResponseSim from "@/app/academy/components/SeismometerResponseSim";
import CollapsibleSimCard from "@/app/academy/components/CollapsibleSimCard";

import type { LessonSimAttrs } from "./lessonSimTypes";
import styles from "./SimulationSurface.module.css";
import { canRenderSimulation, type SimulationRenderContext } from "./simulationVisibility";

type Props = { attrs: LessonSimAttrs; idx: number; context?: SimulationRenderContext };

export default function LessonMarkdownSimRenderer({ attrs, idx, context = "lesson" }: Props) {
  if (!canRenderSimulation(context)) return null;
  const block = { attrs };
  const renderSimElement = () => {
    if (block.attrs.simType === "partial-fractions") {
      return <PartialFractionsExplorer key={`sim-partial-fractions-${idx}-${block.attrs.preset}`} preset={block.attrs.preset} />;
    }
    if (
      block.attrs.simType === "interactive-graph" ||
      (block.attrs.simType === "function-graph" &&
        Boolean(block.attrs.expr || block.attrs.expression))
    ) {
      return (
        <InteractiveFunctionPlotter
          key={`sim-fn-graph-${idx}`}
          expr={block.attrs.expr || block.attrs.expression || "x^2"}
          labels={block.attrs.labels}
          title={block.attrs.title}
          xmin={block.attrs.xmin}
          xmax={block.attrs.xmax}
          ymin={block.attrs.ymin}
          ymax={block.attrs.ymax}
          xsym={block.attrs.xsym}
          color={block.attrs.color}
          points={block.attrs.points}
        />
      );
    }
    if (
      block.attrs.simType === "quadratic-anatomy" ||
      block.attrs.simType === "quadratic-vertex-transform" ||
      block.attrs.simType === "quadratic-discriminant" ||
      block.attrs.simType === "quadratic-explorer"
    ) {
      const mode: QuadraticExplorerMode =
        block.attrs.simType === "quadratic-vertex-transform" || block.attrs.mode === "vertex-form"
          ? "vertex-form"
          : block.attrs.simType === "quadratic-discriminant" || block.attrs.mode === "discriminant"
            ? "discriminant"
            : "anatomy";
      return <QuadraticExplorerSim key={`sim-qexp-${idx}-${mode}`} mode={mode} />;
    }
    if (block.attrs.simType === "uniform-acceleration") {
    return (
      <UniformAccelerationSim
        key={`sim-${idx}`}
        vi={block.attrs.vi}
        a={block.attrs.a}
        t={block.attrs.t}
        vf={block.attrs.vf}
        s={block.attrs.s}
      />
    );
  }
  if (
    block.attrs.simType === "vending-machine" ||
    block.attrs.simType === "function-vending-machine"
  ) {
    return <FunctionVendingMachineSim key={`sim-${idx}`} />;
  }
  if (
    block.attrs.simType === "function-dependency" ||
    block.attrs.simType === "leibniz-dependency" ||
    block.attrs.simType === "leibniz-machine"
  ) {
    return (
      <FunctionDependencySim
        key={`sim-${idx}`}
        initialMode={(block.attrs.mode as DependencyMode) ?? "square"}
      />
    );
  }
  if (
    block.attrs.simType === "domain-range" ||
    block.attrs.simType === "domain-codomain-range"
  ) {
    return <DomainCodomainRangeSim key={`sim-${idx}`} />;
  }
  if (
    block.attrs.simType === "euler-machine" ||
    block.attrs.simType === "notation-machine"
  ) {
    return (
      <EulerFunctionMachineSim
        key={`sim-euler-${idx}-${block.attrs.part ?? "i"}`}
        initialSubpart={(block.attrs.part as any) ?? "i"}
      />
    );
  }
  if (
    block.attrs.simType === "vertical-line-test" ||
    block.attrs.simType === "vertical-line-sim"
  ) {
    return <VerticalLineTestSim key={`sim-${idx}`} />;
  }
  if (
    block.attrs.simType === "piecewise-function" ||
    block.attrs.simType === "piecewise-sim"
  ) {
    return <PiecewiseFunctionSim key={`sim-${idx}`} />;
  }
  if (
    block.attrs.simType === "one-to-one-machine" ||
    block.attrs.simType === "number-machine"
  ) {
    return <OneToOneMachineSim key={`sim-${idx}`} />;
  }
  if (
    block.attrs.simType === "geometric-machine" ||
    block.attrs.simType === "geometric-functions-sim"
  ) {
    return (
      <GeometricFunctionMachineSim
        key={`sim-geom-${idx}-${block.attrs.part ?? "all"}`}
        initialPart={block.attrs.part as GeometricPart}
        allowSwitching={!block.attrs.part}
      />
    );
  }
  if (
    block.attrs.simType === "function-graph" ||
    block.attrs.simType === "function-evaluation-graph"
  ) {
    return (
      <FunctionEvaluationGraphSim
        key={`sim-graph-${idx}-${block.attrs.part ?? "all"}`}
        initialPart={block.attrs.part as Q1Part}
        allowSwitching={!block.attrs.part}
      />
    );
  }
  if (
    block.attrs.simType === "falling-stone" ||
    block.attrs.simType === "stone-fall"
  ) {
    return (
      <FallingStoneSim
        key={`sim-stone-${idx}-${block.attrs.part ?? "all"}`}
        initialPart={block.attrs.part as FallingStonePart}
        allowSwitching={!block.attrs.part}
      />
    );
  }
  if (
    block.attrs.simType === "desmos" ||
    block.attrs.simType === "graphing-calculator"
  ) {
    return (
      <DesmosEmbed
        key={`sim-desmos-${idx}`}
        expression={block.attrs.expression}
        title={block.attrs.title}
      />
    );
  }
  if (
    block.attrs.simType === "intersection-graph" ||
    block.attrs.simType === "linear-intersection-sim" ||
    block.attrs.simType === "intersecting-points-sim"
  ) {
    return (
      <IntersectionGraphSim
        key={`sim-intersect-${idx}-${block.attrs.preset ?? ""}-${block.attrs.mode ?? ""}`}
        initialMode={(block.attrs.mode as IntersectionMode) ?? "axes"}
        initialPreset={block.attrs.preset}
        allowSwitching={!block.attrs.preset}
      />
    );
  }
  if (
    block.attrs.simType === "root-function-graph" ||
    block.attrs.simType === "root-graph-sim" ||
    block.attrs.simType === "square-root-graph" ||
    block.attrs.simType === "cube-root-graph"
  ) {
    const initialMode: RootMode =
      block.attrs.simType === "cube-root-graph" || block.attrs.mode === "cube-root"
        ? "cube-root"
        : "square-root";
    return (
      <RootFunctionGraphSim
        key={`sim-root-${idx}-${block.attrs.preset ?? ""}-${initialMode}`}
        initialMode={initialMode}
        initialPreset={block.attrs.preset}
        allowSwitching={!block.attrs.preset}
      />
    );
  }
  if (
    block.attrs.simType === "seismometer" ||
    block.attrs.simType === "inertial-seismometer" ||
    block.attrs.simType === "seismometer-response"
  ) {
    return <SeismometerResponseSim key={`sim-seismo-${idx}`} />;
  }
  if (
    block.attrs.simType === "radioactive-decay" ||
    block.attrs.simType === "half-life-animation" ||
    (block.attrs.simType === "real-life-growth-decay" && block.attrs.mode === "half-life")
  ) {
    return <RadioactiveDecaySim key={`sim-decay-${idx}`} />;
  }
  if (
    block.attrs.simType === "lake-pollution" ||
    block.attrs.simType === "lake-decay" ||
    block.attrs.simType === "pollutant-decay" ||
    (block.attrs.simType === "real-life-growth-decay" && block.attrs.mode === "lake-decay")
  ) {
    return (
      <LakePollutionDecaySim
        key={`sim-lake-${idx}-${block.attrs.part ?? "all"}`}
        initialPart={(block.attrs.part as LakeDecayPart) ?? "all"}
        allowSwitching={!block.attrs.part}
      />
    );
  }
  if (
    block.attrs.simType === "building-tree-race" ||
    block.attrs.simType === "building-tree" ||
    (block.attrs.simType === "real-life-growth-decay" && block.attrs.mode === "building-tree")
  ) {
    return (
      <BuildingTreeRaceSim
        key={`sim-btr-${idx}-${block.attrs.part ?? "all"}`}
        initialPart={(block.attrs.part as BuildingTreePart) ?? "all"}
        allowSwitching={!block.attrs.part}
      />
    );
  }
  if (
    block.attrs.simType === "stock-growth" ||
    block.attrs.simType === "stock-price" ||
    (block.attrs.simType === "real-life-growth-decay" && block.attrs.mode === "stock-growth")
  ) {
    return (
      <StockGrowthSim
        key={`sim-stock-${idx}-${block.attrs.part ?? "all"}`}
        initialPart={(block.attrs.part as StockGrowthPart) ?? "all"}
        allowSwitching={!block.attrs.part}
      />
    );
  }
  if (
    block.attrs.simType === "real-life-growth-decay" ||
    block.attrs.simType === "growth-decay-sim" ||
    block.attrs.simType === "application-graph"
  ) {
    return (
      <RealLifeGrowthDecaySim
        key={`sim-growth-${idx}-${block.attrs.mode ?? ""}`}
        initialMode={(block.attrs.mode as ApplicationMode) ?? "stock-growth"}
        allowSwitching={!block.attrs.mode}
      />
    );
  }
  if (
    block.attrs.simType === "domain-range-number-line" ||
    block.attrs.simType === "number-line-sim" ||
    block.attrs.simType === "real-number-line"
  ) {
    return (
      <DomainRangeNumberLineSim
        key={`sim-numline-${idx}-${block.attrs.preset ?? ""}`}
        preset={block.attrs.preset as any}
      />
    );
  }
  if (
    block.attrs.simType === "cubic-parameter-sim" ||
    block.attrs.simType === "polynomial-parameter-sim"
  ) {
    return (
      <CubicParameterSim
        key={`sim-cubic-${idx}`}
        initialA={block.attrs.a}
        initialB={block.attrs.b}
      />
    );
  }
  if (
    block.attrs.simType === "difference-quotient" ||
    block.attrs.simType === "difference-quotient-sim" ||
    block.attrs.simType === "secant-tangent-sim"
  ) {
    return (
      <DifferenceQuotientSim
        key={`sim-dq-${idx}-${block.attrs.part ?? "all"}`}
        initialPart={block.attrs.part as DifferenceQuotientPart}
        allowSwitching={!block.attrs.part}
      />
    );
  }
  if (
    block.attrs.simType === "function-bijectivity" ||
    block.attrs.simType === "bijectivity-sim" ||
    block.attrs.simType === "horizontal-line-test"
  ) {
    return (
      <FunctionBijectivitySim
        key={`sim-bij-${idx}-${block.attrs.preset ?? "all"}`}
        initialPreset={block.attrs.preset as BijectivityPreset}
        allowSwitching={!block.attrs.preset}
      />
    );
  }
  if (
    block.attrs.simType === "quadratic-vertex" ||
    block.attrs.simType === "quadratic-vertex-sim" ||
    block.attrs.simType === "quadratic-parabola"
  ) {
    return (
      <QuadraticVertexSim
        key={`sim-qvertex-${idx}-${block.attrs.preset ?? ""}`}
        initialPreset={block.attrs.preset as VertexPresetKey}
        allowSwitching={!block.attrs.preset}
      />
    );
  }
  if (
    block.attrs.simType === "quadratic-inverse" ||
    block.attrs.simType === "quadratic-inverse-sim" ||
    block.attrs.simType === "inverse-parabola"
  ) {
    return (
      <QuadraticInverseSim
        key={`sim-qinv-${idx}-${block.attrs.preset ?? ""}`}
        initialPreset={block.attrs.preset as InversePresetKey}
        allowSwitching={!block.attrs.preset}
      />
    );
  }
  if (
    block.attrs.simType === "absolute-quadratic" ||
    block.attrs.simType === "absolute-value-quadratic" ||
    block.attrs.simType === "folded-parabola"
  ) {
    return (
      <AbsoluteValueQuadraticSim
        key={`sim-qabs-${idx}-${block.attrs.preset ?? ""}`}
        initialPreset={block.attrs.preset as AbsolutePresetKey}
        allowSwitching={!block.attrs.preset}
      />
    );
  }
  if (
    block.attrs.simType === "reducible-quadratic" ||
    block.attrs.simType === "reducible-quadratic-sim" ||
    block.attrs.simType === "quadratic-reducible"
  ) {
    return (
      <ReducibleQuadraticSim
        key={`sim-qred-${idx}-${block.attrs.preset ?? ""}`}
        initialPreset={block.attrs.preset as ReduciblePresetKey}
      />
    );
  }
  if (
    block.attrs.simType === "word-problem" ||
    block.attrs.simType === "quadratic-word-problem" ||
    block.attrs.simType === "word-problem-sim"
  ) {
    return (
      <QuadraticWordProblemSim
        key={`sim-qword-${idx}-${block.attrs.preset ?? ""}`}
        initialPreset={block.attrs.preset as WordProblemPresetKey}
      />
    );
  }
  if (
    block.attrs.simType === "braking-distance" ||
    block.attrs.simType === "braking-sim" ||
    block.attrs.simType === "car-braking"
  ) {
    return (
      <BrakingDistanceSim
        key={`sim-qbrake-${idx}`}
      />
    );
  }
  if (
    block.attrs.simType === "rocket-trajectory" ||
    block.attrs.simType === "rocket-sim" ||
    block.attrs.simType === "rocket-flight"
  ) {
    return (
      <RocketTrajectorySim
        key={`sim-qrocket-${idx}`}
      />
    );
  }
  if (
    block.attrs.simType === "matrix-multiplication-lab" ||
    block.attrs.simType === "matrix-mult" ||
    block.attrs.simType === "matrix-multiplication"
  ) {
    return (
      <MatrixMultiplicationLabSim
        key={`sim-matmul-${idx}-${block.attrs.preset ?? ""}`}
        preset={block.attrs.preset as any}
      />
    );
  }
  if (
    block.attrs.simType === "matrix-arithmetic-grid" ||
    block.attrs.simType === "matrix-arithmetic" ||
    block.attrs.simType === "matrix-transpose"
  ) {
    return (
      <MatrixArithmeticGridSim
        key={`sim-matarith-${idx}-${block.attrs.preset ?? ""}`}
        preset={block.attrs.preset as any}
      />
    );
  }
  if (
    block.attrs.simType === "matrix-commutator-geometry" ||
    block.attrs.simType === "matrix-commutator" ||
    block.attrs.simType === "matrix-geometry"
  ) {
    return (
      <MatrixCommutatorGeometrySim
        key={`sim-matcomm-${idx}-${block.attrs.preset ?? ""}`}
        preset={block.attrs.preset as any}
      />
    );
  }
  if (
    block.attrs.simType === "matrix-polynomial-algebra" ||
    block.attrs.simType === "matrix-polynomial" ||
    block.attrs.simType === "matrix-algebra"
  ) {
    return (
      <MatrixPolynomialAlgebraSim
        key={`sim-matpoly-${idx}-${block.attrs.preset ?? ""}`}
        preset={block.attrs.preset as any}
      />
    );
  }
  if (
    block.attrs.simType === "matrix-cofactor-lab" ||
    block.attrs.simType === "matrix-cofactor" ||
    block.attrs.simType === "matrix-homogeneity"
  ) {
    return (
      <MatrixCofactorLabSim
        key={`sim-matcofactor-${idx}-${block.attrs.preset ?? ""}`}
        preset={block.attrs.preset as any}
      />
    );
  }
  if (
    block.attrs.simType === "matrix-determinant-root-lab" ||
    block.attrs.simType === "matrix-determinant-roots" ||
    block.attrs.simType === "matrix-roots" ||
    block.attrs.simType === "matrix-singular"
  ) {
    return (
      <MatrixDeterminantRootLabSim
        key={`sim-matroot-${idx}-${block.attrs.preset ?? ""}`}
        preset={block.attrs.preset as any}
      />
    );
  }
  if (
    block.attrs.simType === "matrix-gram-inverse-lab" ||
    block.attrs.simType === "matrix-gram-inverse" ||
    block.attrs.simType === "matrix-gram" ||
    block.attrs.simType === "matrix-inverse"
  ) {
    return (
      <MatrixGramAndInverseLabSim
        key={`sim-matgraminv-${idx}-${block.attrs.preset ?? ""}`}
        preset={block.attrs.preset as any}
      />
    );
  }
  if (
    block.attrs.simType === "matrix-row-operations-inverse-lab" ||
    block.attrs.simType === "matrix-row-inverse" ||
    block.attrs.simType === "matrix-row-operations" ||
    block.attrs.simType === "matrix-gauss-jordan"
  ) {
    return (
      <MatrixRowOperationsInverseLabSim
        key={`sim-rowinv-${idx}-${block.attrs.preset ?? ""}`}
        preset={block.attrs.preset as any}
      />
    );
  }
  if (
    block.attrs.simType === "neuron-lab" ||
    block.attrs.simType === "neuron-laboratory" ||
    block.attrs.simType === "neuron-sim" ||
    block.attrs.simType === "artificial-neuron"
  ) {
    return <NeuronLabSim key={`sim-neuron-${idx}`} />;
  }
  if (
    block.attrs.simType === "activation-plotter" ||
    block.attrs.simType === "activation-derivative-plotter" ||
    block.attrs.simType === "activation-response" ||
    block.attrs.simType === "relu-plotter"
  ) {
    return <ActivationDerivativePlotterSim key={`sim-actplot-${idx}`} />;
  }
  return null;
  };
  const element=renderSimElement();
  if(!element)return null;
  const type=attrs.simType||"simulation";
  const family=type.startsWith("matrix")?"matrix":/graph|quadratic|cubic|plotter|fraction|intersection|vertical-line|difference-quotient|bijectivity/.test(type)?"graph":"model";
  return <div className={styles.surface} data-simulation-type={type} data-simulation-family={family}>{element}</div>;
}
