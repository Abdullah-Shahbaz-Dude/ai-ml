"use client";

import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { LabPreview } from "@/components/lab/LabPreview";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Sparkles,
  Network,
  Compass,
  Database,
  Binary,
  Rocket,
  Flame,
  BarChart2,
  Waves,
  Zap,
  Beaker,
  Dna,
  Gamepad2,
  Search,
  CheckCircle2,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Layers,
  Calculator,
  TrendingUp,
  Atom,
  Workflow,
  Cpu,
  RefreshCw,
  ArrowLeft,
  X,
  Brain,
  BookOpen,
  LayoutGrid,
  List,
  ArrowRight,
} from "lucide-react";

// AI Workstations
const NeuralPlayground = dynamic(() => import("@/components/lab/NeuralPlayground").then((m) => m.NeuralPlayground), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const AttentionStudio = dynamic(() => import("@/components/lab/AttentionStudio").then((m) => m.AttentionStudio), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const ConvolutionStudio = dynamic(() => import("@/components/lab/ConvolutionStudio").then((m) => m.ConvolutionStudio), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const OptimizerArena = dynamic(() => import("@/components/lab/OptimizerArena").then((m) => m.OptimizerArena), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const VectorRagExplorer = dynamic(() => import("@/components/lab/VectorRagExplorer").then((m) => m.VectorRagExplorer), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const TokenSamplerStudio = dynamic(() => import("@/components/lab/TokenSamplerStudio").then((m) => m.TokenSamplerStudio), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const QuantizationStudio = dynamic(() => import("@/components/lab/QuantizationStudio").then((m) => m.QuantizationStudio), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const ReinforcementLearningLab = dynamic(() => import("@/components/lab/ReinforcementLearningLab").then((m) => m.ReinforcementLearningLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const DiffusionNoiseLab = dynamic(() => import("@/components/lab/DiffusionNoiseLab").then((m) => m.DiffusionNoiseLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const LoRAAdapterLab = dynamic(() => import("@/components/lab/LoRAAdapterLab").then((m) => m.LoRAAdapterLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const MixtureOfExpertsLab = dynamic(() => import("@/components/lab/MixtureOfExpertsLab").then((m) => m.MixtureOfExpertsLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const PromptHallucinationLab = dynamic(() => import("@/components/lab/PromptHallucinationLab").then((m) => m.PromptHallucinationLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const AgenticToolCallStudio = dynamic(() => import("@/components/lab/AgenticToolCallStudio").then((m) => m.AgenticToolCallStudio), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });

// STEM Workstations
// Physics
const KinematicsSimulator = dynamic(() => import("@/components/lab/stem/KinematicsSimulator").then((m) => m.KinematicsSimulator), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const WaveOpticsLab = dynamic(() => import("@/components/lab/stem/WaveOpticsLab").then((m) => m.WaveOpticsLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const ElectricCircuitLab = dynamic(() => import("@/components/lab/stem/ElectricCircuitLab").then((m) => m.ElectricCircuitLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const IdealGasCarnotLab = dynamic(() => import("@/components/lab/stem/IdealGasCarnotLab").then((m) => m.IdealGasCarnotLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const LorentzElectromagnetismLab = dynamic(() => import("@/components/lab/stem/LorentzElectromagnetismLab").then((m) => m.LorentzElectromagnetismLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });

// Mathematics
const MatrixTransformLab = dynamic(() => import("@/components/lab/stem/MatrixTransformLab").then((m) => m.MatrixTransformLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const CalculusTangentLab = dynamic(() => import("@/components/lab/stem/CalculusTangentLab").then((m) => m.CalculusTangentLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const VectorProjectionLab = dynamic(() => import("@/components/lab/stem/VectorProjectionLab").then((m) => m.VectorProjectionLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const RiemannIntegralLab = dynamic(() => import("@/components/lab/stem/RiemannIntegralLab").then((m) => m.RiemannIntegralLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const NormalDistributionLab = dynamic(() => import("@/components/lab/stem/NormalDistributionLab").then((m) => m.NormalDistributionLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const FourierTransformLab = dynamic(() => import("@/components/lab/stem/FourierTransformLab").then((m) => m.FourierTransformLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });

// Chemistry
const ChemicalKineticsLab = dynamic(() => import("@/components/lab/stem/ChemicalKineticsLab").then((m) => m.ChemicalKineticsLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const AcidBaseTitrationLab = dynamic(() => import("@/components/lab/stem/AcidBaseTitrationLab").then((m) => m.AcidBaseTitrationLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const AtomicOrbitalsLab = dynamic(() => import("@/components/lab/stem/AtomicOrbitalsLab").then((m) => m.AtomicOrbitalsLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const ChemicalEquilibriumLab = dynamic(() => import("@/components/lab/stem/ChemicalEquilibriumLab").then((m) => m.ChemicalEquilibriumLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });

// Computer Science
const LogicCircuitLab = dynamic(() => import("@/components/lab/stem/LogicCircuitLab").then((m) => m.LogicCircuitLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const SortingAlgorithmLab = dynamic(() => import("@/components/lab/stem/SortingAlgorithmLab").then((m) => m.SortingAlgorithmLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const GraphPathfindingLab = dynamic(() => import("@/components/lab/stem/GraphPathfindingLab").then((m) => m.GraphPathfindingLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const DataStructureTreeLab = dynamic(() => import("@/components/lab/stem/DataStructureTreeLab").then((m) => m.DataStructureTreeLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });

// Biology
const DnaTranscriptionLab = dynamic(() => import("@/components/lab/stem/DnaTranscriptionLab").then((m) => m.DnaTranscriptionLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const MendelianGeneticsLab = dynamic(() => import("@/components/lab/stem/MendelianGeneticsLab").then((m) => m.MendelianGeneticsLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const EnzymeKineticsLab = dynamic(() => import("@/components/lab/stem/EnzymeKineticsLab").then((m) => m.EnzymeKineticsLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });

// D3 Graph & Mermaid Roadmap
const DependencyGraph = dynamic(() => import("@/components/lab/DependencyGraph").then((m) => m.DependencyGraph), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });
const MermaidRoadmapLab = dynamic(() => import("@/components/lab/MermaidRoadmapLab").then((m) => m.MermaidRoadmapLab), { ssr: false, loading: () => <p className="py-10 text-center text-sm text-slate-500" role="status">Loading workstation…</p> });

const CircularMotionFlagship = dynamic(() => import("@/components/lab/FlagshipLabs").then((m) => m.CircularMotionFlagship), { ssr: false });
const QuadraticFlagship = dynamic(() => import("@/components/lab/FlagshipLabs").then((m) => m.QuadraticFlagship), { ssr: false });
const DecisionBoundaryFlagship = dynamic(() => import("@/components/lab/FlagshipLabs").then((m) => m.DecisionBoundaryFlagship), { ssr: false });

const SetsClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.SetsClass9), { ssr: false });
const SlopeClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.SlopeClass9), { ssr: false });
const TrigClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.TrigClass9), { ssr: false });
const ProbabilityClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.ProbabilityClass9), { ssr: false });
const MeasurementClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.MeasurementClass9), { ssr: false });
const MotionGraphClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.MotionGraphClass9), { ssr: false });
const FrictionClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.FrictionClass9), { ssr: false });
const MomentsClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.MomentsClass9), { ssr: false });
const BinaryClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.BinaryClass9), { ssr: false });
const NetworkClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.NetworkClass9), { ssr: false });
const DryRunClass9 = dynamic(() => import("@/components/lab/Class9Labs").then((m) => m.DryRunClass9), { ssr: false });

const NumberLineClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.NumberLineClass9), { ssr: false });
const ScientificNotationClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.ScientificNotationClass9), { ssr: false });
const FactorTilesClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.FactorTilesClass9), { ssr: false });
const EquationBalanceClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.EquationBalanceClass9), { ssr: false });
const SimilarityClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.SimilarityClass9), { ssr: false });
const FunctionGraphsClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.FunctionGraphsClass9), { ssr: false });
const StatisticsClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.StatisticsClass9), { ssr: false });
const StatementsClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.StatementsClass9), { ssr: false });
const LocusClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.LocusClass9), { ssr: false });
const FreeFallClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.FreeFallClass9), { ssr: false });
const EnergyClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.EnergyClass9), { ssr: false });
const HookeClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.HookeClass9), { ssr: false });
const PressureClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.PressureClass9), { ssr: false });
const ParticlesClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.ParticlesClass9), { ssr: false });
const MagnetClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.MagnetClass9), { ssr: false });
const NewtonClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.NewtonClass9), { ssr: false });
const InquiryClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.InquiryClass9), { ssr: false });
const ComputerIPOClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.ComputerIPOClass9), { ssr: false });
const TroubleshootClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.TroubleshootClass9), { ssr: false });
const SoftwareClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.SoftwareClass9), { ssr: false });
const WebLayoutClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.WebLayoutClass9), { ssr: false });
const DataChartsClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.DataChartsClass9), { ssr: false });
const ResponsibleUseClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.ResponsibleUseClass9), { ssr: false });
const BusinessBudgetClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.BusinessBudgetClass9), { ssr: false });
const ExplainableAIClass9 = dynamic(() => import("@/components/lab/Class9MoreLabs").then((m) => m.ExplainableAIClass9), { ssr: false });

export type LabCategoryKey =
  | "all"
  | "ai"
  | "math"
  | "physics"
  | "compsci"
  | "chemistry"
  | "biology"
  | "graph";

import { CLASS10_LABS } from "@/components/lab/Class10LabManifest";
const CLASS10_COMPONENTS = {
  ComplexClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.ComplexClass10), { ssr:false }),
  DiscriminantClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.DiscriminantClass10), { ssr:false }),
  MatrixProductClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.MatrixProductClass10), { ssr:false }),
  AbsoluteClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.AbsoluteClass10), { ssr:false }),
  RationalClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.RationalClass10), { ssr:false }),
  VectorsClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.VectorsClass10), { ssr:false }),
  BearingClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.BearingClass10), { ssr:false }),
  ChordClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.ChordClass10), { ssr:false }),
  SectorClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.SectorClass10), { ssr:false }),
  CircumcircleClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.CircumcircleClass10), { ssr:false }),
  BoxPlotClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.BoxPlotClass10), { ssr:false }),
  ConditionalProbabilityClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.ConditionalProbabilityClass10), { ssr:false }),
  SpecificHeatClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.SpecificHeatClass10), { ssr:false }),
  ConductionClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.ConductionClass10), { ssr:false }),
  WavesClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.WavesClass10), { ssr:false }),
  SoundClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.SoundClass10), { ssr:false }),
  RefractionClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.RefractionClass10), { ssr:false }),
  CoulombClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.CoulombClass10), { ssr:false }),
  ResistorsClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.ResistorsClass10), { ssr:false }),
  WireFieldClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.WireFieldClass10), { ssr:false }),
  TransformerClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.TransformerClass10), { ssr:false }),
  DiodeClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.DiodeClass10), { ssr:false }),
  HalfLifeClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.HalfLifeClass10), { ssr:false }),
  PlanetDataClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.PlanetDataClass10), { ssr:false }),
  FCFSClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.FCFSClass10), { ssr:false }),
  FilePathClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.FilePathClass10), { ssr:false }),
  RecoveryClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.RecoveryClass10), { ssr:false }),
  OperatorsClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.OperatorsClass10), { ssr:false }),
  ConditionalsClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.ConditionalsClass10), { ssr:false }),
  LoopsClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.LoopsClass10), { ssr:false }),
  ListsClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.ListsClass10), { ssr:false }),
  CleaningClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.CleaningClass10), { ssr:false }),
  ConfusionClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.ConfusionClass10), { ssr:false }),
  LabelDataClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.LabelDataClass10), { ssr:false }),
  EthicalBusinessClass10: dynamic(() => import("@/components/lab/Class10Labs").then(m => m.EthicalBusinessClass10), { ssr:false }),
};
import { CLASS11_LABS } from "@/components/lab/Class11LabManifest";
const CLASS11_COMPONENTS = {
  ComplexPolarClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.ComplexPolarClass11), { ssr:false }),
  RootGraphClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.RootGraphClass11), { ssr:false }),
  AbsoluteQuadraticClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.AbsoluteQuadraticClass11), { ssr:false }),
  DeterminantClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.DeterminantClass11), { ssr:false }),
  FractionClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.FractionClass11), { ssr:false }),
  GeometricSeriesClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.GeometricSeriesClass11), { ssr:false }),
  CountingClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.CountingClass11), { ssr:false }),
  PascalClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.PascalClass11), { ssr:false }),
  RemainderClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.RemainderClass11), { ssr:false }),
  UnitCircleClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.UnitCircleClass11), { ssr:false }),
  TrigGraphClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.TrigGraphClass11), { ssr:false }),
  LimitClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.LimitClass11), { ssr:false }),
  OptimizationClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.OptimizationClass11), { ssr:false }),
  CrossProductClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.CrossProductClass11), { ssr:false }),
  UncertaintyClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.UncertaintyClass11), { ssr:false }),
  CollisionClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.CollisionClass11), { ssr:false }),
  InertiaClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.InertiaClass11), { ssr:false }),
  VariableWorkClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.VariableWorkClass11), { ssr:false }),
  BuoyancyClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.BuoyancyClass11), { ssr:false }),
  FirstLawClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.FirstLawClass11), { ssr:false }),
  StandingWaveClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.StandingWaveClass11), { ssr:false }),
  MalusClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.MalusClass11), { ssr:false }),
  OhmClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.OhmClass11), { ssr:false }),
  FluxClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.FluxClass11), { ssr:false }),
  TimeDilationClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.TimeDilationClass11), { ssr:false }),
  HalfLifeClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.HalfLifeClass11), { ssr:false }),
  SdlcClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.SdlcClass11), { ssr:false }),
  ProjectPlanClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.ProjectPlanClass11), { ssr:false }),
  PythonExpressionClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.PythonExpressionClass11), { ssr:false }),
  PythonLoopClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.PythonLoopClass11), { ssr:false }),
  ObjectsClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.ObjectsClass11), { ssr:false }),
  BinarySearchClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.BinarySearchClass11), { ssr:false }),
  StackQueueClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.StackQueueClass11), { ssr:false }),
  StatsOutlierClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.StatsOutlierClass11), { ssr:false }),
  CloudClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.CloudClass11), { ssr:false }),
  DigitalCitizenshipClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.DigitalCitizenshipClass11), { ssr:false }),
  ResearchClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.ResearchClass11), { ssr:false }),
  BreakEvenClass11: dynamic(() => import("@/components/lab/Class11Labs").then(m => m.BreakEvenClass11), { ssr:false }),
};
import { CLASS12_LABS } from "@/components/lab/Class12LabManifest";
const CLASS12_COMPONENTS = {
  ExponentialClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.ExponentialClass12), { ssr:false }),
  TangentClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.TangentClass12), { ssr:false }),
  AreaClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.AreaClass12), { ssr:false }),
  SeparableClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.SeparableClass12), { ssr:false }),
  LineAngleClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.LineAngleClass12), { ssr:false }),
  EllipseClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.EllipseClass12), { ssr:false }),
  RectilinearClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.RectilinearClass12), { ssr:false }),
  BisectionClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.BisectionClass12), { ssr:false }),
  InverseSineClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.InverseSineClass12), { ssr:false }),
  TrigSolutionsClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.TrigSolutionsClass12), { ssr:false }),
  VectorMotionClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.VectorMotionClass12), { ssr:false }),
  GasPressureClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.GasPressureClass12), { ssr:false }),
  GasEnergyClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.GasEnergyClass12), { ssr:false }),
  ShmPhaseClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.ShmPhaseClass12), { ssr:false }),
  GratingClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.GratingClass12), { ssr:false }),
  CapacitorsClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.CapacitorsClass12), { ssr:false }),
  RlcResonanceClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.RlcResonanceClass12), { ssr:false }),
  PhotoelectricClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.PhotoelectricClass12), { ssr:false }),
  HalfLifeClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.HalfLifeClass12), { ssr:false }),
  UltrasoundClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.UltrasoundClass12), { ssr:false }),
  RadiantFluxClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.RadiantFluxClass12), { ssr:false }),
  SalinityClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.SalinityClass12), { ssr:false }),
  TopologyClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.TopologyClass12), { ssr:false }),
  SubnetClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.SubnetClass12), { ssr:false }),
  TruthTablesClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.TruthTablesClass12), { ssr:false }),
  QuantifiersClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.QuantifiersClass12), { ssr:false }),
  OopStateClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.OopStateClass12), { ssr:false }),
  GuiEventClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.GuiEventClass12), { ssr:false }),
  DatabaseCrudClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.DatabaseCrudClass12), { ssr:false }),
  UnitTestsClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.UnitTestsClass12), { ssr:false }),
  ConfusionMatrixClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.ConfusionMatrixClass12), { ssr:false }),
  HypothesisClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.HypothesisClass12), { ssr:false }),
  AiEthicsClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.AiEthicsClass12), { ssr:false }),
  DigitalSafetyClass12: dynamic(() => import("@/components/lab/Class12Labs").then(m => m.DigitalSafetyClass12), { ssr:false }),
};
export type TrackKey = "all" | "stem" | "aiml";

export interface LabDefinition {
  id: string;
  track: "stem" | "aiml";
  category: "ai" | "math" | "physics" | "compsci" | "chemistry" | "biology" | "graph";
  categoryLabel: string;
  label: string;
  badge: string;
  iconName: string;
  schoolTopic: string;
  aiBridgeTopic: string;
  component: React.ComponentType<any>;
  chapter?: number;
  section?: number;
}

export const AIML_LAB_REGISTRY: LabDefinition[] = [
  {
    id: "decision-boundary",
    track: "aiml", category: "ai", categoryLabel: "AI / ML",
    label: "How a Classifier Learns a Decision Boundary", badge: "Classification",
    iconName: "Brain", schoolTopic: "Supervised Learning: Binary Classification",
    aiBridgeTopic: "Observe logistic training, threshold and the limits of a straight line",
    component: DecisionBoundaryFlagship,
  },

  // --- AI FLAGSHIPS ---
  {
    id: "attention-studio",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Self-Attention QKV & Heatmaps",
    badge: "Transformers",
    iconName: "Zap",
    schoolTopic: "Dot Products & Matrix Normalization",
    aiBridgeTopic: "Transformer Multi-Head Scaled Dot-Product Attention Core",
    component: AttentionStudio,
  },
  {
    id: "neural-playground",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Neural Playground & Non-Linear Boundaries",
    badge: "Deep Learning",
    iconName: "Brain",
    schoolTopic: "Nonlinear Functions & Optimization",
    aiBridgeTopic: "Multi-layer Perceptron, ReLU activations & Gradient Backprop",
    component: NeuralPlayground,
  },
  {
    id: "vector-rag",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Vector RAG & Semantic Chunk Search",
    badge: "Information Retrieval",
    iconName: "Database",
    schoolTopic: "High-Dimensional Vector Geometry",
    aiBridgeTopic: "Dense Embeddings, Cosine Similarity & LLM Knowledge Augmentation",
    component: VectorRagExplorer,
  },
  {
    id: "quantization-studio",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Weight Quantization (FP32 → INT8/INT4)",
    badge: "Systems & Edge",
    iconName: "Cpu",
    schoolTopic: "Binary Bit Representation & Rounding Error",
    aiBridgeTopic: "Model Compression, Tensor Core Acceleration & On-Device LLMs",
    component: QuantizationStudio,
  },
  {
    id: "lora-adapter",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "LoRA Low-Rank Decomposition (W₀ + BA)",
    badge: "Fine-Tuning",
    iconName: "Layers",
    schoolTopic: "Matrix Rank & Low-Rank Approximations",
    aiBridgeTopic: "Parameter-Efficient Fine-Tuning (PEFT) of 70B+ Frontier Models",
    component: LoRAAdapterLab,
  },
  {
    id: "moe-lab",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Mixture-of-Experts (MoE) Routing",
    badge: "Architecture",
    iconName: "Workflow",
    schoolTopic: "Conditional Probability & Softmax Gating",
    aiBridgeTopic: "Sparse Router Top-K Dispatching in Mixtral, Gemini & DeepSeek",
    component: MixtureOfExpertsLab,
  },
  {
    id: "diffusion-noise",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Diffusion Forward & Reverse Denoising",
    badge: "Generative AI",
    iconName: "Sparkles",
    schoolTopic: "Markov Chains & Gaussian Noise Perturbations",
    aiBridgeTopic: "Score-Based Reverse Diffusion & Latent Image Generation",
    component: DiffusionNoiseLab,
  },
  {
    id: "optimizer-arena",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Optimizer Arena (SGD vs Momentum vs Adam)",
    badge: "Training",
    iconName: "Sliders",
    schoolTopic: "Multivariable Calculus Gradients & Saddles",
    aiBridgeTopic: "Loss Landscape Traversal, Learning Rates & Gradient Acceleration",
    component: OptimizerArena,
  },
  {
    id: "token-sampler",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Token Sampler (Temp, Top-K, Top-P)",
    badge: "Inference",
    iconName: "Sliders",
    schoolTopic: "Discrete Probability Mass Functions",
    aiBridgeTopic: "Decoding Strategies, Determinism vs Creativity in LLM Outputs",
    component: TokenSamplerStudio,
  },
  {
    id: "convolution-studio",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "2D Convolution Kernel Filtering",
    badge: "Computer Vision",
    iconName: "Layers",
    schoolTopic: "Matrix Sliding Windows & Kernels",
    aiBridgeTopic: "Feature Maps, Edge Detection & Convolutional Neural Networks",
    component: ConvolutionStudio,
  },
  {
    id: "rl-lab",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Reinforcement Learning & Q-Learning Agent",
    badge: "RL & RLHF",
    iconName: "Gamepad2",
    schoolTopic: "State-Action Markov Decision Processes",
    aiBridgeTopic: "Bellman Optimality, Policy Optimization & Alignment (RLHF)",
    component: ReinforcementLearningLab,
  },
  {
    id: "agentic-tools",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Agentic Function Calling & JSON Schemas",
    badge: "Agents",
    iconName: "Cpu",
    schoolTopic: "Deterministic State Machines & APIs",
    aiBridgeTopic: "Autonomous Tool Use, Reflection Loops & Multi-Agent Coordination",
    component: AgenticToolCallStudio,
  },
  {
    id: "prompt-hallucination",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Prompt Engineering & Grounding Studio",
    badge: "Prompting",
    iconName: "Sparkles",
    schoolTopic: "Context Window Compression & Evidence",
    aiBridgeTopic: "System Prompt Steering, Few-Shot In-Context Learning & Citation Guardrails",
    component: PromptHallucinationLab,
  },

  // --- KNOWLEDGE GRAPH & ROADMAP ---
  {
    id: "stem-ai-graph",
    track: "aiml",
    category: "graph",
    categoryLabel: "Knowledge Graph",
    label: "D3 Interactive STEM ⇄ AI Dependency Graph",
    badge: "Knowledge Graph",
    iconName: "Network",
    schoolTopic: "Pakistani Matric & Intermediate STEM Curricula",
    aiBridgeTopic: "Every High School Formula Mapped to Frontier AI Systems",
    component: DependencyGraph,
  },
  {
    id: "roadmap-studio",
    track: "aiml",
    category: "graph",
    categoryLabel: "Roadmap Studio",
    label: "Mermaid Interactive AI Roadmap & Architect",
    badge: "Curriculum",
    iconName: "Workflow",
    schoolTopic: "Curriculum Pathways & Milestones",
    aiBridgeTopic: "Comprehensive Stage 0 to Stage 5 AI Engineer Trajectory",
    component: MermaidRoadmapLab,
  },

];

export const STEM_LAB_REGISTRY: LabDefinition[] = [
  ...CLASS12_LABS.map(m=>({ ...m, track:"stem" as const, component:CLASS12_COMPONENTS[m.exportName] })),
  ...CLASS11_LABS.map(m=>({ ...m, track:"stem" as const, component:CLASS11_COMPONENTS[m.exportName] })),
  ...CLASS10_LABS.map(m=>({ ...m, track:"stem" as const, component:CLASS10_COMPONENTS[m.exportName] })),
  {
    id: "class9-sets", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Venn Diagram & Set Operations", badge: "Sets", iconName: "Layers",
    schoolTopic: "Class 9 Mathematics \u00a73.2: Operations on Sets", aiBridgeTopic: "Change set membership and discover union, intersection, difference and complement.",
    component: SetsClass9,
  },
  {
    id: "class9-slope", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Straight Lines: Slope & Intercept", badge: "Coordinate Geometry", iconName: "TrendingUp",
    schoolTopic: "Class 9 Mathematics \u00a77.2: Equations of Straight Lines", aiBridgeTopic: "Measure rise over run and see how the slope changes the line.",
    component: SlopeClass9,
  },
  {
    id: "class9-trig", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Right Triangle & Trigonometric Ratios", badge: "Trigonometry", iconName: "Compass",
    schoolTopic: "Class 9 Mathematics \u00a76.2: Trigonometric Ratios", aiBridgeTopic: "Scale a right triangle and compare sine, cosine and tangent.",
    component: TrigClass9,
  },
  {
    id: "class9-probability", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Dice & Experimental Probability", badge: "Probability", iconName: "BarChart2",
    schoolTopic: "Class 9 Mathematics \u00a713.4: Relative and Expected Frequency", aiBridgeTopic: "Compare simulated relative frequency and theoretical probability.",
    component: ProbabilityClass9,
  },
  {
    id: "class9-measurement", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Virtual Ruler: Read a Length", badge: "Measurements", iconName: "Sliders",
    schoolTopic: "Class 9 Physics \u00a71.5: Length Measuring Instruments", aiBridgeTopic: "Read both ruler endpoints and calculate the length.",
    component: MeasurementClass9,
  },
  {
    id: "class9-motion", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Speed\u2013Time Graph: Gradient & Area", badge: "Kinematics", iconName: "TrendingUp",
    schoolTopic: "Class 9 Physics \u00a72.9: Speed\u2013Time Graph", aiBridgeTopic: "Change speed and time and read acceleration and distance.",
    component: MotionGraphClass9,
  },
  {
    id: "class9-friction", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Friction: Push a Block", badge: "Dynamics", iconName: "Zap",
    schoolTopic: "Class 9 Physics \u00a73.9: Friction", aiBridgeTopic: "Discover how friction changes before and after slipping.",
    component: FrictionClass9,
  },
  {
    id: "class9-moments", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Metre Rule & Principle of Moments", badge: "Turning Effects", iconName: "Compass",
    schoolTopic: "Class 9 Physics \u00a74.6: Principle of Moments", aiBridgeTopic: "Balance two moments by changing weights and distances.",
    component: MomentsClass9,
  },
  {
    id: "class9-binary", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "Binary Place Values & Conversion", badge: "Number Systems", iconName: "Binary",
    schoolTopic: "Class 9 Computer Science \u00a72.1: Numbering Systems", aiBridgeTopic: "Toggle bits and read decimal, binary, octal and hex.",
    component: BinaryClass9,
  },
  {
    id: "class9-network", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "Network Devices & Data Hops", badge: "Networking", iconName: "Network",
    schoolTopic: "Class 9 Computer Science \u00a76.3: Networking Devices", aiBridgeTopic: "Follow simulated data through a switch and router.",
    component: NetworkClass9,
  },
  {
    id: "class9-dry-run", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "Flowchart & Algorithm Dry Run", badge: "Algorithms", iconName: "Workflow",
    schoolTopic: "Class 9 Computer Science \u00a77.4\u20137.5: Algorithmic Activities and Dry Run", aiBridgeTopic: "Trace a decision and variable values step by step.",
    component: DryRunClass9,
  },

  {
    id: "class9-number-line", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Real Numbers on a Number Line", badge: "Number Systems", iconName: "Compass",
    schoolTopic: "Class 9 Mathematics \u00a71.1: Introduction to Real Numbers", aiBridgeTopic: "Locate rational and irrational numbers and compare their order.",
    component: NumberLineClass9,
  },
  {
    id: "class9-notation", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Scientific Notation & Place Value", badge: "Scientific Notation", iconName: "Calculator",
    schoolTopic: "Class 9 Mathematics \u00a72.1: Scientific Notation", aiBridgeTopic: "Change the exponent and convert between scientific and ordinary notation.",
    component: ScientificNotationClass9,
  },
  {
    id: "class9-factor-tiles", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Trinomial Factoring with Algebra Tiles", badge: "Factorization", iconName: "Layers",
    schoolTopic: "Class 9 Mathematics \u00a74.1: Common Factors and Trinomial Factoring", aiBridgeTopic: "Build a rectangular area and discover sum-and-product factoring.",
    component: FactorTilesClass9,
  },
  {
    id: "class9-balance", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Balance a Linear Equation", badge: "Linear Equations", iconName: "Sliders",
    schoolTopic: "Class 9 Mathematics \u00a75.1: Linear Equations and Inequalities", aiBridgeTopic: "Apply the same operations on both sides and verify the solution.",
    component: EquationBalanceClass9,
  },
  {
    id: "class9-similarity", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Similarity: Length & Area Scale", badge: "Similarity", iconName: "Layers",
    schoolTopic: "Class 9 Mathematics \u00a79.2: Area of Similar Figures", aiBridgeTopic: "Compare similar rectangles and the square of the scale factor.",
    component: SimilarityClass9,
  },
  {
    id: "class9-function-graphs", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Square, Cube & Reciprocal Graphs", badge: "Functions", iconName: "TrendingUp",
    schoolTopic: "Class 9 Mathematics \u00a710.1: Functions and their Graphs", aiBridgeTopic: "Compare different function outputs and graph shapes.",
    component: FunctionGraphsClass9,
  },
  {
    id: "class9-statistics", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Mean, Median & Mode", badge: "Statistics", iconName: "BarChart2",
    schoolTopic: "Class 9 Mathematics \u00a712.2: Measures of Location", aiBridgeTopic: "Edit observations and see how the three central measures respond.",
    component: StatisticsClass9,
  },
  {
    id: "class9-logic", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Mathematical Statements & Truth Tables", badge: "Mathematical Reasoning", iconName: "Binary",
    schoolTopic: "Class 9 Mathematics \u00a78.1: Statement and Logic", aiBridgeTopic: "Explore truth tables for conjunction, disjunction, implication and biconditional.",
    component: StatementsClass9,
  },
  {
    id: "class9-locus", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Equidistant Points & Perpendicular Bisector", badge: "Construction and Loci", iconName: "Compass",
    schoolTopic: "Class 9 Mathematics \u00a711.5: Loci and Construction", aiBridgeTopic: "Move a point to discover the locus equidistant from two fixed points.",
    component: LocusClass9,
  },
  {
    id: "class9-freefall", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Free Fall: Time, Distance & Speed", badge: "Kinematics", iconName: "TrendingUp",
    schoolTopic: "Class 9 Physics \u00a72.13: Free Fall Acceleration", aiBridgeTopic: "Explore the vertical drop of a ball from rest in an ideal vacuum.",
    component: FreeFallClass9,
  },
  {
    id: "class9-energy", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Energy Conservation on a Ramp", badge: "Work & Energy", iconName: "Zap",
    schoolTopic: "Class 9 Physics \u00a75.3: Conservation of Energy", aiBridgeTopic: "Track potential, kinetic and dissipated thermal energy.",
    component: EnergyClass9,
  },
  {
    id: "class9-hooke", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Spring Stretch & Hooke\u2019s Law", badge: "Mechanical Properties", iconName: "Sliders",
    schoolTopic: "Class 9 Physics \u00a76.2: Hooke's Law", aiBridgeTopic: "Change force and spring constant and compare extension.",
    component: HookeClass9,
  },
  {
    id: "class9-pressure", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Force, Contact Area & Pressure", badge: "Mechanical Properties", iconName: "Compass",
    schoolTopic: "Class 9 Physics \u00a76.4: Pressure", aiBridgeTopic: "Compare pressure for different forces and contact areas.",
    component: PressureClass9,
  },
  {
    id: "class9-particles", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Particle Model of Matter", badge: "Thermal Properties", iconName: "Atom",
    schoolTopic: "Class 9 Physics \u00a77.1: Kinetic Molecular Theory of Matter", aiBridgeTopic: "Compare schematic particles in solids, liquids and gases.",
    component: ParticlesClass9,
  },
  {
    id: "class9-magnet", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Bar Magnet & Compass Field", badge: "Magnetism", iconName: "Compass",
    schoolTopic: "Class 9 Physics \u00a78.5: Magnetic Fields", aiBridgeTopic: "Move an ideal compass around a bar magnet to see local magnetic direction.",
    component: MagnetClass9,
  },
  {
    id: "class9-newton", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Force, Mass & Newton\u2019s Second Law", badge: "Dynamics", iconName: "Zap",
    schoolTopic: "Class 9 Physics \u00a73.4: Newton's Laws of Motion", aiBridgeTopic: "Vary net force and mass and compare acceleration of a toy cart.",
    component: NewtonClass9,
  },
  {
    id: "class9-scientific-method", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Scientific Method: Predict & Test", badge: "Nature of Science", iconName: "Beaker",
    schoolTopic: "Class 9 Physics \u00a79.5: Scientific Method", aiBridgeTopic: "Use a virtual three-card optical model to compare predictions with observations.",
    component: InquiryClass9,
  },
  {
    id: "class9-ipo", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "Computer System: Input\u2013Process\u2013Output", badge: "Systems", iconName: "Cpu",
    schoolTopic: "Class 9 Computer Science \u00a71.4: Computer as a System", aiBridgeTopic: "Trace a calculation through input, processing and output components.",
    component: ComputerIPOClass9,
  },
  {
    id: "class9-troubleshoot", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "Safe Troubleshooting Simulator", badge: "Troubleshooting", iconName: "Workflow",
    schoolTopic: "Class 9 Computer Science \u00a74.2: Troubleshooting Strategies", aiBridgeTopic: "Choose safe, targeted first checks for fictional computer faults.",
    component: TroubleshootClass9,
  },
  {
    id: "class9-software", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "System vs Application Software", badge: "Software", iconName: "Layers",
    schoolTopic: "Class 9 Computer Science \u00a75.1: Software", aiBridgeTopic: "Sort software examples by their purpose and check each classification.",
    component: SoftwareClass9,
  },
  {
    id: "class9-web-layout", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "HTML & CSS Page Layout", badge: "Web Development", iconName: "Layers",
    schoolTopic: "Class 9 Computer Science \u00a78.6: Styling with CSS", aiBridgeTopic: "Change safe visual style controls and compare generated code.",
    component: WebLayoutClass9,
  },
  {
    id: "class9-data-charts", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "Survey Data & Visualization", badge: "Data Science", iconName: "BarChart2",
    schoolTopic: "Class 9 Computer Science \u00a79.4: Structured Data, Storage, and Visualization", aiBridgeTopic: "Turn synthetic survey counts into bar charts and percentages.",
    component: DataChartsClass9,
  },
  {
    id: "class9-internet-ethics", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "Responsible Internet Decisions", badge: "Digital Citizenship", iconName: "CheckCircle2",
    schoolTopic: "Class 9 Computer Science \u00a711.6: Responsible Internet Use", aiBridgeTopic: "Compare actions in fictional scenarios about credibility, privacy and safety.",
    component: ResponsibleUseClass9,
  },
  {
    id: "class9-business-budget", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "Classroom Project Budget & Break-even", badge: "Entrepreneurship", iconName: "Calculator",
    schoolTopic: "Class 9 Computer Science \u00a712.5: Developing Business Plans", aiBridgeTopic: "Change synthetic prices, costs and sales to compare income and expenses.",
    component: BusinessBudgetClass9,
  },
  {
    id: "class9-explainable-ai", track: "stem", category: "compsci", categoryLabel: "Computer Science",
    label: "Explainable AI: Trace a Decision Tree", badge: "Emerging Technologies", iconName: "Brain",
    schoolTopic: "Class 9 Computer Science \u00a710.2: AI Algorithms and Techniques", aiBridgeTopic: "Follow a tiny rule-based classification tree and explain its decisions.",
    component: ExplainableAIClass9,
  },
  {
    id: "circular-motion", track: "stem", category: "physics", categoryLabel: "Physics",
    label: "Circular Motion: Speed, Radius & Inward Acceleration", badge: "Mechanics",
    iconName: "Compass", schoolTopic: "Class 11 Physics Ch 3: Angular Measurements & Centripetal Force",
    aiBridgeTopic: "Observe tangential velocity and perpendicular acceleration",
    component: CircularMotionFlagship,
  },
  {
    id: "quadratic-functions", track: "stem", category: "math", categoryLabel: "Mathematics",
    label: "Quadratic Functions & Inverse Explorer", badge: "Functions",
    iconName: "Calculator", schoolTopic: "Class 11 Mathematics Ch 3: Quadratic Functions & Inverses",
    aiBridgeTopic: "Explore vertex, symmetry and one-to-one domain restrictions",
    component: QuadraticFlagship,
  },

  // --- MATHEMATICS ---
  {
    id: "matrix-transform",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "2D Linear Transformations & Eigenvectors",
    badge: "Linear Algebra",
    iconName: "Layers",
    schoolTopic: "Class 10 Ch 3 & Class 11 Ch 4 Mathematics: Matrices and Determinants",
    aiBridgeTopic: "Tensor Core GEMM, PCA, SVD & Embedding Space Projections",
    component: MatrixTransformLab,
  },
  {
    id: "calculus-tangent",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Differential Calculus & Tangent Slopes",
    badge: "Calculus",
    iconName: "TrendingUp",
    schoolTopic: "Class 12 Math Ch 2: Limits, Secants, Chain Rule & Extrema",
    aiBridgeTopic: "Automatic Differentiation (Autograd) & Gradient Descent Trajectories",
    component: CalculusTangentLab,
  },
  {
    id: "vector-projection",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Vector Projections & Dot Products",
    badge: "Vectors",
    iconName: "Compass",
    schoolTopic: "Class 11 Mathematics Ch 14: Vectors in Space",
    aiBridgeTopic: "Cosine Similarity, Document Ranking & Semantic Closeness",
    component: VectorProjectionLab,
  },
  {
    id: "riemann-integral",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Riemann Integration & Slice Sums",
    badge: "Integration",
    iconName: "Calculator",
    schoolTopic: "Class 12 Math Ch 3: Definite Integrals & Fundamental Theorem",
    aiBridgeTopic: "Area Under Curve (ROC-AUC) & Continuous Expectation Integrals",
    component: RiemannIntegralLab,
  },
  {
    id: "normal-dist",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Gaussian Distribution & Variance",
    badge: "Statistics",
    iconName: "BarChart2",
    schoolTopic: "Class 10 & 11 Math: Mean, Variance & Z-Scores",
    aiBridgeTopic: "LayerNorm, Weight Initialization & Diffusion Noise Schedules",
    component: NormalDistributionLab,
  },
  {
    id: "fourier-transform",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Discrete Fourier Transform (DFT)",
    badge: "Signals",
    iconName: "Waves",
    schoolTopic: "Class 11 & 12: Trigonometric Series & Harmonics",
    aiBridgeTopic: "Audio Spectrograms (Whisper), Signal AI & Vision Fourier Features",
    component: FourierTransformLab,
  },

  // --- PHYSICS ---
  {
    id: "kinematics",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "Kinematics & Parabolic Trajectories",
    badge: "Mechanics",
    iconName: "Rocket",
    schoolTopic: "Class 9 & 11 Physics: Projectile Equations of Motion",
    aiBridgeTopic: "Robot Kinematics, Autonomous Vehicle Pathing & Physics-Informed ML (PINNs)",
    component: KinematicsSimulator,
  },
  {
    id: "wave-optics",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "Wave Optics & Interference Fringes",
    badge: "Optics",
    iconName: "Waves",
    schoolTopic: "Class 11 Physics Ch 8 & Class 12 Physics Ch 3: Physical Optics",
    aiBridgeTopic: "Rotary Position Embeddings (RoPE) & Sinusoidal Attention Biases",
    component: WaveOpticsLab,
  },
  {
    id: "electric-circuits",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "RC Circuits & Exponential Decay",
    badge: "Electricity",
    iconName: "Zap",
    schoolTopic: "Class 11 Physics Ch 9 and Class 12 Physics Ch 4: Circuits and Capacitance Fundamentals",
    aiBridgeTopic: "Spiking Neural Networks (SNNs) & Neuromorphic Chip Computing",
    component: ElectricCircuitLab,
  },
  {
    id: "ideal-gas",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "Thermodynamics & Carnot Cycle",
    badge: "Thermodynamics",
    iconName: "Flame",
    schoolTopic: "Class 11 Physics Ch 6 & Class 12 Physics Ch 1: Heat and Thermodynamics",
    aiBridgeTopic: "Simulated Annealing & Energy-Based Generative Models",
    component: IdealGasCarnotLab,
  },
  {
    id: "lorentz-force",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "Lorentz Force & Cyclotron Radius",
    badge: "Electromagnetism",
    iconName: "Zap",
    schoolTopic: "Class 11 Physics Ch 10: Electromagnetism",
    aiBridgeTopic: "Hamiltonian Neural Networks & Fusion Plasma AI Control",
    component: LorentzElectromagnetismLab,
  },

  // --- COMPUTER SCIENCE ---
  {
    id: "logic-circuits",
    track: "stem",
    category: "compsci",
    categoryLabel: "Computer Science",
    label: "Logic Gates & Boolean Algebra",
    badge: "Hardware",
    iconName: "Binary",
    schoolTopic: "Class 9 Computer Science Ch 3: Digital Systems and Logic Design",
    aiBridgeTopic: "Digital Circuit Synthesis & Silicon ASIC Acceleration",
    component: LogicCircuitLab,
  },
  {
    id: "sorting-algorithms",
    track: "stem",
    category: "compsci",
    categoryLabel: "Computer Science",
    label: "Sorting Algorithms Benchmark",
    badge: "Algorithms",
    iconName: "Sliders",
    schoolTopic: "Class 11 CS: Bubble, Selection, Merge & Quick Sort",
    aiBridgeTopic: "Algorithmic Complexity, Vector Top-K Selection & Parallel Kernels",
    component: SortingAlgorithmLab,
  },
  {
    id: "graph-pathfinding",
    track: "stem",
    category: "compsci",
    categoryLabel: "Computer Science",
    label: "Graph Pathfinding (Dijkstra / A*)",
    badge: "Graph Theory",
    iconName: "Network",
    schoolTopic: "Class 12 CS: Graphs, Adjacency Lists & Heuristics",
    aiBridgeTopic: "Graph Neural Networks (GNNs) & Tree Search in Reasoning Models",
    component: GraphPathfindingLab,
  },
  {
    id: "data-structures-tree",
    track: "stem",
    category: "compsci",
    categoryLabel: "Computer Science",
    label: "Binary Search Trees & Traversals",
    badge: "Data Structures",
    iconName: "Workflow",
    schoolTopic: "Class 11 CS: Trees, Nodes & Recursion",
    aiBridgeTopic: "Decision Tree Ensembles (XGBoost), KD-Trees & KD-Vector Search",
    component: DataStructureTreeLab,
  },

  // --- CHEMISTRY ---
  {
    id: "chemical-kinetics",
    track: "stem",
    category: "chemistry",
    categoryLabel: "Chemistry",
    label: "Reaction Rates & Activation Energy",
    badge: "Physical Chem",
    iconName: "Beaker",
    schoolTopic: "Class 11 Chemistry: Arrhenius Equation & Catalysis",
    aiBridgeTopic: "Molecular Dynamics AI & Generative Drug Discovery",
    component: ChemicalKineticsLab,
  },
  {
    id: "titration-lab",
    track: "stem",
    category: "chemistry",
    categoryLabel: "Chemistry",
    label: "Acid-Base Titration & pH Curves",
    badge: "Equilibrium",
    iconName: "Beaker",
    schoolTopic: "Class 10 & 11 Chemistry: Buffer Solutions & Equivalence Points",
    aiBridgeTopic: "Chemical Equilibrium Optimization & Continuous Process AI",
    component: AcidBaseTitrationLab,
  },
  {
    id: "atomic-orbitals",
    track: "stem",
    category: "chemistry",
    categoryLabel: "Chemistry",
    label: "Quantum Atomic Orbitals (s, p, d)",
    badge: "Quantum Chem",
    iconName: "Atom",
    schoolTopic: "Class 11 Chemistry: Quantum Numbers & Electron Clouds",
    aiBridgeTopic: "Equivariant Graph Neural Networks for Quantum Molecular Modeling",
    component: AtomicOrbitalsLab,
  },
  {
    id: "chemical-equilibrium",
    track: "stem",
    category: "chemistry",
    categoryLabel: "Chemistry",
    label: "Le Chatelier's Equilibrium Shifts",
    badge: "Thermodynamics",
    iconName: "Beaker",
    schoolTopic: "Class 11 Chemistry: Equilibrium Constant Kc & Stresses",
    aiBridgeTopic: "Constraint Satisfaction & Dynamic System Equilibrium",
    component: ChemicalEquilibriumLab,
  },

  // --- BIOLOGY ---
  {
    id: "dna-transcription",
    track: "stem",
    category: "biology",
    categoryLabel: "Biology",
    label: "DNA Transcription & Genetic Codons",
    badge: "Genetics",
    iconName: "Dna",
    schoolTopic: "Class 11 Biology Ch 4: Molecular Biology",
    aiBridgeTopic: "Genomic Large Language Models (Evo, DNABERT) & Protein Folding",
    component: DnaTranscriptionLab,
  },
  {
    id: "mendelian-genetics",
    track: "stem",
    category: "biology",
    categoryLabel: "Biology",
    label: "Punnett Squares & Inheritance",
    badge: "Genetics",
    iconName: "Dna",
    schoolTopic: "Class 10 & 12 Biology: Dominant/Recessive Alleles",
    aiBridgeTopic: "Genetic Algorithms & Evolutionary Optimization in Hyperparameter Tuning",
    component: MendelianGeneticsLab,
  },
  {
    id: "enzyme-kinetics",
    track: "stem",
    category: "biology",
    categoryLabel: "Biology",
    label: "Michaelis-Menten Enzyme Saturation",
    badge: "Biochemistry",
    iconName: "Dna",
    schoolTopic: "Class 11 Biology: Substrate Binding & Vmax",
    aiBridgeTopic: "Non-Linear Curve Fitting & Bio-Informatics Neural Surrogates",
    component: EnzymeKineticsLab,
  },
];

export const LAB_REGISTRY: LabDefinition[] = [
  ...STEM_LAB_REGISTRY,
  ...AIML_LAB_REGISTRY,
];

export const LAB_ALIASES: Record<string, string> = {
  "matrix-mixing-eigenvectors": "matrix-transform",
  "gaussian-distributions": "normal-dist",
  "boolean-logic-gates": "logic-circuits",
  "vector-decomposition": "vector-projection",
  "simple-harmonic-motion": "wave-optics",
  "shm": "wave-optics",
  "logic-gates": "logic-circuits",
  "sorting": "sorting-algorithms",
  "pathfinding": "graph-pathfinding",
  "quantization": "quantization-studio",
  "attention": "attention-studio",
  "convolution": "convolution-studio",
  "optimizer": "optimizer-arena",
  "neural": "neural-playground",
  "kinematics-simulator": "kinematics",
  "wave-optics-lab": "wave-optics",
};

export const STEM_CATEGORY_TABS = [
  { id: "all", label: `All STEM (${STEM_LAB_REGISTRY.length})` },
  { id: "math", label: `Mathematics (${STEM_LAB_REGISTRY.filter((l) => l.category === "math").length})` },
  { id: "physics", label: `Physics (${STEM_LAB_REGISTRY.filter((l) => l.category === "physics").length})` },
  { id: "compsci", label: `Computer Science (${STEM_LAB_REGISTRY.filter((l) => l.category === "compsci").length})` },
  { id: "chemistry", label: `Chemistry (${STEM_LAB_REGISTRY.filter((l) => l.category === "chemistry").length})` },
  { id: "biology", label: `Biology (${STEM_LAB_REGISTRY.filter((l) => l.category === "biology").length})` },
];

export const AIML_CATEGORY_TABS = [
  { id: "all", label: `All AI / ML (${AIML_LAB_REGISTRY.length})` },
  { id: "ai", label: `AI Flagships (${AIML_LAB_REGISTRY.filter((l) => l.category === "ai").length})` },
  { id: "graph", label: `Roadmap & Graphs (${AIML_LAB_REGISTRY.filter((l) => l.category === "graph").length})` },
];

export const ALL_CATEGORY_TABS = [
  { id: "all", label: `All Labs (${LAB_REGISTRY.length})` },
  { id: "stem", label: `STEM Curriculum (${STEM_LAB_REGISTRY.length})` },
  { id: "aiml", label: `AI / ML Engineering (${AIML_LAB_REGISTRY.length})` },
  { id: "math", label: `Math (${STEM_LAB_REGISTRY.filter((l) => l.category === "math").length})` },
  { id: "physics", label: `Physics (${STEM_LAB_REGISTRY.filter((l) => l.category === "physics").length})` },
  { id: "compsci", label: `CS (${STEM_LAB_REGISTRY.filter((l) => l.category === "compsci").length})` },
  { id: "chemistry", label: `Chem (${STEM_LAB_REGISTRY.filter((l) => l.category === "chemistry").length})` },
  { id: "biology", label: `Bio (${STEM_LAB_REGISTRY.filter((l) => l.category === "biology").length})` },
  { id: "ai", label: `AI (${AIML_LAB_REGISTRY.filter((l) => l.category === "ai").length})` },
  { id: "graph", label: `Graph (${AIML_LAB_REGISTRY.filter((l) => l.category === "graph").length})` },
];

function getLabIcon(iconName: string) {
  switch (iconName) {
    case "Zap":
      return <Zap className="h-5 w-5" />;
    case "Brain":
      return <Brain className="h-5 w-5" />;
    case "Database":
      return <Database className="h-5 w-5" />;
    case "Cpu":
      return <Cpu className="h-5 w-5" />;
    case "Layers":
      return <Layers className="h-5 w-5" />;
    case "Workflow":
      return <Workflow className="h-5 w-5" />;
    case "Sparkles":
      return <Sparkles className="h-5 w-5" />;
    case "Sliders":
      return <Sliders className="h-5 w-5" />;
    case "Compass":
      return <Compass className="h-5 w-5" />;
    case "Calculator":
      return <Calculator className="h-5 w-5" />;
    case "TrendingUp":
      return <TrendingUp className="h-5 w-5" />;
    case "BarChart2":
      return <BarChart2 className="h-5 w-5" />;
    case "Waves":
      return <Waves className="h-5 w-5" />;
    case "Atom":
      return <Atom className="h-5 w-5" />;
    case "Beaker":
      return <Beaker className="h-5 w-5" />;
    case "Binary":
      return <Binary className="h-5 w-5" />;
    case "Dna":
      return <Dna className="h-5 w-5" />;
    case "Network":
      return <Network className="h-5 w-5" />;
    case "Gamepad2":
      return <Gamepad2 className="h-5 w-5" />;
    case "Rocket":
      return <Rocket className="h-5 w-5" />;
    case "Flame":
      return <Flame className="h-5 w-5" />;
    default:
      return <Sparkles className="h-5 w-5" />;
  }
}

const CATEGORY_NAMES: Record<string,string> = {
  all:"All topics", math:"Mathematics", physics:"Physics", compsci:"Computer Science",
  chemistry:"Chemistry", biology:"Biology", ai:"AI & ML", graph:"Learning maps",
};
const NAV_CATEGORIES = ["math","physics","compsci","chemistry","biology","ai","graph"];
const FEATURED_IDS = ["circular-motion","quadratic-functions","decision-boundary"];
const LESSONS: Record<string,{href:string;label:string;reference:string}> = {
  ...Object.fromEntries(CLASS12_LABS.map(m=>[m.id,{href:m.lessonHref,label:m.lessonLabel,reference:m.reference}])),
  ...Object.fromEntries(CLASS11_LABS.map(m=>[m.id,{href:m.lessonHref,label:m.lessonLabel,reference:m.reference}])),
  ...Object.fromEntries(CLASS10_LABS.map(m=>[m.id,{href:m.lessonHref,label:m.lessonLabel,reference:m.reference}])),
  "class9-number-line":{href:"/academy/9th/math/number-systems/1-1-number-systems",label:"Introduction to Real Numbers",reference:"Class 9 Mathematics \u00b7 \u00a71.1"},
  "class9-notation":{href:"/academy/9th/math/logarithms-and-scientific-notation/2-1-logarithms-and-scientific-notation",label:"Scientific Notation",reference:"Class 9 Mathematics \u00b7 \u00a72.1"},
  "class9-factor-tiles":{href:"/academy/9th/math/factorization/4-1-factorization",label:"Common Factors and Trinomial Factoring",reference:"Class 9 Mathematics \u00b7 \u00a74.1"},
  "class9-balance":{href:"/academy/9th/math/linear-equations-and-inequalities/5-1-linear-equations-and-inequalities",label:"Linear Equations and Inequalities",reference:"Class 9 Mathematics \u00b7 \u00a75.1"},
  "class9-similarity":{href:"/academy/9th/math/similarity-and-mensuration/9-2-similarity-and-mensuration",label:"Area of Similar Figures",reference:"Class 9 Mathematics \u00b7 \u00a79.2"},
  "class9-function-graphs":{href:"/academy/9th/math/graphs-of-functions/10-1-graphs-of-functions",label:"Functions and their Graphs",reference:"Class 9 Mathematics \u00b7 \u00a710.1"},
  "class9-statistics":{href:"/academy/9th/math/statistics/12-2-statistics",label:"Measures of Location",reference:"Class 9 Mathematics \u00b7 \u00a712.2"},
  "class9-logic":{href:"/academy/9th/math/mathematical-reasoning/8-1-mathematical-reasoning",label:"Statement and Logic",reference:"Class 9 Mathematics \u00b7 \u00a78.1"},
  "class9-locus":{href:"/academy/9th/math/construction-and-loci/11-2-construction-and-loci",label:"Loci and Construction",reference:"Class 9 Mathematics \u00b7 \u00a711.5"},
  "class9-freefall":{href:"/academy/9th/physics/kinematics/2-13-free-fall-acceleration",label:"Free Fall Acceleration",reference:"Class 9 Physics \u00b7 \u00a72.13"},
  "class9-energy":{href:"/academy/9th/physics/work-energy-and-power/5-3-conservation-of-energy",label:"Conservation of Energy",reference:"Class 9 Physics \u00b7 \u00a75.3"},
  "class9-hooke":{href:"/academy/9th/physics/mechanical-properties-of-matter/6-2-hookes-law",label:"Hooke's Law",reference:"Class 9 Physics \u00b7 \u00a76.2"},
  "class9-pressure":{href:"/academy/9th/physics/mechanical-properties-of-matter/6-4-pressure",label:"Pressure",reference:"Class 9 Physics \u00b7 \u00a76.4"},
  "class9-particles":{href:"/academy/9th/physics/thermal-properties-of-matter/7-1-kinetic-molecular-theory",label:"Kinetic Molecular Theory of Matter",reference:"Class 9 Physics \u00b7 \u00a77.1"},
  "class9-magnet":{href:"/academy/9th/physics/magnetism/8-5-magnetic-fields",label:"Magnetic Fields",reference:"Class 9 Physics \u00b7 \u00a78.5"},
  "class9-newton":{href:"/academy/9th/physics/dynamics/3-4-newtons-laws",label:"Newton's Laws of Motion",reference:"Class 9 Physics \u00b7 \u00a73.4"},
  "class9-scientific-method":{href:"/academy/9th/physics/nature-of-science/9-5-scientific-method",label:"Scientific Method",reference:"Class 9 Physics \u00b7 \u00a79.5"},
  "class9-ipo":{href:"/academy/9th/computer/systems/1-4-computer-as-a-system",label:"Computer as a System",reference:"Class 9 Computer Science \u00b7 \u00a71.4"},
  "class9-troubleshoot":{href:"/academy/9th/computer/system-troubleshooting/4-2-troubleshooting-strategies",label:"Troubleshooting Strategies",reference:"Class 9 Computer Science \u00b7 \u00a74.2"},
  "class9-software":{href:"/academy/9th/computer/software-system/5-1-software",label:"Software",reference:"Class 9 Computer Science \u00b7 \u00a75.1"},
  "class9-web-layout":{href:"/academy/9th/computer/web-development-with-html-css-and-javascript/8-6-styling-with-css",label:"Styling with CSS",reference:"Class 9 Computer Science \u00b7 \u00a78.6"},
  "class9-data-charts":{href:"/academy/9th/computer/data-science-and-data-gathering/9-4-storage-and-visualization",label:"Structured Data, Storage, and Visualization",reference:"Class 9 Computer Science \u00b7 \u00a79.4"},
  "class9-internet-ethics":{href:"/academy/9th/computer/ethical-social-and-legal-concerns-in-computer-usage/11-6-responsible-internet-use",label:"Responsible Internet Use",reference:"Class 9 Computer Science \u00b7 \u00a711.6"},
  "class9-business-budget":{href:"/academy/9th/computer/entrepreneurship-in-digital-age/12-5-developing-business-plans",label:"Developing Business Plans",reference:"Class 9 Computer Science \u00b7 \u00a712.5"},
  "class9-explainable-ai":{href:"/academy/9th/computer/emerging-technologies-in-computer-science/10-2-ai-algorithms-and-techniques",label:"AI Algorithms and Techniques",reference:"Class 9 Computer Science \u00b7 \u00a710.2"},
  "class9-sets":{href:"/academy/9th/math/sets-and-functions/3-2-sets-and-functions",label:"Operations on Sets",reference:"Class 9 Mathematics \u00b7 \u00a73.2"},
  "class9-slope":{href:"/academy/9th/math/coordinate-geometry/7-2-coordinate-geometry",label:"Equations of Straight Lines",reference:"Class 9 Mathematics \u00b7 \u00a77.2"},
  "class9-trig":{href:"/academy/9th/math/trigonometry/6-2-trigonometry",label:"Trigonometric Ratios",reference:"Class 9 Mathematics \u00b7 \u00a76.2"},
  "class9-probability":{href:"/academy/9th/math/probability/13-2-probability",label:"Relative and Expected Frequency",reference:"Class 9 Mathematics \u00b7 \u00a713.4"},
  "class9-measurement":{href:"/academy/9th/physics/physical-quantities-and-measurements/1-5-length-measuring-instruments",label:"Length Measuring Instruments",reference:"Class 9 Physics \u00b7 \u00a71.5"},
  "class9-motion":{href:"/academy/9th/physics/kinematics/2-9-speed-time-graph",label:"Speed\u2013Time Graph",reference:"Class 9 Physics \u00b7 \u00a72.9"},
  "class9-friction":{href:"/academy/9th/physics/dynamics/3-9-friction",label:"Friction",reference:"Class 9 Physics \u00b7 \u00a73.9"},
  "class9-moments":{href:"/academy/9th/physics/turning-effects-of-force/4-6-principle-of-moments",label:"Principle of Moments",reference:"Class 9 Physics \u00b7 \u00a74.6"},
  "class9-binary":{href:"/academy/9th/computer/number-systems/2-1-numbering-systems",label:"Numbering Systems",reference:"Class 9 Computer Science \u00b7 \u00a72.1"},
  "class9-network":{href:"/academy/9th/computer/introduction-to-computer-networks/6-3-networking-devices",label:"Networking Devices",reference:"Class 9 Computer Science \u00b7 \u00a76.3"},
  "class9-dry-run":{href:"/academy/9th/computer/computational-thinking/7-4-algorithmic-activities-and-dry-run",label:"Algorithmic Activities and Dry Run",reference:"Class 9 Computer Science \u00b7 \u00a77.4\u20137.5"},
  "circular-motion":{href:"/academy/11th/physics/circular-and-rotational-motion/3-2-centripetal-force",label:"Centripetal force",reference:"Class 11 Physics • Ch 3"},
  "quadratic-functions":{href:"/academy/11th/math/theory-of-quadratic-functions/3-1-quadratic-function-basics",label:"Quadratic functions",reference:"Class 11 Mathematics • Ch 3"},
  "decision-boundary":{href:"/ai-ml/machine-learning/supervised-learning/classification/1-1-training-a-binary-classifier",label:"Training a binary classifier",reference:"Machine Learning • Supervised learning"},
  "matrix-transform":{href:"/academy/11th/math/matrices-and-determinants/4-2-matrix-operations",label:"Matrix operations",reference:"Class 11 Mathematics • Ch 4"},
  "calculus-tangent":{href:"/academy/11th/math/differentiation/13-1-tangent-and-derivative",label:"Tangent and derivative",reference:"Class 11 Mathematics • Ch 13"},
  "vector-projection":{href:"/academy/11th/math/vectors-in-space/14-2-dot-product",label:"Dot product",reference:"Class 11 Mathematics • Ch 14"},
  "riemann-integral":{href:"/academy/12th/math/integration/3-6-definite-integrals-and-ftc",label:"Definite integrals",reference:"Class 12 Mathematics • Ch 3"},
  "ideal-gas":{href:"/academy/11th/physics/heat-and-thermodynamics/6-7-second-law-of-thermodynamics",label:"Second law of thermodynamics",reference:"Class 11 Physics • Ch 6"},
  "lorentz-force":{href:"/academy/11th/physics/electromagnetism/10-4-motion-of-a-charged-particle-in-a-magnetic-field",label:"Motion of a charged particle in a magnetic field",reference:"Class 11 Physics • Ch 10"},
  "logic-circuits":{href:"/academy/9th/computer/digital-systems-and-logic-design/3-2-boolean-algebra-and-logic-gates",label:"Boolean algebra and logic gates",reference:"Class 9 Computer Science • Ch 3"},
};
type Grade = "all" | "9" | "10" | "11" | "12" | "extension";
type Focus = "all" | "ml" | "deep" | "llm" | "engineering" | "maps";
type NavigatorSelection = {track:"stem"|"aiml";grade:Grade;category:string;focus:Focus};
const GRADES:Grade[]=["all","9","10","11","12","extension"];
const FOCUSES:Focus[]=["all","ml","deep","llm","engineering","maps"];
const FOCUS_LABELS: Record<Focus,string> = {all:"All AI & ML",ml:"Machine learning foundations",deep:"Deep learning",llm:"Generative AI & LLMs",engineering:"AI engineering",maps:"Learning maps"};
const FOCUS_LABS: Record<Exclude<Focus,"all">,string[]> = {
  ml:["decision-boundary","optimizer-arena"],
  deep:["neural-playground","convolution-studio","diffusion-noise","rl-lab"],
  llm:["attention-studio","vector-rag","token-sampler","lora-adapter","moe-lab","prompt-hallucination"],
  engineering:["quantization-studio","agentic-tools"],
  maps:["stem-ai-graph","roadmap-studio"],
};
type LessonRef={href:string;label:string;reference:string;extension?:boolean};
// Only explicit related syllabus source lessons. An extension label means the
// full workstation includes additional material beyond that source lesson.
const GRADE_LINKS:Record<string,Partial<Record<Exclude<Grade,"all"|"extension">,LessonRef>>> = {
  ...Object.fromEntries(CLASS12_LABS.map(m=>[m.id,{"12":LESSONS[m.id]}])),
  ...Object.fromEntries(CLASS11_LABS.map(m=>[m.id,{"11":LESSONS[m.id]}])),
  ...Object.fromEntries(CLASS10_LABS.map(m=>[m.id,{"10":LESSONS[m.id]}])),
  "class9-number-line":{"9":LESSONS["class9-number-line"]},
  "class9-notation":{"9":LESSONS["class9-notation"]},
  "class9-factor-tiles":{"9":LESSONS["class9-factor-tiles"]},
  "class9-balance":{"9":LESSONS["class9-balance"]},
  "class9-similarity":{"9":LESSONS["class9-similarity"]},
  "class9-function-graphs":{"9":LESSONS["class9-function-graphs"]},
  "class9-statistics":{"9":LESSONS["class9-statistics"]},
  "class9-logic":{"9":LESSONS["class9-logic"]},
  "class9-locus":{"9":LESSONS["class9-locus"]},
  "class9-freefall":{"9":LESSONS["class9-freefall"]},
  "class9-energy":{"9":LESSONS["class9-energy"]},
  "class9-hooke":{"9":LESSONS["class9-hooke"]},
  "class9-pressure":{"9":LESSONS["class9-pressure"]},
  "class9-particles":{"9":LESSONS["class9-particles"]},
  "class9-magnet":{"9":LESSONS["class9-magnet"]},
  "class9-newton":{"9":LESSONS["class9-newton"]},
  "class9-scientific-method":{"9":LESSONS["class9-scientific-method"]},
  "class9-ipo":{"9":LESSONS["class9-ipo"]},
  "class9-troubleshoot":{"9":LESSONS["class9-troubleshoot"]},
  "class9-software":{"9":LESSONS["class9-software"]},
  "class9-web-layout":{"9":LESSONS["class9-web-layout"]},
  "class9-data-charts":{"9":LESSONS["class9-data-charts"]},
  "class9-internet-ethics":{"9":LESSONS["class9-internet-ethics"]},
  "class9-business-budget":{"9":LESSONS["class9-business-budget"]},
  "class9-explainable-ai":{"9":LESSONS["class9-explainable-ai"]},
  "class9-sets":{"9":LESSONS["class9-sets"]},
  "class9-slope":{"9":LESSONS["class9-slope"]},
  "class9-trig":{"9":LESSONS["class9-trig"]},
  "class9-probability":{"9":LESSONS["class9-probability"]},
  "class9-measurement":{"9":LESSONS["class9-measurement"]},
  "class9-motion":{"9":LESSONS["class9-motion"]},
  "class9-friction":{"9":LESSONS["class9-friction"]},
  "class9-moments":{"9":LESSONS["class9-moments"]},
  "class9-binary":{"9":LESSONS["class9-binary"]},
  "class9-network":{"9":LESSONS["class9-network"]},
  "class9-dry-run":{"9":LESSONS["class9-dry-run"]},
  "logic-circuits":{"9":LESSONS["logic-circuits"]},
  "matrix-transform":{
    "10":{href:"/academy/10th/math/matrices/3-5-matrices",label:"Matrix determinants",reference:"Class 10 Mathematics · Ch 3",extension:true},
    "11":{...LESSONS["matrix-transform"],extension:true},
  },
  "circular-motion":{"11":LESSONS["circular-motion"]},
  "quadratic-functions":{"11":LESSONS["quadratic-functions"]},
  "calculus-tangent":{"11":LESSONS["calculus-tangent"],"12":{href:"/academy/12th/math/further-differentiation/2-1-review-of-differentiation-basics",label:"Review of differentiation",reference:"Class 12 Mathematics · Ch 2"}},
  "vector-projection":{"11":LESSONS["vector-projection"]},
  "riemann-integral":{"12":LESSONS["riemann-integral"]},
  "wave-optics":{"12":{href:"/academy/12th/physics/physical-optics/15-5-youngs-double-slit-experiment",label:"Young's double-slit experiment",reference:"Class 12 Physics · Physical optics"}},
  "electric-circuits":{"12":{href:"/academy/12th/physics/electrostatics/16-8-charging-and-discharging-a-capacitor",label:"Charging and discharging a capacitor",reference:"Class 12 Physics · Electrostatics"}},
  "ideal-gas":{"11":{href:"/academy/11th/physics/heat-and-thermodynamics/6-8-carnot-engine-and-carnots-theorem",label:"Carnot engine",reference:"Class 11 Physics · Ch 6"}},
  "lorentz-force":{"11":LESSONS["lorentz-force"]},
  "sorting-algorithms":{"11":{href:"/academy/11th/computer/algorithms-and-problem-solving/3-6-commonly-used-algorithms",label:"Commonly used algorithms",reference:"Class 11 Computer Science · Ch 3",extension:true}},
  "data-structures-tree":{"11":{href:"/academy/11th/computer/computational-structures/4-1-4-trees",label:"Trees",reference:"Class 11 Computer Science · Ch 4",extension:true}},
};
const gradeLabel=(g:Grade)=>g==="all"?"All classes":g==="extension"?"General & extension":"Class "+g;
function gradeReference(l:LabDefinition,grade:Grade):LessonRef|undefined{
  return grade!=="all"&&grade!=="extension"?GRADE_LINKS[l.id]?.[grade]:LESSONS[l.id];
}
function experimentChapter(l:LabDefinition,grade:Grade):{label:string;number:number} {
  const ref=gradeReference(l,grade)||LESSONS[l.id];
  const printed=ref?.reference.match(/(?:§\s*|\bCh(?:apter)?\.?\s*)(\d+)/i);
  const number=l.chapter??(printed?Number(printed[1]):999);
  const slug=ref?.href.startsWith("/academy/")?ref.href.split("/")[4]:undefined;
  const name=slug?slug.split("-").map(w=>w?w[0].toUpperCase()+w.slice(1):"").join(" "):l.badge;
  return {number,label:number!==999?"Chapter "+number+" · "+name:name};
}
function mappedGradeLabel(l:LabDefinition){
  const grades=Object.keys(GRADE_LINKS[l.id]||{});
  return grades.length?"Class "+grades.join(" / ")+(Object.values(GRADE_LINKS[l.id]).some(r=>r?.extension)?" · Includes extension":""):"General / extension";
}
function matchesGrade(l:LabDefinition,g:Grade){
  return g==="all"||(l.track==="stem"&&(g==="extension"?!GRADE_LINKS[l.id]:!!GRADE_LINKS[l.id]?.[g]));
}
function matchesFocus(l:LabDefinition,f:Focus){return f==="all"||(l.track==="aiml"&&FOCUS_LABS[f].includes(l.id))}
const FEATURE_QUESTIONS: Record<string,string> = {
  "circular-motion":"Change speed and radius. Why does acceleration always point inward?",
  "quadratic-functions":"Move the vertex and choose a branch. When can you reverse a quadratic?",
  "decision-boundary":"Train on two datasets. What can a straight boundary learn?",
};
const pill = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-200 dark:hover:bg-neutral-800";
const activePill = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-900 bg-slate-900 px-3 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-teal-600 dark:border-[#00D2B4] dark:bg-[#00D2B4] dark:text-slate-950";
const selectPill=(active:boolean)=>active?activePill:pill;
const card = "rounded-2xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900";
const trackLabel=(t:TrackKey)=>t==="all"?"All experiments":t==="stem"?"STEM Academy":"AI & ML";

function categoryForTrack(c:string,t:TrackKey) {
  if(c==="all")return true;
  return t==="all"|| (t==="stem" ? !["ai","graph"].includes(c) : ["ai","graph"].includes(c));
}
function readCatalog(p:URLSearchParams) {
  const rawTrack=p.get("track"), rawCategory=p.get("category"), linkedId=p.get("lab");
  const linkedLab=!rawTrack&&linkedId&&/^class(9|10|11|12)-/.test(linkedId)?LAB_REGISTRY.find(l=>l.id===linkedId):undefined;
  const linkedGrade=linkedLab?linkedLab.id.match(/^class(9|10|11|12)-/)?.[1] as Grade:undefined;
  const track:TrackKey=rawTrack==="stem"||rawTrack==="aiml"?rawTrack:linkedLab?"stem":"all";
  const category=rawCategory&&CATEGORY_NAMES[rawCategory]&&categoryForTrack(rawCategory,track)?rawCategory:linkedLab?.category||"all";
  const page=Math.max(1,Number.parseInt(p.get("page")||"1",10)||1);
  const savedGrade=(p.get("grade") as Grade)||linkedGrade, savedFocus=p.get("focus") as Focus;
  const grade:Grade=track==="stem"&&savedGrade&&GRADES.includes(savedGrade)?savedGrade:"all";
  const focus:Focus=track==="aiml"&&FOCUSES.includes(savedFocus)?savedFocus:"all";
  return {track,category,grade,focus,q:p.get("q")||"",page,view:p.get("view")==="list"?"list" as const:"grid" as const};
}
function catalogQuery(filters:ReturnType<typeof readCatalog>, lab?:string) {
  const p=new URLSearchParams();
  if(lab)p.set("lab",lab);
  if(filters.track!=="all")p.set("track",filters.track);
  if(filters.category!=="all")p.set("category",filters.category);
  if(filters.grade!=="all")p.set("grade",filters.grade);
  if(filters.focus!=="all")p.set("focus",filters.focus);
  if(filters.q)p.set("q",filters.q);
  if(filters.page>1)p.set("page",String(filters.page));
  if(filters.view==="list")p.set("view","list");
  return "/ai-lab"+(p.size?"?"+p.toString():"");
}
const searchText=(value:string)=>value.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
function matchesLab(l:LabDefinition, filters:ReturnType<typeof readCatalog>) {
  if(!(filters.track==="all"||l.track===filters.track)||!(filters.category==="all"||l.category===filters.category)||!matchesGrade(l,filters.grade)||!matchesFocus(l,filters.focus))return false;
  const terms=searchText(filters.q).split(/\s+/).filter(Boolean);
  if(!terms.length)return true;
  const references=filters.grade==="all"||filters.grade==="extension"?[LESSONS[l.id],...Object.values(GRADE_LINKS[l.id]||{})]:[gradeReference(l,filters.grade)];
  const searchable=searchText([l.label,l.categoryLabel,l.badge,l.schoolTopic,l.aiBridgeTopic,...references.flatMap(r=>r?[r.label,r.reference,r.href]:[])].join(" "));
  return terms.every(term=>searchable.includes(term));
}

export function LabExplorer() {
  const searchParams=useSearchParams(), router=useRouter(), params=searchParams.toString();
  const [filters,setFilters]=useState(()=>readCatalog(new URLSearchParams(params)));
  const [details,setDetails]=useState(false);
  const [navigatorSelection,setNavigatorSelection]=useState<NavigatorSelection|null>(null);
  const [navigatorFiltersOpen,setNavigatorFiltersOpen]=useState(false);
  const navigatorTrigger=useRef<HTMLButtonElement>(null);
  const navigatorPanel=useRef<HTMLElement>(null);
  const activeId=searchParams.get("lab");
  const activeLab=activeId?LAB_REGISTRY.find(l=>l.id===(LAB_ALIASES[activeId]||activeId)):undefined;
  const stageRef=useRef<HTMLDivElement>(null);
  const catalogRef=useRef<HTMLElement>(null);
  const browseRef=useRef<HTMLDivElement>(null);
  const savedPosition=useRef<number|null>(null);
  const catalogAnchor=useRef<{target:"catalog"|"browse"|"search";top:number}|null>(null);
  const firstCatalog=useRef(true);
  const launchTrigger=useRef<string|null>(null);
  const previousActive=useRef<string|null>(null);
  useEffect(()=>setFilters(readCatalog(new URLSearchParams(params))),[params]);
  useLayoutEffect(()=>{
    if(activeLab)return;
    let returnTop=savedPosition.current;
    // A cross-class experiment switch can remount the route. Keep a short-lived
    // session fallback for the original catalog position, not the active lab scroll.
    try {
      const raw=sessionStorage.getItem("toi-lab-return-scroll");
      if(raw){const saved=JSON.parse(raw);if(saved.query===catalogQuery(readCatalog(new URLSearchParams(params)))&&Date.now()-saved.at<900000){returnTop=typeof saved.top==="number"?saved.top:returnTop;sessionStorage.removeItem("toi-lab-return-scroll");}}
    }catch{}
    if(returnTop!==null){
      const top=returnTop;savedPosition.current=null;firstCatalog.current=false;
      const restore=()=>{if(document.getElementById("workstations"))window.scrollTo({top,behavior:"instant"});};
      restore();window.requestAnimationFrame(()=>{restore();window.requestAnimationFrame(restore);});
      return;
    }
    if(catalogAnchor.current){const {target,top}=catalogAnchor.current;const el=target==="search"?document.getElementById("lab-search"):target==="browse"?browseRef.current:catalogRef.current;if(el)window.scrollBy({top:el.getBoundingClientRect().top-top,behavior:"instant"});catalogAnchor.current=null;}
    if(firstCatalog.current){firstCatalog.current=false;if(params&&catalogRef.current){const target=catalogRef.current.getBoundingClientRect().top+window.scrollY-88;window.scrollTo({top:target,behavior:"instant"});}}
  },[activeLab?.id,filters,params]);
  useEffect(()=>{
    setDetails(false);
    if(activeLab) {
      previousActive.current=activeLab.id;
      stageRef.current?.scrollTo({top:0});
    } else if(previousActive.current) {
      const id=launchTrigger.current||previousActive.current;
      const timer=window.setTimeout(()=>document.getElementById("launch-"+id)?.focus({preventScroll:true}),70);
      previousActive.current=null;
      return()=>window.clearTimeout(timer);
    }
  },[activeLab?.id]);
  const filtered=useMemo(()=>{
    const matching=LAB_REGISTRY.filter(l=>matchesLab(l,filters));
    const class9Order: Record<string, number> = {"class9-number-line": 0, "class9-notation": 1, "class9-sets": 2, "class9-factor-tiles": 3, "class9-balance": 4, "class9-trig": 5, "class9-slope": 6, "class9-logic": 7, "class9-similarity": 8, "class9-function-graphs": 9, "class9-locus": 10, "class9-statistics": 11, "class9-probability": 12, "class9-measurement": 13, "class9-freefall": 14, "class9-motion": 15, "class9-newton": 16, "class9-friction": 17, "class9-moments": 18, "class9-energy": 19, "class9-hooke": 20, "class9-pressure": 21, "class9-particles": 22, "class9-magnet": 23, "class9-scientific-method": 24, "class9-ipo": 25, "class9-binary": 26, "logic-circuits": 27, "class9-troubleshoot": 28, "class9-software": 29, "class9-network": 30, "class9-dry-run": 31, "class9-web-layout": 32, "class9-data-charts": 33, "class9-explainable-ai": 34, "class9-internet-ethics": 35, "class9-business-budget": 36};
    const class11Order=Object.fromEntries(CLASS11_LABS.map((m,i)=>[m.id,i]));
    if(filters.track==="stem"&&filters.grade==="11")return matching.sort((a,b)=>(class11Order[a.id]??999)-(class11Order[b.id]??999));
    const class12Order=Object.fromEntries(CLASS12_LABS.map((m,i)=>[m.id,i]));
    if(filters.track==="stem"&&filters.grade==="12")return matching.sort((a,b)=>(class12Order[a.id]??999)-(class12Order[b.id]??999));
    const class10Order=Object.fromEntries(CLASS10_LABS.map((m,i)=>[m.id,i]));
    if(filters.track==="stem"&&filters.grade==="10")return matching.sort((a,b)=>(class10Order[a.id]??999)-(class10Order[b.id]??999));
    return filters.track==="stem"&&filters.grade==="9"?matching.sort((a,b)=>(class9Order[a.id]??999)-(class9Order[b.id]??999)):matching;
  },[filters]);
  const pageSize=12, pages=Math.max(1,Math.ceil(filtered.length/pageSize));
  const page=Math.min(filters.page,pages), currentFiltered=filtered.slice((page-1)*pageSize,page*pageSize);
  const setFilter=(patch:Partial<typeof filters>)=>{
    // A filter changed from the sticky subject list or pagination should reveal
    // the start of the new results, not the hero or an unrelated page footer.
    const catalogTop=catalogRef.current?.getBoundingClientRect().top;
    const browseTop=browseRef.current?.getBoundingClientRect().top;
    const searchTop=document.getElementById("lab-search")?.getBoundingClientRect().top;
    if(patch.q!==undefined&&searchTop!==undefined&&searchTop>=72&&searchTop<window.innerHeight)catalogAnchor.current={target:"search",top:searchTop};
    else if(browseTop!==undefined&&browseTop<108&&patch.view===undefined)catalogAnchor.current={target:"browse",top:108};
    else if(catalogTop!==undefined)catalogAnchor.current={target:"catalog",top:catalogTop};
    setFilters(old=>({...old,...patch,page:patch.page??1}));
  };
  const chooseTrack=(track:TrackKey)=>setFilter({track,category:"all",grade:"all",focus:"all"});
  const clear=()=>setFilter({track:"all",category:"all",grade:"all",focus:"all",q:"",page:1,view:filters.view});
  const clearFilters=()=>setFilter({category:"all",grade:"all",focus:"all",page:1});
  const selectLab=(id:string|null)=>{
    if(!activeLab&&id){launchTrigger.current=id;savedPosition.current=window.scrollY;try{sessionStorage.setItem("toi-lab-return-scroll",JSON.stringify({query:catalogQuery({...filters,page}),top:window.scrollY,at:Date.now()}));}catch{}}
    router.push(catalogQuery({...filters,page},id||undefined),{scroll:false});
  };
  useEffect(()=>{
    if(!activeLab)return;
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){if(details){setDetails(false);return;}selectLab(null);}};
    window.addEventListener("keydown",escape);return()=>window.removeEventListener("keydown",escape);
  },[activeLab?.id,details,filters,page]);

  useEffect(()=>{
    if(!details)return;
    const trigger=navigatorTrigger.current;
    const frame=window.requestAnimationFrame(()=>{
      const panel=navigatorPanel.current;
      const selected=panel?.querySelector<HTMLElement>('[aria-current="page"]');
      (selected||panel)?.focus();
    });
    const trap=(event:KeyboardEvent)=>{
      if(event.key!=="Tab")return;
      const focusable=Array.from(navigatorPanel.current?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],[tabindex="0"]')||[]);
      if(!focusable.length)return;
      const first=focusable[0],last=focusable[focusable.length-1],current=document.activeElement;
      if(event.shiftKey&&(current===first||!navigatorPanel.current?.contains(current))){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&(current===last||!navigatorPanel.current?.contains(current))){event.preventDefault();first.focus();}
    };
    window.addEventListener("keydown",trap);
    return()=>{window.cancelAnimationFrame(frame);window.removeEventListener("keydown",trap);trigger?.focus({preventScroll:true});};
  },[details]);

  if(activeLab){
    const mapped=Object.keys(GRADE_LINKS[activeLab.id]||{}) as Grade[];
    const navGrade:Grade=filters.grade!=="all"&&filters.grade!=="extension"&&matchesGrade(activeLab,filters.grade)?filters.grade:mapped.length===1?mapped[0]:"all";
    const list=LAB_REGISTRY.filter(l=>l.track===activeLab.track&&l.category===activeLab.category&&(navGrade==="all"||matchesGrade(l,navGrade))&&(activeLab.track!=="aiml"||filters.focus==="all"||!matchesFocus(activeLab,filters.focus)||matchesFocus(l,filters.focus))).sort((a,b)=>{
      const ca=experimentChapter(a,navGrade),cb=experimentChapter(b,navGrade);
      return ca.number-cb.number||ca.label.localeCompare(cb.label)||((gradeReference(a,navGrade)?.reference||"").localeCompare(gradeReference(b,navGrade)?.reference||"",undefined,{numeric:true}));
    });
    const defaultNavigator:NavigatorSelection={track:activeLab.track,grade:navGrade,category:activeLab.track==="stem"?activeLab.category:"all",focus:activeLab.track==="aiml"&&matchesFocus(activeLab,filters.focus)?filters.focus:"all"};
    const drawerSelection=navigatorSelection||defaultNavigator;
    const drawerLabs=LAB_REGISTRY.filter(l=>l.track===drawerSelection.track&&(drawerSelection.track==="stem"?(drawerSelection.category==="all"||l.category===drawerSelection.category)&&matchesGrade(l,drawerSelection.grade):matchesFocus(l,drawerSelection.focus))).sort((a,b)=>{
      const ca=experimentChapter(a,drawerSelection.grade),cb=experimentChapter(b,drawerSelection.grade);
      return a.categoryLabel.localeCompare(b.categoryLabel)||ca.number-cb.number||ca.label.localeCompare(cb.label)||((gradeReference(a,drawerSelection.grade)?.reference||"").localeCompare(gradeReference(b,drawerSelection.grade)?.reference||"",undefined,{numeric:true}));
    });
    const groups=new Map<string,LabDefinition[]>();
    drawerLabs.forEach(l=>{const {label}=experimentChapter(l,drawerSelection.grade);const group=(drawerSelection.track==="stem"&&drawerSelection.category==="all"?l.categoryLabel+" · ":"")+(drawerSelection.track==="stem"&&drawerSelection.grade==="all"?mappedGradeLabel(l)+" · ":"")+label;const existing=groups.get(group)||[];existing.push(l);groups.set(group,existing);});
    const drawerSubjects=NAV_CATEGORIES.filter(c=>categoryForTrack(c,"stem")&&LAB_REGISTRY.some(l=>l.track==="stem"&&l.category===c&&matchesGrade(l,drawerSelection.grade)));
    const currentChapter=experimentChapter(activeLab,navGrade).label;
    const index=list.findIndex(l=>l.id===activeLab.id);
    const preceding=list[index-1], following=list[index+1], lesson=gradeReference(activeLab, navGrade)||LESSONS[activeLab.id];
    const Component=activeLab.component;
    const sharedGradeWorkbench=/^class(9|10|11|12)-/.test(activeLab.id);
    const hasOwnLessonIntro=FEATURED_IDS.includes(activeLab.id)||sharedGradeWorkbench;
    return <div ref={stageRef} className="fixed inset-0 z-50 overflow-y-auto bg-[#f7f9fb] text-slate-950 dark:bg-[#080808] dark:text-slate-100">
      <nav aria-label="Workstation controls" className="sticky top-0 z-20 border-b border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        <div className="mx-auto max-w-[1600px] px-3 py-2 sm:px-4 lg:px-5">
          <div className="flex items-center justify-between gap-2">
            <button className={pill+" shrink-0 px-2 text-xs sm:px-3 sm:text-sm"} aria-label="Back to Lab" onClick={()=>selectLab(null)}><ArrowLeft size={16}/><span className="hidden sm:inline">Back to Lab</span><span className="sm:hidden">Lab</span></button>
            <button ref={navigatorTrigger} className={selectPill(details)+" shrink-0 px-2 text-xs sm:px-3 sm:text-sm"} aria-label="Browse experiments" aria-expanded={details} aria-controls="experiment-navigator" onClick={()=>{setNavigatorSelection(defaultNavigator);setNavigatorFiltersOpen(false);setDetails(true);}}><List className="hidden sm:block" size={17}/><span>Experiments</span></button>
            <p title={currentChapter} className="hidden min-w-0 flex-1 truncate px-2 text-center text-sm font-semibold text-slate-600 lg:block dark:text-slate-300">{currentChapter}</p>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button className={pill+" px-2 sm:px-3"} disabled={!preceding} onClick={()=>preceding&&selectLab(preceding.id)} aria-label="Previous experiment" title={preceding?.label||"First experiment"}><ChevronLeft size={18}/><span className="hidden sm:inline">Prev</span></button>
              <span className="px-1 text-xs tabular-nums font-semibold text-slate-500 dark:text-slate-400">{index+1}/{list.length}</span>
              <button className={pill+" px-2 sm:px-3"} disabled={!following} onClick={()=>following&&selectLab(following.id)} aria-label="Next experiment" title={following?.label||"Last experiment"}><span className="hidden sm:inline">Next</span><ChevronRight size={18}/></button>

            </div>
          </div>

        </div>
      </nav>
      {details&&<div className="fixed inset-0 z-40">
        <button type="button" tabIndex={-1} aria-label="Close experiment navigator" className="absolute inset-0 bg-slate-950/35" onClick={()=>setDetails(false)}/>
        <aside ref={navigatorPanel} id="experiment-navigator" role="dialog" aria-modal="true" aria-label="Experiment navigator" tabIndex={-1} className="relative flex h-full w-full max-w-[420px] flex-col border-r border-slate-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 p-4 dark:border-neutral-800">
            <div className="min-w-0"><h2 className="text-xl font-black">Experiments</h2><p className="mt-1 text-xs font-semibold text-teal-700 dark:text-[#00D2B4]">Current: {navGrade!=="all"?gradeLabel(navGrade)+" · ":""}{activeLab.categoryLabel}</p></div>
            <button aria-label="Close experiments" onClick={()=>setDetails(false)} className={pill+" shrink-0 p-2"}><X size={20}/></button>
          </div>
          <div className="shrink-0 border-b border-slate-200 px-3 py-3 dark:border-neutral-800 sm:px-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-600 dark:text-slate-300">{drawerSelection.track==="stem"?gradeLabel(drawerSelection.grade)+" · "+(drawerSelection.category==="all"?"All subjects":CATEGORY_NAMES[drawerSelection.category]):FOCUS_LABELS[drawerSelection.focus]}</p><p aria-live="polite" className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{drawerLabs.length} {drawerLabs.length===1?"experiment":"experiments"}</p></div>
              <button type="button" aria-label="Filter experiments" aria-expanded={navigatorFiltersOpen} aria-controls="navigator-filters" className={selectPill(navigatorFiltersOpen)+" shrink-0 !min-h-9 px-2.5 py-1.5 text-xs"} onClick={()=>setNavigatorFiltersOpen(open=>!open)}><Sliders size={15}/>Filter</button>
            </div>
            {navigatorFiltersOpen&&<div id="navigator-filters" className="mt-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Learning path">
              {(["stem","aiml"] as const).map(track=><button key={track} aria-pressed={drawerSelection.track===track} className={selectPill(drawerSelection.track===track)+" !min-h-9 px-2 py-1.5 text-xs"} onClick={()=>{if(track===drawerSelection.track)return;setNavigatorSelection(track==="stem"?{track,grade:navGrade!=="all"?navGrade:"9",category:activeLab.track==="stem"?activeLab.category:"all",focus:"all"}:{track,grade:"all",category:"all",focus:"all"});}}>{trackLabel(track)}</button>)}
            </div>
            {drawerSelection.track==="stem"?<>
              <div role="group" aria-label="Class" className="flex flex-wrap items-center gap-1.5"><span className="mr-1 text-xs font-semibold text-slate-500">Class</span>{(["9","10","11","12","all"] as Grade[]).map(grade=><button key={grade} aria-label={grade==="all"?"All classes":gradeLabel(grade)} aria-pressed={drawerSelection.grade===grade} className={selectPill(drawerSelection.grade===grade)+" !min-h-8 px-2.5 py-1 text-xs"} onClick={()=>setNavigatorSelection({...drawerSelection,grade,category:drawerSelection.category!=="all"&&LAB_REGISTRY.some(l=>l.track==="stem"&&l.category===drawerSelection.category&&matchesGrade(l,grade))?drawerSelection.category:"all"})}>{grade==="all"?"All":grade}</button>)}</div>
              <div role="group" aria-label="Subject" className="flex flex-wrap items-center gap-1.5"><span className="mr-1 text-xs font-semibold text-slate-500">Subject</span>{["all",...drawerSubjects].map(category=><button key={category} aria-pressed={drawerSelection.category===category} className={selectPill(drawerSelection.category===category)+" !min-h-8 px-2.5 py-1 text-xs"} onClick={()=>setNavigatorSelection({...drawerSelection,category})}>{category==="all"?"All":CATEGORY_NAMES[category]}</button>)}</div>
            </>:<div role="group" aria-label="AI and ML focus" className="flex flex-wrap gap-1.5">{FOCUSES.map(focus=><button key={focus} aria-pressed={drawerSelection.focus===focus} className={selectPill(drawerSelection.focus===focus)+" !min-h-8 px-2.5 py-1 text-xs"} onClick={()=>setNavigatorSelection({...drawerSelection,focus})}>{FOCUS_LABELS[focus]}</button>)}</div>}
            </div>}
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-4">
            {!drawerLabs.length&&<p className="text-sm text-slate-600 dark:text-slate-300">No experiments in this selection yet. Choose another class or subject.</p>}
            {Array.from(groups).map(([chapter,labs])=><section key={chapter} aria-label={chapter}><h3 className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">{chapter}</h3><div className="grid gap-2">
              {labs.map(l=><button type="button" key={l.id} aria-current={l.id===activeLab.id?"page":undefined} onClick={()=>{setDetails(false);if(l.id!==activeLab.id)selectLab(l.id);}} className={"flex w-full min-w-0 items-center gap-3 rounded-lg border p-2 text-left transition focus-visible:outline-2 focus-visible:outline-teal-600 "+(l.id===activeLab.id?"border-teal-600 bg-teal-50 dark:border-[#00D2B4] dark:bg-neutral-800":"border-slate-200 bg-white hover:border-teal-500 dark:border-neutral-800 dark:bg-neutral-900")}>
                <span aria-hidden="true" className="w-[82px] shrink-0 [&>svg]:w-full"><LabPreview id={l.id} label={l.label} compact/></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold leading-snug">{l.label}</span>{l.id===activeLab.id&&<span className="mt-1 block text-xs font-bold text-teal-700 dark:text-[#00D2B4]">Current experiment</span>}</span>
              </button>)}
            </div></section>)}
          </div>
        </aside>
      </div>}
      <main className={"mx-auto max-w-[1600px] p-3 sm:p-4 lg:p-5"+(sharedGradeWorkbench?" lg:h-[calc(100dvh-64px)]":"")}>
        {!hasOwnLessonIntro&&lesson&&<Link href={lesson.href} prefetch={false} className="mb-3 inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:underline dark:text-[#00D2B4]"><BookOpen size={14}/>{lesson.reference} · {lesson.label}<ArrowRight size={14}/></Link>}
        <div className={sharedGradeWorkbench?"min-w-0 lg:h-full":hasOwnLessonIntro?"min-w-0":card+" min-w-0 overflow-hidden p-3 sm:p-4"}>
          <Component key={activeLab.id} onNavigate={()=>{}} onOpenChapter={()=>{}}/>
        </div>
      </main>
    </div>;
  }

  const visibleCategories=NAV_CATEGORIES.filter(c=>categoryForTrack(c,filters.track));
  const featureVisible=filters.track==="all"&&filters.category==="all"&&!filters.q.trim();
  const allCount=LAB_REGISTRY.length;
  const launch=(l:LabDefinition,id?:string)=><button type="button" id={id||"launch-"+l.id} onClick={()=>selectLab(l.id)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-teal-600 dark:bg-[#00D2B4] dark:text-slate-950">Open experiment <ArrowRight size={15}/></button>;
  return <div className="min-h-screen bg-[#f7f9fb] pb-16 text-slate-950 dark:bg-[#080808] dark:text-slate-100">
    {/* Avoid the site-wide horizontal overflow setting making a non-scrolling ancestor for sticky navigation. */}
    <style>{`html:has(#workstations),body:has(#workstations){overflow-x:clip;overflow-y:visible}`}</style>
    <section className="relative border-b border-slate-200/60 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#000000] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto max-w-7xl">
            {/* Massive Bold Headlines (3 Lines) */}
            <div className="space-y-1 sm:space-y-2 max-w-6xl">
              <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9]">
                Experiment
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.75rem] font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9] flex items-baseline gap-3 sm:gap-4 flex-wrap sm:flex-nowrap sm:whitespace-nowrap">
                <span>Artificial</span>
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  intelligence.
                </span>
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 dark:text-slate-600 uppercase leading-[0.9]">
                In Real Time.
              </h1>
            </div>

            {/* Asymmetric Subtitle & Action Grid */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 dark:border-[#1F1F1F] pt-8 sm:pt-10">
              <div className="lg:col-span-7">
                <p className="text-xl sm:text-2xl font-medium text-slate-700 dark:text-slate-300 leading-snug max-w-2xl font-sans">
                  Bridge foundational mathematics, physics, and computing
                  directly to frontier AI models. Manipulate attention
                  heatmaps, low-rank matrices, token sampling probabilities, and
                  loss landscapes in your browser.
                </p>
              </div>

              {/* Action Buttons: Obsidian Pill + White Pill */}
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
                <a
                  href="#workstations"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] dark:bg-[#00D2B4] dark:text-slate-950 px-7 py-4 text-sm font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#00baa0] hover:shadow-lg hover:shadow-slate-900/15 active:scale-95 group border-0 cursor-pointer"
                >
                  <span>Explore {LAB_REGISTRY.length} Workstations</span>
                  <span className="text-[#00D2B4] dark:text-slate-950 font-mono text-sm group-hover:translate-x-1 transition-transform">
                    ↓
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => selectLab("stem-ai-graph")}
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#141414] dark:border dark:border-[#1F1F1F] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white transition-all hover:bg-slate-50 dark:hover:bg-[#1F1F1F] shadow-sm active:scale-95 border-0 cursor-pointer"
                >
                  <span>STEM ⇄ AI Dependency Graph</span>
                  <span className="text-[#00D2B4] font-mono text-xs">→</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. HIGH-TRUST METRICS BAR (CRISP WHITE WITH 4 ACCENT PILLARS)
           ========================================================================= */}
        <section className="border-b border-slate-200/60 dark:border-[#1F1F1F] bg-white dark:bg-[#070707] py-10 px-6 font-mono shadow-2xs">
          <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="border-l-[3px] border-[#00D2B4] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                {LAB_REGISTRY.length}
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                Visual Workstations
              </div>
            </div>
            <div className="border-l-[3px] border-[#8B5CF6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                100%
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                In-Browser Client Compute
              </div>
            </div>
            <div className="border-l-[3px] border-[#FBB05B] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                5
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                STEM Disciplines
              </div>
            </div>
            <div className="border-l-[3px] border-[#52C69D] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] dark:text-[#00D2B4] font-sans">
                0.0s
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                Setup & Install Time
              </div>
            </div>
          </div>
        </section>

    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      {featureVisible&&<section className="py-7 sm:py-9">
        <h2 className="text-xl font-black tracking-tight sm:text-2xl">Start with these experiments</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Three short experiments, each with a specific question to investigate.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {FEATURED_IDS.map(id=>LAB_REGISTRY.find(l=>l.id===id)!).map(l=><article key={l.id} className={card+" flex flex-col gap-3 p-4 sm:p-5"}>
            <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-[#00D2B4]"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 dark:bg-neutral-800">{getLabIcon(l.iconName)}</span>{LESSONS[l.id].reference}</div>
            <LabPreview id={l.id} label={l.label}/>
            <h3 className="font-black text-lg leading-snug">{l.label}</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{FEATURE_QUESTIONS[l.id]}</p>
            <div className="mt-auto">{launch(l,"featured-"+l.id)}</div>
          </article>)}
        </div>
      </section>}

      <section id="workstations" ref={catalogRef} className="scroll-mt-24 py-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-[#00D2B4]">Experiment library</p><h2 className="mt-1 text-2xl font-black tracking-tight">Find a lab</h2></div>
          <Link href="/simulations" prefetch={false} className={pill}><Layers size={16}/><span>Simulation Library</span><ArrowRight size={15}/></Link>
        </div>
        <div className="mt-5 grid gap-2 sm:grid-cols-3" aria-label="Learning path">
          {(["stem","aiml","all"] as const).map(t=><button key={t} type="button" onClick={()=>chooseTrack(t)} aria-pressed={filters.track===t} className={"rounded-xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-teal-600 "+(filters.track===t?"border-teal-700 bg-teal-50 text-teal-900 dark:border-[#00D2B4] dark:bg-neutral-800 dark:text-[#00D2B4]":"border-slate-200 bg-white text-slate-700 hover:border-teal-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-slate-200")}>
            <span className="flex items-center gap-2 font-black">{getLabIcon(t==="stem"?"Calculator":t==="aiml"?"Brain":"Layers")}{trackLabel(t)}<span className="ml-auto text-xs tabular-nums opacity-80">{t==="stem"?STEM_LAB_REGISTRY.length:t==="aiml"?AIML_LAB_REGISTRY.length:allCount}</span></span><span className="mt-1 block text-xs leading-snug">{t==="stem"?"Choose class, then subject":t==="aiml"?"Choose your learning focus":"Browse the complete library"}</span>
          </button>)}
        </div>
        {filters.track==="stem"&&<div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">1 · Choose your class</p>
          <div className="flex flex-wrap gap-2">{GRADES.map(g=><button type="button" key={g} aria-pressed={filters.grade===g} className={selectPill(filters.grade===g)} onClick={()=>setFilter({grade:g,category:"all"})}>{gradeLabel(g)}<span className="text-xs opacity-70">{STEM_LAB_REGISTRY.filter(l=>matchesGrade(l,g)).length}</span></button>)}</div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Class tabs contain only experiments with related verified lessons. Some include extensions; additional labs remain under General & extension.</p>
        </div>}
        {filters.track==="aiml"&&<div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Choose your learning focus</p>
          <div className="flex flex-wrap gap-2">{FOCUSES.map(f=><button type="button" key={f} aria-pressed={filters.focus===f} className={selectPill(filters.focus===f)} onClick={()=>setFilter({focus:f,category:"all"})}>{FOCUS_LABELS[f]}<span className="text-xs opacity-70">{AIML_LAB_REGISTRY.filter(l=>matchesFocus(l,f)).length}</span></button>)}</div>
        </div>}
        <div ref={browseRef} className="mt-4 grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className={card+" h-fit p-3 sm:p-4 lg:sticky lg:top-24 lg:self-start"}>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{filters.track==="stem"?"2 · Choose subject":"Topic"}</p>
            <div className="flex flex-wrap gap-1.5 lg:flex-col">
              {["all",...visibleCategories].map(c=><button key={c} type="button" onClick={()=>setFilter({category:c})} aria-pressed={filters.category===c} className={"flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-teal-600 "+(filters.category===c?"bg-teal-50 text-teal-800 dark:bg-neutral-800 dark:text-[#00D2B4]":"text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-neutral-800")}>{CATEGORY_NAMES[c]}<span className="text-xs opacity-60">{LAB_REGISTRY.filter(l=>(filters.track==="all"||l.track===filters.track)&&(c==="all"||l.category===c)&&matchesGrade(l,filters.grade)&&matchesFocus(l,filters.focus)).length}</span></button>)}
            </div>
          </aside>
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p aria-live="polite" className="text-sm font-semibold text-slate-600 dark:text-slate-300">{filtered.length} {filtered.length===1?"experiment":"experiments"}{filters.grade!=="all"?` · ${gradeLabel(filters.grade)}`:""}{filters.focus!=="all"?` · ${FOCUS_LABELS[filters.focus]}`:""}{filters.category!=="all"?` · ${CATEGORY_NAMES[filters.category]}`:""}</p>
              <div className="flex min-w-0 w-full flex-wrap items-center justify-end gap-2 sm:w-auto" aria-label="Catalog controls">
          <div className="order-last w-full sm:order-none sm:w-52 lg:w-64">
            <label htmlFor="lab-search" className="sr-only">Search experiments</label>
            <div className="flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 dark:border-neutral-800 dark:bg-neutral-900">
              <Search className="shrink-0 text-slate-400" size={19}/>
              <input id="lab-search" className="min-w-0 w-full py-1.5 text-sm outline-none bg-transparent" type="search" placeholder="Search experiments…" value={filters.q} onChange={e=>setFilter({q:e.target.value})}/>
              {filters.q&&<button type="button" aria-label="Clear search" className="p-1.5 text-slate-600 dark:text-slate-300" onClick={()=>setFilter({q:""})}><X size={17}/></button>}
            </div>
          </div>
                {(filters.category!=="all"||filters.grade!=="all"||filters.focus!=="all")&&<button className="text-xs font-semibold text-teal-700 dark:text-[#00D2B4]" onClick={clearFilters}>Clear filters</button>}
                <button className={selectPill(filters.view==="grid")+" min-h-9 p-2"} aria-label="Grid view" aria-pressed={filters.view==="grid"} onClick={()=>setFilter({view:"grid",page})}><LayoutGrid size={16}/></button>
                <button className={selectPill(filters.view==="list")+" min-h-9 p-2"} aria-label="List view" aria-pressed={filters.view==="list"} onClick={()=>setFilter({view:"list",page})}><List size={16}/></button>
              </div>
            </div>
            <div role="region" aria-label="Experiment results" className="min-w-0">
            {currentFiltered.length===0?<div className={card+" p-8 text-center"}><p className="font-bold">No experiments match this selection yet</p><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{filters.q.trim()?"Try another keyword, clear the search, or broaden the filters.":filters.grade!=="all"&&filters.grade!=="extension"?"The current lab library does not cover every class and subject. Study the related lessons or browse general experiments.":"Try another keyword or broaden your filters."}</p><div className="mt-4 flex flex-wrap justify-center gap-2">{filters.grade!=="all"&&filters.grade!=="extension"&&<Link className={pill} prefetch={false} href={`/academy/${filters.grade}th`}>Open Class {filters.grade} curriculum</Link>}{filters.q.trim()&&<button className={pill} onClick={()=>setFilter({q:""})}>Clear search</button>}<button className={pill} onClick={clear}>Show all experiments</button></div></div>:
            <div className={filters.view==="grid"?"grid gap-3 sm:grid-cols-2 xl:grid-cols-3":"grid gap-2"}>
              {currentFiltered.map(l=><article key={l.id} className={card+(filters.view==="grid"?" flex flex-col gap-3 p-4":" flex flex-wrap items-center gap-3 p-3")}>
                <LabPreview id={l.id} label={l.label} compact={filters.view==="list"}/>
                <div className={"flex items-center gap-2 "+(filters.view==="list"?" shrink-0":"")}><span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-neutral-800 dark:text-[#00D2B4]">{getLabIcon(l.iconName)}</span><span className="text-xs font-bold text-slate-600 dark:text-slate-300">{l.categoryLabel}</span></div>
                <div className={filters.view==="list"?"flex-1 min-w-[170px]":"min-w-0 flex-1"}>
                  <h3 className="font-bold leading-snug">{l.label}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{gradeReference(l,filters.grade)?.reference|| (l.track==="stem"?mappedGradeLabel(l):l.badge)}{gradeReference(l,filters.grade)?.extension?" · Includes extension":""}</p>
                </div>
                {launch(l)}
              </article>)}
            </div>}
            {pages>1&&<div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-neutral-800">
              <span className="text-xs text-slate-500">Showing {(page-1)*pageSize+1}–{Math.min(page*pageSize,filtered.length)} of {filtered.length}</span>
              <div className="flex items-center gap-2"><button className={pill} disabled={page===1} onClick={()=>setFilter({page:page-1})}><ChevronLeft size={16}/>Previous</button><span className="text-sm font-semibold">{page}/{pages}</span><button className={pill} disabled={page===pages} onClick={()=>setFilter({page:page+1})}>Next<ChevronRight size={16}/></button></div>
            </div>}
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>;
}
