"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import type { PracticalLabLink } from "@/lib/content/practicals";

const LAB_COMPONENTS = {
  KinematicsSimulator: dynamic(
    () => import("@/components/lab/stem/KinematicsSimulator").then((m) => m.KinematicsSimulator),
    { ssr: false },
  ),
  WaveOpticsLab: dynamic(
    () => import("@/components/lab/stem/WaveOpticsLab").then((m) => m.WaveOpticsLab),
    { ssr: false },
  ),
  ElectromagnetismLab: dynamic(
    () => import("@/components/lab/stem/ElectromagnetismLab").then((m) => m.ElectromagnetismLab),
    { ssr: false },
  ),
  ElectricCircuitLab: dynamic(
    () => import("@/components/lab/stem/ElectricCircuitLab").then((m) => m.ElectricCircuitLab),
    { ssr: false },
  ),
  LogicCircuitLab: dynamic(
    () => import("@/components/lab/stem/LogicCircuitLab").then((m) => m.LogicCircuitLab),
    { ssr: false },
  ),
  ChemicalKineticsLab: dynamic(
    () => import("@/components/lab/stem/ChemicalKineticsLab").then((m) => m.ChemicalKineticsLab),
    { ssr: false },
  ),
  AcidBaseTitrationLab: dynamic(
    () => import("@/components/lab/stem/AcidBaseTitrationLab").then((m) => m.AcidBaseTitrationLab),
    { ssr: false },
  ),
  ChemicalEquilibriumLab: dynamic(
    () =>
      import("@/components/lab/stem/ChemicalEquilibriumLab").then((m) => m.ChemicalEquilibriumLab),
    { ssr: false },
  ),
  MendelianGeneticsLab: dynamic(
    () => import("@/components/lab/stem/MendelianGeneticsLab").then((m) => m.MendelianGeneticsLab),
    { ssr: false },
  ),
  EnzymeKineticsLab: dynamic(
    () => import("@/components/lab/stem/EnzymeKineticsLab").then((m) => m.EnzymeKineticsLab),
    { ssr: false },
  ),
  DnaTranscriptionLab: dynamic(
    () => import("@/components/lab/stem/DnaTranscriptionLab").then((m) => m.DnaTranscriptionLab),
    { ssr: false },
  ),
  IdealGasCarnotLab: dynamic(
    () => import("@/components/lab/stem/IdealGasCarnotLab").then((m) => m.IdealGasCarnotLab),
    { ssr: false },
  ),
  LorentzElectromagnetismLab: dynamic(
    () =>
      import("@/components/lab/stem/LorentzElectromagnetismLab").then(
        (m) => m.LorentzElectromagnetismLab,
      ),
    { ssr: false },
  ),
};

export function PracticalLabEmbed({ lab }: { lab: PracticalLabLink }) {
  const Lab = LAB_COMPONENTS[lab.component];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-[#1F1F1F] dark:bg-[#0D0D0D]">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#00A890]">
            Interactive STEM Lab
          </p>
          <h2 className="mt-1 text-lg font-black text-[#0F172A] dark:text-white">{lab.title}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{lab.practiceHint}</p>
        </div>
        <Link
          href={`/ai-lab?lab=${lab.explorerId}`}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E293B]"
        >
          Open full lab
          <span className="text-[#00D2B4]">→</span>
        </Link>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-100 dark:border-[#1A1A1A]">
        <Lab />
      </div>
    </section>
  );
}
