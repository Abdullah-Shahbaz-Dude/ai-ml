"use client";
import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Sparkles, Sliders, Flame, Atom, CheckCircle2 } from 'lucide-react';

interface ChemicalKineticsLabProps {
  onOpenChapter?: (key: string) => void;
}

type ReactionType = 'haber' | 'combustion' | 'peroxide';

export const ChemicalKineticsLab: React.FC<ChemicalKineticsLabProps> = ({ onOpenChapter }) => {
  const [reaction, setReaction] = useState<ReactionType>('haber');
  const [molesA, setMolesA] = useState<number>(2.0); // e.g. N2 or CH4
  const [molesB, setMolesB] = useState<number>(5.0); // e.g. H2 or O2
  const [tempK, setTempK] = useState<number>(450); // Temperature in Kelvin
  const [hasCatalyst, setHasCatalyst] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Reaction constants & stoichiometry
  const reactionConfig = {
    haber: {
      name: 'Haber-Bosch Ammonia Synthesis',
      equation: 'N₂ + 3H₂ ⇌ 2NH₃',
      reactantA: 'N₂',
      reactantB: 'H₂',
      product: 'NH₃',
      ratioA: 1,
      ratioB: 3,
      ratioP: 2,
      molarMassA: 28.02,
      molarMassB: 2.016,
      molarMassP: 17.031,
      baseEa: 95, // kJ/mol uncatalyzed
      catEa: 45, // kJ/mol with iron catalyst
      deltaH: -92.4 // Exothermic (kJ/mol)
    },
    combustion: {
      name: 'Methane Combustion',
      equation: 'CH₄ + 2O₂ → CO₂ + 2H₂O',
      reactantA: 'CH₄',
      reactantB: 'O₂',
      product: 'CO₂',
      ratioA: 1,
      ratioB: 2,
      ratioP: 1,
      molarMassA: 16.04,
      molarMassB: 32.0,
      molarMassP: 44.01,
      baseEa: 125,
      catEa: 60,
      deltaH: -890
    },
    peroxide: {
      name: 'Hydrogen Peroxide Decomposition',
      equation: '2H₂O₂ → 2H₂O + O₂',
      reactantA: 'H₂O₂',
      reactantB: 'None',
      product: 'O₂',
      ratioA: 2,
      ratioB: 0,
      ratioP: 1,
      molarMassA: 34.01,
      molarMassB: 0,
      molarMassP: 32.0,
      baseEa: 75,
      catEa: 25,
      deltaH: -196
    }
  }[reaction];

  // Limiting Reactant Calculation
  let limitingReactant = '';
  let productMoles = 0;
  let excessReactant = '';
  let excessMolesLeft = 0;

  if (reactionConfig.ratioB === 0) {
    // Single reactant decomposition
    limitingReactant = reactionConfig.reactantA;
    productMoles = (molesA / reactionConfig.ratioA) * reactionConfig.ratioP;
  } else {
    const yieldFromA = (molesA / reactionConfig.ratioA) * reactionConfig.ratioP;
    const yieldFromB = (molesB / reactionConfig.ratioB) * reactionConfig.ratioP;

    if (yieldFromA <= yieldFromB) {
      limitingReactant = reactionConfig.reactantA;
      productMoles = yieldFromA;
      excessReactant = reactionConfig.reactantB;
      const consumedB = (molesA / reactionConfig.ratioA) * reactionConfig.ratioB;
      excessMolesLeft = Math.max(0, molesB - consumedB);
    } else {
      limitingReactant = reactionConfig.reactantB;
      productMoles = yieldFromB;
      excessReactant = reactionConfig.reactantA;
      const consumedA = (molesB / reactionConfig.ratioB) * reactionConfig.ratioA;
      excessMolesLeft = Math.max(0, molesA - consumedA);
    }
  }

  const theoreticalYieldGrams = productMoles * reactionConfig.molarMassP;

  // Arrhenius Equation: k = A * exp(-Ea / (R * T))
  const R_GAS = 8.314; // J/(mol*K)
  const currentEa = hasCatalyst ? reactionConfig.catEa : reactionConfig.baseEa; // kJ/mol
  const Ea_Joules = currentEa * 1000;
  const arrheniusExponent = -Ea_Joules / (R_GAS * tempK);
  // Normalized rate scale for display
  const relativeRate = Math.min(100, Math.exp(arrheniusExponent + 25) * 50);

  // Canvas Drawing of Reaction Potential Energy Profile
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Energy Profile coordinates
    const rY = height * 0.55; // Reactants baseline
    const pY = height * 0.75; // Products baseline (exothermic)
    const peakUncatY = height * 0.15; // Uncatalyzed activation energy barrier
    const peakCatY = height * 0.32; // Catalyzed lower barrier

    // Draw Axes
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(40, 20);
    ctx.lineTo(40, height - 25);
    ctx.lineTo(width - 20, height - 25);
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '11px sans-serif';
    ctx.fillText('Potential Energy (kJ/mol)', 45, 30);
    ctx.fillText('Reaction Coordinate →', width - 150, height - 10);

    // Draw Uncatalyzed Pathway (Red dashed)
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, rY);
    ctx.lineTo(100, rY);
    ctx.bezierCurveTo(140, rY, 160, peakUncatY, 220, peakUncatY);
    ctx.bezierCurveTo(280, peakUncatY, 300, pY, 350, pY);
    ctx.lineTo(400, pY);
    ctx.stroke();

    // Draw Catalyzed Pathway (Emerald Green solid)
    if (hasCatalyst) {
      ctx.strokeStyle = '#059669';
      ctx.setLineDash([]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(50, rY);
      ctx.lineTo(100, rY);
      ctx.bezierCurveTo(140, rY, 160, peakCatY, 220, peakCatY);
      ctx.bezierCurveTo(280, peakCatY, 300, pY, 350, pY);
      ctx.lineTo(400, pY);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Labels for Reactants and Products
    ctx.fillStyle = '#1E1B4B';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('Reactants', 60, rY - 10);
    ctx.fillText('Products', 355, pY - 10);

    // Delta H label
    ctx.fillStyle = '#0284C7';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`ΔH = ${reactionConfig.deltaH} kJ`, 320, (rY + pY) / 2);
  }, [reaction, hasCatalyst, reactionConfig]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>STEM Lab 04 · Chemical Stoichiometry & Reaction Kinetics
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            Chemical Stoichiometry, Equilibrium & Arrhenius Kinetics Lab
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Visualizing Class 9 & Class 11 Chemistry principles: calculate limiting reagents, theoretical yields, and simulate activation energy barriers (Ea) via the Arrhenius equation [k = A * exp(-Ea / RT)]. This fundamental physical chemistry powers AI-guided molecular discovery and catalyst design.
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g11-chem-ch1')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Stoichiometry Chapter →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Sliders and Reactants (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Select Chemical Reaction
            </h4>

            <div className="space-y-1.5">
              {[
                { id: 'haber', name: 'Haber-Bosch Synthesis', eq: 'N₂ + 3H₂ ⇌ 2NH₃' },
                { id: 'combustion', name: 'Methane Combustion', eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O' },
                { id: 'peroxide', name: 'Peroxide Decomposition', eq: '2H₂O₂ → 2H₂O + O₂' }
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => setReaction(r.id as ReactionType)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all ${
                    reaction === r.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-950 font-bold shadow-sm'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <div>{r.name}</div>
                  <div className="font-mono text-[11px] text-stone-500 font-normal">{r.eq}</div>
                </button>
              ))}
            </div>

            {/* Reactant Sliders */}
            <div className="pt-2 border-t border-stone-100 space-y-3">
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-semibold text-stone-700">Moles of {reactionConfig.reactantA}:</span>
                  <span className="font-mono font-bold text-indigo-700">{molesA} mol</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="10"
                  step="0.5"
                  value={molesA}
                  onChange={(e) => setMolesA(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              {reactionConfig.ratioB > 0 && (
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="font-semibold text-stone-700">Moles of {reactionConfig.reactantB}:</span>
                    <span className="font-mono font-bold text-indigo-700">{molesB} mol</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="15"
                    step="0.5"
                    value={molesB}
                    onChange={(e) => setMolesB(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              )}
            </div>

            {/* Temperature Slider */}
            <div className="pt-2 border-t border-stone-100">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-stone-700">Temperature (T):</span>
                <span className="font-mono font-bold text-amber-700">{tempK} K ({tempK - 273}°C)</span>
              </div>
              <input
                type="range"
                min="300"
                max="800"
                step="25"
                value={tempK}
                onChange={(e) => setTempK(parseInt(e.target.value))}
                className="w-full accent-amber-600"
              />
            </div>

            {/* Catalyst Toggle */}
            <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-stone-800 block">Chemical Catalyst:</span>
                <span className="text-[10px] text-stone-500">Lowers Ea activation barrier</span>
              </div>
              <button
                onClick={() => setHasCatalyst(!hasCatalyst)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                  hasCatalyst
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-stone-100 text-stone-600 border-stone-200'
                }`}
              >
                {hasCatalyst ? 'Catalyzed (Lower Ea)' : 'Uncatalyzed'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Energy Barrier Canvas & Stoichiometry (7 cols) */}
        <div className="lg:col-span-7 card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-stone-900">
              Arrhenius Activation Energy Profile
            </h4>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-bold text-emerald-700">
                Ea: {currentEa} kJ/mol
              </span>
            </div>
          </div>

          <div className="bg-stone-50 rounded-2xl border border-stone-200 p-2 flex justify-center overflow-hidden">
            <canvas
              ref={canvasRef}
              width={450}
              height={260}
              className="max-w-full h-auto"
            />
          </div>

          {/* Stoichiometric Quantitative Results */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-amber-800 block">Limiting Reactant:</span>
              <span className="font-mono font-bold text-amber-950 text-base">
                {limitingReactant}
              </span>
              <span className="text-[10px] text-amber-700 block">Completely consumed</span>
            </div>

            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
              <span className="text-indigo-800 block">Product Yield ({reactionConfig.product}):</span>
              <span className="font-mono font-bold text-indigo-950 text-base">
                {productMoles.toFixed(2)} mol
              </span>
              <span className="text-[10px] text-indigo-700 block">
                ≈ {theoreticalYieldGrams.toFixed(1)} grams
              </span>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-emerald-800 block">Relative Reaction Rate:</span>
              <span className="font-mono font-bold text-emerald-950 text-base">
                {relativeRate.toFixed(1)}×
              </span>
              <span className="text-[10px] text-emerald-700 block">via Arrhenius formula</span>
            </div>
          </div>

          {/* AI Connection */}
          <div className="p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-200 text-xs space-y-1">
            <span className="font-bold text-indigo-950 block">How AI Discovers Novel Catalysts & Drugs:</span>
            <p className="text-indigo-900 leading-relaxed text-[11.5px]">
              Deep learning systems like AlphaFold and Google DeepMind's GNoME predict transition state energies ($E_a$) of crystalline chemical compounds directly from graph representations of atomic bonds. Instead of months of wet-lab trial and error, neural networks screen millions of candidate catalysts in seconds.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
