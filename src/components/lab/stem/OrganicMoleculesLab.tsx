"use client";
import React, { useState } from 'react';
import { 
  Sparkles, 
  BookOpen, 
  Layers, 
  Beaker, 
  Sliders, 
  CheckCircle2 
} from 'lucide-react';

interface OrganicMoleculesLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

interface OrganicCompound {
  name: string;
  formula: string;
  functionalGroup: string;
  smiles: string;
  iupacName: string;
  uses: string;
  structureAscii: string;
}

const COMPOUNDS: OrganicCompound[] = [
  {
    name: 'Ethanol',
    formula: 'C₂H₅OH',
    functionalGroup: 'Hydroxyl (-OH)',
    smiles: 'CCO',
    iupacName: 'Ethan-1-ol',
    uses: 'Antiseptic, Biofuel, Industrial Solvent',
    structureAscii: '   H   H\n   |   |\nH--C---C--O--H\n   |   |\n   H   H'
  },
  {
    name: 'Acetic Acid',
    formula: 'CH₃COOH',
    functionalGroup: 'Carboxyl (-COOH)',
    smiles: 'CC(=O)O',
    iupacName: 'Ethanoic acid',
    uses: 'Vinegar, Polymer synthesis (PVA)',
    structureAscii: '   H   O\n   |  //\nH--C--C\n   |   \\\n   H    O--H'
  },
  {
    name: 'Acetone',
    formula: 'CH₃COCH₃',
    functionalGroup: 'Ketone (C=O)',
    smiles: 'CC(=O)C',
    iupacName: 'Propan-2-one',
    uses: 'Solvent, Acrylic plastic manufacturing',
    structureAscii: '   H   O   H\n   |  //   |\nH--C--C---C--H\n   |       |\n   H       H'
  },
  {
    name: 'Methylamine',
    formula: 'CH₃NH₂',
    functionalGroup: 'Amine (-NH₂)',
    smiles: 'CN',
    iupacName: 'Methanamine',
    uses: 'Pharmaceuticals, Agricultural chemistry',
    structureAscii: '   H   H\n   |  /\nH--C--N\n   |  \\\n   H   H'
  },
  {
    name: 'Ethyl Acetate',
    formula: 'CH₃COOCH₂CH₃',
    functionalGroup: 'Ester (-COO-)',
    smiles: 'CCOC(=O)C',
    iupacName: 'Ethyl ethanoate',
    uses: 'Fruit flavoring, Decaffeinating coffee',
    structureAscii: '   H   O       H   H\n   |  //       |   |\nH--C--C--O----C---C--H\n   |           |   |\n   H           H   H'
  }
];

export const OrganicMoleculesLab: React.FC<OrganicMoleculesLabProps> = ({ onOpenChapter }) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const cur = COMPOUNDS[selectedIdx];

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-xs">
            <Beaker className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Organic Chemistry: Functional Groups & Molecular SMILES
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                Chemistry • Class 10 & 12 Organic Chemistry
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore functional group reactivity, homologous series, and Simplified Molecular-Input Line-Entry System (SMILES). 
              Understand how chemical string notation allows <strong>Large Language Models (ChemBERTa, Llama-Chem) and Diffusion Models to design novel therapeutic medicines</strong>!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('chem-10-c11')}
              className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-emerald-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 11 Organic Textbook</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Chemical Structure & SMILES Tokenizer */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#090e1a] text-white border border-stone-800 space-y-5 shadow-inner">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono font-bold text-emerald-400">
                  {cur.functionalGroup} Family
                </span>
                <h4 className="text-xl font-black font-['Sora',sans-serif] text-white">
                  {cur.name} ({cur.formula})
                </h4>
              </div>
              <span className="px-3 py-1 rounded-full bg-stone-800 text-stone-300 font-mono text-xs border border-stone-700">
                IUPAC: {cur.iupacName}
              </span>
            </div>

            {/* 2D Molecular Structural Formula */}
            <div className="p-5 rounded-xl bg-black/40 border border-stone-800 flex items-center justify-center font-mono text-emerald-300 text-xs sm:text-sm whitespace-pre leading-relaxed select-all">
              {cur.structureAscii}
            </div>

            {/* AI SMILES String Representation */}
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Machine Learning SMILES String:</span>
                </span>
                <span className="font-mono text-stone-400 text-[11px]">Token sequence for AI</span>
              </div>
              <div className="p-2.5 rounded-lg bg-black/50 font-mono text-sm text-cyan-300 font-bold border border-emerald-900 tracking-wider">
                {cur.smiles}
              </div>
              <p className="text-[11px] text-stone-300">
                In computational drug design, <code>=</code> denotes double bonds, <code>( )</code> denotes branches, and uppercase letters denote heteroatoms.
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Functional Group</span>
              <span className="text-base font-extrabold font-mono">{cur.functionalGroup.split(' ')[0]}</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">SMILES Tokens</span>
              <span className="text-base font-extrabold font-mono">{cur.smiles.length} chars</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Carbon Count</span>
              <span className="text-base font-extrabold font-mono">
                {cur.formula.match(/C(\d*)/)?.[1] ? `${cur.formula.match(/C(\d*)/)?.[1]} Carbons` : '1 Carbon'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Application</span>
              <span className="text-base font-extrabold font-mono truncate">{cur.uses.split(',')[0]}</span>
            </div>
          </div>
        </div>

        {/* Right: Compound Selector & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-emerald-600" />
              <span>Select Organic Molecule</span>
            </h4>

            <div className="space-y-1.5">
              {COMPOUNDS.map((cmp, idx) => {
                const isSelected = selectedIdx === idx;
                return (
                  <button
                    key={cmp.name}
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-full p-2.5 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-600 text-white font-bold shadow-xs'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-emerald-300'
                    }`}
                  >
                    <div>
                      <span className="text-xs block">{cmp.name}</span>
                      <span className={`text-[10px] font-mono ${isSelected ? 'text-emerald-100' : 'text-stone-400'}`}>
                        {cmp.functionalGroup}
                      </span>
                    </div>
                    <span className="font-mono text-xs opacity-90">{cmp.formula}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>De Novo Generative Drug Design</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              How LLMs Generate Novel Cancer Medicines
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Pharmaceutical biotech companies train Transformer models on billions of SMILES strings (like <code>CC(=O)O</code>). 
              Trained models can invent completely novel synthetic molecules with desired binding properties, reducing preclinical drug discovery timelines 
              from <strong>5 years down to 45 days</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
