"use client";
import React from "react";
import dynamic from "next/dynamic";

const ArgandPlaneLab = dynamic(
  () => import("./ArgandPlaneLab").then((m) => m.ArgandPlaneLab),
  { ssr: false }
);
const VectorProjectionLab = dynamic(
  () => import("./VectorProjectionLab").then((m) => m.VectorProjectionLab),
  { ssr: false }
);
const MatrixTransformLab = dynamic(
  () => import("./MatrixTransformLab").then((m) => m.MatrixTransformLab),
  { ssr: false }
);
const CalculusTangentLab = dynamic(
  () => import("./CalculusTangentLab").then((m) => m.CalculusTangentLab),
  { ssr: false }
);
const RiemannIntegralLab = dynamic(
  () => import("./RiemannIntegralLab").then((m) => m.RiemannIntegralLab),
  { ssr: false }
);
const KinematicsSimulator = dynamic(
  () => import("./KinematicsSimulator").then((m) => m.KinematicsSimulator),
  { ssr: false }
);
const WaveOpticsLab = dynamic(
  () => import("./WaveOpticsLab").then((m) => m.WaveOpticsLab),
  { ssr: false }
);
const ElectromagnetismLab = dynamic(
  () => import("./ElectromagnetismLab").then((m) => m.ElectromagnetismLab),
  { ssr: false }
);
const ChemicalKineticsLab = dynamic(
  () => import("./ChemicalKineticsLab").then((m) => m.ChemicalKineticsLab),
  { ssr: false }
);
const MendelianGeneticsLab = dynamic(
  () => import("./MendelianGeneticsLab").then((m) => m.MendelianGeneticsLab),
  { ssr: false }
);
const BinaryTreeLab = dynamic(
  () => import("./BinaryTreeLab").then((m) => m.BinaryTreeLab),
  { ssr: false }
);
const LogicCircuitLab = dynamic(
  () => import("./LogicCircuitLab").then((m) => m.LogicCircuitLab),
  { ssr: false }
);

interface StemLabRendererProps {
  labId: string;
}

export const StemLabRenderer: React.FC<StemLabRendererProps> = ({ labId }) => {
  switch (labId) {
    case "ArgandPlaneLab":
      return <ArgandPlaneLab />;
    case "VectorProjectionLab":
      return <VectorProjectionLab />;
    case "MatrixTransformLab":
      return <MatrixTransformLab />;
    case "CalculusTangentLab":
      return <CalculusTangentLab />;
    case "RiemannIntegralLab":
      return <RiemannIntegralLab />;
    case "KinematicsSimulator":
      return <KinematicsSimulator />;
    case "WaveOpticsLab":
      return <WaveOpticsLab />;
    case "ElectromagnetismLab":
      return <ElectromagnetismLab />;
    case "ChemicalKineticsLab":
      return <ChemicalKineticsLab />;
    case "MendelianGeneticsLab":
      return <MendelianGeneticsLab />;
    case "BinaryTreeLab":
      return <BinaryTreeLab />;
    case "LogicCircuitLab":
      return <LogicCircuitLab />;
    default:
      return null;
  }
};
