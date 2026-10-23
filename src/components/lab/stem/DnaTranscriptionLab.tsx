"use client";
import React, { useState } from 'react';
import { Dna, RotateCcw, BookOpen, Sparkles, ArrowRight, Check } from 'lucide-react';

interface DnaTranscriptionLabProps {
  onOpenChapter?: (key: string) => void;
}

const GENETIC_CODE: Record<string, { aa: string; name: string }> = {
  AUG: { aa: 'Met', name: 'Methionine (Start)' },
  UUU: { aa: 'Phe', name: 'Phenylalanine' },
  UUC: { aa: 'Phe', name: 'Phenylalanine' },
  UUA: { aa: 'Leu', name: 'Leucine' },
  UUG: { aa: 'Leu', name: 'Leucine' },
  UCU: { aa: 'Ser', name: 'Serine' },
  UCC: { aa: 'Ser', name: 'Serine' },
  UCA: { aa: 'Ser', name: 'Serine' },
  UCG: { aa: 'Ser', name: 'Serine' },
  UAU: { aa: 'Tyr', name: 'Tyrosine' },
  UAC: { aa: 'Tyr', name: 'Tyrosine' },
  UAA: { aa: 'STOP', name: 'Ochre Stop' },
  UAG: { aa: 'STOP', name: 'Amber Stop' },
  UGU: { aa: 'Cys', name: 'Cysteine' },
  UGC: { aa: 'Cys', name: 'Cysteine' },
  UGA: { aa: 'STOP', name: 'Opal Stop' },
  UGG: { aa: 'Trp', name: 'Tryptophan' },
  GCU: { aa: 'Ala', name: 'Alanine' },
  GCC: { aa: 'Ala', name: 'Alanine' },
  GCA: { aa: 'Ala', name: 'Alanine' },
  GCG: { aa: 'Ala', name: 'Alanine' },
  GAU: { aa: 'Asp', name: 'Aspartic Acid' },
  GAC: { aa: 'Asp', name: 'Aspartic Acid' },
  GAA: { aa: 'Glu', name: 'Glutamic Acid' },
  GAG: { aa: 'Glu', name: 'Glutamic Acid' },
  GGU: { aa: 'Gly', name: 'Glycine' },
  GGC: { aa: 'Gly', name: 'Glycine' },
  GGA: { aa: 'Gly', name: 'Glycine' },
  GGG: { aa: 'Gly', name: 'Glycine' }
};

export const DnaTranscriptionLab: React.FC<DnaTranscriptionLabProps> = ({ onOpenChapter }) => {
  // DNA Template strand (3' to 5')
  const [dnaStrand, setDnaStrand] = useState<string>('TACAAACGCTTTATT');

  // DNA Complement: A <-> T, C <-> G
  // mRNA Transcription: Complement with U instead of T:
  // Template: T -> A, A -> U, C -> G, G -> C
  const transcribe = (dna: string) => {
    return dna.toUpperCase().split('').map(b => {
      if (b === 'T') return 'A';
      if (b === 'A') return 'U';
      if (b === 'C') return 'G';
      if (b === 'G') return 'C';
      return 'N';
    }).join('');
  };

  const mrnaStrand = transcribe(dnaStrand);

  // Codons: Chunk into groups of 3
  const codons: string[] = [];
  for (let i = 0; i < mrnaStrand.length; i += 3) {
    if (i + 3 <= mrnaStrand.length) {
      codons.push(mrnaStrand.slice(i, i + 3));
    }
  }

  // Translation into amino acids
  const aminoAcids = codons.map(codon => {
    const entry = GENETIC_CODE[codon];
    return entry || { aa: '???', name: 'Unknown' };
  });

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <Dna className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                DNA Transcription, Codon Translation & Polypeptides
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                Biology • Class 10 Ch 15 & Class 12 Ch 20
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Step through the Central Dogma of Molecular Biology: DNA → mRNA → Protein. 
              Understand how 3-letter codons function as discrete biological tokens in <strong>Biological LLMs like ESM-2 & DeepMind's AlphaFold 3</strong>!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('bio-12-c20')}
              className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-rose-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 20 Chromosomes & DNA</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Sequence Assembly Visualizer */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#0b0f1a] text-white border border-stone-800 space-y-6 shadow-inner">
            {/* 1. DNA Template Strand */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-400 font-mono">3' DNA Template Strand:</span>
                <span className="text-rose-400 font-mono text-[11px]">{dnaStrand.length} Bases</span>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto p-2.5 bg-stone-900/80 rounded-xl border border-stone-800 font-mono text-sm">
                <span className="text-stone-500 text-xs mr-1">3'</span>
                {dnaStrand.split('').map((base, idx) => (
                  <span
                    key={idx}
                    className={`w-7 h-7 rounded flex items-center justify-center font-bold text-xs ${
                      base === 'A' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                      base === 'T' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                      base === 'C' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {base}
                  </span>
                ))}
                <span className="text-stone-500 text-xs ml-1">5'</span>
              </div>
            </div>

            {/* Direction Arrow */}
            <div className="flex items-center justify-center text-stone-500 text-xs gap-2">
              <span className="h-px bg-stone-800 flex-1"></span>
              <span className="px-2 py-0.5 rounded bg-stone-800 text-[10px] uppercase font-bold text-stone-400">RNA Polymerase Transcription (T → U)</span>
              <span className="h-px bg-stone-800 flex-1"></span>
            </div>

            {/* 2. mRNA Transcript */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-400 font-mono">5' mRNA Transcript:</span>
                <span className="text-cyan-400 font-mono text-[11px]">{codons.length} Codons</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto p-2.5 bg-stone-900/80 rounded-xl border border-stone-800 font-mono text-sm">
                <span className="text-stone-500 text-xs mr-1">5'</span>
                {codons.map((codon, cIdx) => (
                  <div key={cIdx} className="flex items-center gap-0.5 p-1 rounded-lg bg-cyan-950/40 border border-cyan-800/60">
                    {codon.split('').map((char, bIdx) => (
                      <span
                        key={bIdx}
                        className="w-5 h-6 rounded flex items-center justify-center font-bold text-xs text-cyan-300"
                      >
                        {char}
                      </span>
                    ))}
                  </div>
                ))}
                <span className="text-stone-500 text-xs ml-1">3'</span>
              </div>
            </div>

            {/* Direction Arrow */}
            <div className="flex items-center justify-center text-stone-500 text-xs gap-2">
              <span className="h-px bg-stone-800 flex-1"></span>
              <span className="px-2 py-0.5 rounded bg-stone-800 text-[10px] uppercase font-bold text-stone-400">Ribosomal Codon Translation</span>
              <span className="h-px bg-stone-800 flex-1"></span>
            </div>

            {/* 3. Translated Polypeptide Protein Chain */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-400 font-mono">Synthesized Peptide Chain:</span>
                <span className="text-emerald-400 font-mono text-[11px]">{aminoAcids.length} Residues</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto p-3 bg-stone-900/80 rounded-xl border border-stone-800 flex-wrap">
                {aminoAcids.map((aa, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <div className={`px-2.5 py-1.5 rounded-lg border flex flex-col items-center ${
                      aa.aa === 'Met' ? 'bg-amber-500/20 border-amber-500 text-amber-300' :
                      aa.aa === 'STOP' ? 'bg-rose-500/20 border-rose-500 text-rose-300' :
                      'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    }`}>
                      <span className="font-mono font-black text-xs">{aa.aa}</span>
                      <span className="text-[9px] opacity-75">{aa.name.split(' ')[0]}</span>
                    </div>
                    {idx < aminoAcids.length - 1 && (
                      <span className="text-stone-600 font-bold">─</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-950">
              <span className="text-[10px] uppercase font-bold text-rose-700 block">DNA Base Pairs</span>
              <span className="text-base font-extrabold font-mono">{dnaStrand.length} bp</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Triplet Codons</span>
              <span className="text-base font-extrabold font-mono">{codons.length}</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Amino Acid Residues</span>
              <span className="text-base font-extrabold font-mono">{aminoAcids.length}</span>
            </div>
          </div>
        </div>

        {/* Right: Presets & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700">
              Preset DNA Sequences
            </h4>

            <div className="space-y-2">
              <button
                onClick={() => setDnaStrand('TACAAACGCTTTATT')}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-left text-xs font-bold transition-all cursor-pointer space-y-0.5"
              >
                <span className="text-rose-700 font-mono text-[11px] block">Standard Chain (Met-Phe-Ala-Lys-Stop)</span>
                <span className="text-stone-500 font-mono text-[10px]">TAC AAA CGC TTT ATT</span>
              </button>

              <button
                onClick={() => setDnaStrand('TACCCCTTTGGGACT')}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-left text-xs font-bold transition-all cursor-pointer space-y-0.5"
              >
                <span className="text-rose-700 font-mono text-[11px] block">Glycine-Proline Rich Peptide</span>
                <span className="text-stone-500 font-mono text-[10px]">TAC CCC TTT GGG ACT</span>
              </button>

              <button
                onClick={() => setDnaStrand('TACGTCGTTCTTACT')}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-left text-xs font-bold transition-all cursor-pointer space-y-0.5"
              >
                <span className="text-rose-700 font-mono text-[11px] block">Hydrophobic Core Sequence</span>
                <span className="text-stone-500 font-mono text-[10px]">TAC GTC GTT CTT ACT</span>
              </button>
            </div>
          </div>

          {/* AI Bridge Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-pink-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>Bio-Informatics & AlphaFold Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Protein Language Models (ESM-2 & AlphaFold 3)
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Just as GPT models process English words as sequence tokens, Meta's ESM-2 and DeepMind's AlphaFold treat amino acid residues as biological vocabulary tokens!
              <code className="block p-1.5 bg-black/40 rounded mt-1.5 font-mono text-[10px] text-pink-300">
                P(Residue_t | Context) = Transformer(Residue_1 ... Residue_N)
              </code>
              By learning the spatial co-evolution between residues across millions of species, AI predicts 3D protein structures with atomic precision, revolutionizing cancer drug discovery and enzyme engineering!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
