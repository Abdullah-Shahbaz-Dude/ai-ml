"use client";
import React, { useState, useMemo } from 'react';
import { 
  Dna, 
  RotateCcw, 
  BookOpen, 
  Cpu, 
  Sparkles, 
  Split, 
  Layers
} from 'lucide-react';

interface MendelianGeneticsLabProps {
  onOpenChapter?: (key: string) => void;
}

export const MendelianGeneticsLab: React.FC<MendelianGeneticsLabProps> = ({ onOpenChapter }) => {
  // Parent 1 and Parent 2 Alleles for Pea Plant Seed Shape (R = Round/Dominant, r = Wrinkled/Recessive)
  // And Seed Color (Y = Yellow/Dominant, y = Green/Recessive)
  const [crossType, setCrossType] = useState<'monohybrid' | 'dihybrid'>('monohybrid');
  
  // Monohybrid parent genotypes: 'RR', 'Rr', 'rr'
  const [p1Mono, setP1Mono] = useState<'RR' | 'Rr' | 'rr'>('Rr');
  const [p2Mono, setP2Mono] = useState<'RR' | 'Rr' | 'rr'>('Rr');

  // Dihybrid alleles (e.g. RrYy x RrYy)
  const [p1Di, setP1Di] = useState<string>('RrYy');
  const [p2Di, setP2Di] = useState<string>('RrYy');

  // Monohybrid 2x2 Punnett Grid calculation
  const monoPunnett = useMemo(() => {
    const a1 = p1Mono[0];
    const a2 = p1Mono[1];
    const b1 = p2Mono[0];
    const b2 = p2Mono[1];

    const sortAlleles = (x: string, y: string) => {
      if (x.toUpperCase() === y.toUpperCase()) {
        return x === x.toUpperCase() ? x + y : y + x;
      }
      return x + y;
    };

    const cell1 = sortAlleles(a1, b1);
    const cell2 = sortAlleles(a1, b2);
    const cell3 = sortAlleles(a2, b1);
    const cell4 = sortAlleles(a2, b2);

    const offspring = [cell1, cell2, cell3, cell4];
    const roundCount = offspring.filter(g => g.includes('R')).length;
    const wrinkledCount = offspring.filter(g => !g.includes('R')).length;

    const rrCount = offspring.filter(g => g === 'RR').length;
    const rHeteroCount = offspring.filter(g => g === 'Rr' || g === 'rR').length;
    const rrRecessiveCount = offspring.filter(g => g === 'rr').length;

    return {
      a1, a2, b1, b2,
      cell1, cell2, cell3, cell4,
      roundCount,
      wrinkledCount,
      rrCount,
      rHeteroCount,
      rrRecessiveCount
    };
  }, [p1Mono, p2Mono]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-lime-500/10 text-lime-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Dna className="w-4 h-4" />
                Biology: Classical Genetics
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                Class 12 Ch 22
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Mendelian Inheritance, Punnett Grids & Genetic Probability
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Step through Gregor Mendel's Law of Segregation and Law of Independent Assortment. 
              Compute genotype and phenotype probability ratios for monohybrid and dihybrid genetic crosses.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setP1Mono('Rr');
                setP2Mono('Rr');
                setCrossType('monohybrid');
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onOpenChapter && (
              <button
                onClick={() => onOpenChapter('bio-12-c22')}
                className="px-3.5 py-2 rounded-xl bg-lime-600 hover:bg-lime-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter 22</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-lime-50 border border-lime-100 text-lime-950">
            <span className="text-[10px] uppercase font-bold text-lime-700 block">Phenotypic Ratio</span>
            <span className="text-lg font-black font-mono">{monoPunnett.roundCount} Round : {monoPunnett.wrinkledCount} Wrinkled</span>
            <span className="text-[10px] text-lime-600 block mt-0.5">Classic 3:1 Mendelian ratio</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Dominant Phenotype (R_)</span>
            <span className="text-lg font-black font-mono">{((monoPunnett.roundCount / 4) * 100).toFixed(0)}%</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Round Pea Seeds</span>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 text-amber-950">
            <span className="text-[10px] uppercase font-bold text-amber-700 block">Recessive Phenotype (rr)</span>
            <span className="text-lg font-black font-mono">{((monoPunnett.wrinkledCount / 4) * 100).toFixed(0)}%</span>
            <span className="text-[10px] text-amber-600 block mt-0.5">Wrinkled Pea Seeds</span>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-950">
            <span className="text-[10px] uppercase font-bold text-indigo-700 block">Genotypic Ratio (RR:Rr:rr)</span>
            <span className="text-lg font-black font-mono">{monoPunnett.rrCount} : {monoPunnett.rHeteroCount} : {monoPunnett.rrRecessiveCount}</span>
            <span className="text-[10px] text-indigo-600 block mt-0.5">1 : 2 : 1 baseline</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Split className="w-4 h-4 text-lime-600" />
            <span>Select Parental Genotypes</span>
          </h4>

          {/* Parent 1 Genotype Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 block">Parent 1 Genotype (P₁):</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'RR', label: 'Homozygous Dominant (RR)', sub: 'Round' },
                { val: 'Rr', label: 'Heterozygous (Rr)', sub: 'Round (Carrier)' },
                { val: 'rr', label: 'Homozygous Recessive (rr)', sub: 'Wrinkled' }
              ].map((g) => (
                <button
                  key={g.val}
                  onClick={() => setP1Mono(g.val as any)}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                    p1Mono === g.val
                      ? 'border-lime-500 bg-lime-50 text-lime-950 ring-2 ring-lime-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="text-sm font-black font-mono block">{g.val}</span>
                  <span className="text-[9px] text-stone-500 block leading-tight mt-0.5">{g.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Parent 2 Genotype Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 block">Parent 2 Genotype (P₂):</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'RR', label: 'Homozygous Dominant (RR)', sub: 'Round' },
                { val: 'Rr', label: 'Heterozygous (Rr)', sub: 'Round (Carrier)' },
                { val: 'rr', label: 'Homozygous Recessive (rr)', sub: 'Wrinkled' }
              ].map((g) => (
                <button
                  key={g.val}
                  onClick={() => setP2Mono(g.val as any)}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                    p2Mono === g.val
                      ? 'border-lime-500 bg-lime-50 text-lime-950 ring-2 ring-lime-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="text-sm font-black font-mono block">{g.val}</span>
                  <span className="text-[9px] text-stone-500 block leading-tight mt-0.5">{g.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Allele Legend */}
          <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-700 space-y-1.5">
            <div className="font-bold text-stone-900">Allele Definitions:</div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-white font-mono font-bold flex items-center justify-center text-[11px]">R</span>
              <span>Dominant allele: Produces functional SBEI starch-branching enzyme (Smooth, round pea).</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-white font-mono font-bold flex items-center justify-center text-[11px]">r</span>
              <span>Recessive allele: Mutation causing sugar accumulation and water loss upon drying (Wrinkled pea).</span>
            </div>
          </div>
        </div>

        {/* Punnett Square Visualization */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-stone-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-lime-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-stone-200 uppercase">
                Punnett Square Offspring Matrix (F₁ Generation)
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-lime-500/20 text-lime-300 font-mono">
              P₁({p1Mono}) × P₂({p2Mono})
            </span>
          </div>

          {/* Interactive Punnett Square 2x2 Grid */}
          <div className="flex items-center justify-center p-4">
            <div className="inline-grid grid-cols-3 gap-2 text-center font-mono">
              {/* Top-left empty header */}
              <div className="p-3 flex items-center justify-center text-xs text-stone-500 font-bold">
                ♀ \ ♂
              </div>
              {/* Column Gametes from P2 */}
              <div className="p-3 rounded-xl bg-lime-950/60 border border-lime-800 text-lime-300 font-black text-lg">
                {monoPunnett.b1}
              </div>
              <div className="p-3 rounded-xl bg-lime-950/60 border border-lime-800 text-lime-300 font-black text-lg">
                {monoPunnett.b2}
              </div>

              {/* Row 1 Gamete from P1 */}
              <div className="p-3 rounded-xl bg-lime-950/60 border border-lime-800 text-lime-300 font-black text-lg flex items-center justify-center">
                {monoPunnett.a1}
              </div>
              {/* Cell 1 */}
              <div className={`p-4 rounded-2xl border text-center transition-all ${
                monoPunnett.cell1.includes('R')
                  ? 'bg-emerald-950/70 border-emerald-600 text-emerald-200'
                  : 'bg-amber-950/70 border-amber-600 text-amber-200'
              }`}>
                <span className="text-2xl font-black block">{monoPunnett.cell1}</span>
                <span className="text-[10px] uppercase font-sans font-bold tracking-wider mt-1 block">
                  {monoPunnett.cell1.includes('R') ? '🟢 Round' : '🟡 Wrinkled'} (25%)
                </span>
              </div>
              {/* Cell 2 */}
              <div className={`p-4 rounded-2xl border text-center transition-all ${
                monoPunnett.cell2.includes('R')
                  ? 'bg-emerald-950/70 border-emerald-600 text-emerald-200'
                  : 'bg-amber-950/70 border-amber-600 text-amber-200'
              }`}>
                <span className="text-2xl font-black block">{monoPunnett.cell2}</span>
                <span className="text-[10px] uppercase font-sans font-bold tracking-wider mt-1 block">
                  {monoPunnett.cell2.includes('R') ? '🟢 Round' : '🟡 Wrinkled'} (25%)
                </span>
              </div>

              {/* Row 2 Gamete from P1 */}
              <div className="p-3 rounded-xl bg-lime-950/60 border border-lime-800 text-lime-300 font-black text-lg flex items-center justify-center">
                {monoPunnett.a2}
              </div>
              {/* Cell 3 */}
              <div className={`p-4 rounded-2xl border text-center transition-all ${
                monoPunnett.cell3.includes('R')
                  ? 'bg-emerald-950/70 border-emerald-600 text-emerald-200'
                  : 'bg-amber-950/70 border-amber-600 text-amber-200'
              }`}>
                <span className="text-2xl font-black block">{monoPunnett.cell3}</span>
                <span className="text-[10px] uppercase font-sans font-bold tracking-wider mt-1 block">
                  {monoPunnett.cell3.includes('R') ? '🟢 Round' : '🟡 Wrinkled'} (25%)
                </span>
              </div>
              {/* Cell 4 */}
              <div className={`p-4 rounded-2xl border text-center transition-all ${
                monoPunnett.cell4.includes('R')
                  ? 'bg-emerald-950/70 border-emerald-600 text-emerald-200'
                  : 'bg-amber-950/70 border-amber-600 text-amber-200'
              }`}>
                <span className="text-2xl font-black block">{monoPunnett.cell4}</span>
                <span className="text-[10px] uppercase font-sans font-bold tracking-wider mt-1 block">
                  {monoPunnett.cell4.includes('R') ? '🟢 Round' : '🟡 Wrinkled'} (25%)
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 text-[11px] text-stone-300 leading-relaxed">
            <strong>Law of Segregation:</strong> During meiosis gamete formation, the two alleles for each gene segregate 
            so that each gamete carries only one allele. Fertilization randomly restores the diploid pair with 50/50 probability.
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-stone-900 via-lime-950/40 to-stone-900 border border-lime-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-lime-500/20 border border-lime-500/30 text-lime-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-lime-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Genetic Algorithms (GA), Chromosome Crossover & Neural Architecture Search (NAS)
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-stone-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-lime-300 block text-sm">Genetic Algorithms (GA)</span>
            <p>
              In optimization problems where gradients cannot be computed (discrete combinatorial search, 
              game playing, robotics hardware topology), Genetic Algorithms maintain a population of candidate 
              solutions encoded as binary chromosome strings.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-lime-300 block text-sm">Crossover & Mutation</span>
            <p>
              High-fitness models are selected as parents. Their hyperparameter alleles undergo 
              <strong> single-point crossover</strong> (swapping layers) and random <strong>point mutations</strong> 
              (flipping learning rates) to discover novel superior architectures.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-lime-300 block text-sm">Neural Architecture Search</span>
            <p>
              Google AutoML and modern foundation models use evolutionary search to automatically design optimal 
              transformer layer dimensions and attention head counts that outperform hand-engineered networks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
