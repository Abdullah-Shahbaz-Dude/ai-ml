"use client";
import React, { useState } from 'react';
import { BookOpen, Sparkles, Sliders, Cpu, ToggleLeft, ToggleRight, Check } from 'lucide-react';

interface LogicCircuitLabProps {
  onOpenChapter?: (key: string) => void;
}

type GateType = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR';

export const LogicCircuitLab: React.FC<LogicCircuitLabProps> = ({ onOpenChapter }) => {
  const [activeTab, setActiveTab] = useState<'adder' | 'gates'>('adder');

  // Single Gate State
  const [gateType, setGateType] = useState<GateType>('XOR');
  const [gateInputA, setGateInputA] = useState<boolean>(true);
  const [gateInputB, setGateInputB] = useState<boolean>(false);

  // Full Adder Inputs
  const [bitA, setBitA] = useState<boolean>(true);
  const [bitB, setBitB] = useState<boolean>(true);
  const [cin, setCin] = useState<boolean>(false);

  // Single Gate Logic
  const computeGate = (type: GateType, a: boolean, b: boolean): boolean => {
    switch (type) {
      case 'AND': return a && b;
      case 'OR': return a || b;
      case 'XOR': return (a || b) && !(a && b);
      case 'NAND': return !(a && b);
      case 'NOR': return !(a || b);
    }
  };
  const gateOutput = computeGate(gateType, gateInputA, gateInputB);

  // 1-Bit Full Adder Calculations
  // Intermediate nodes:
  const xor1 = (bitA || bitB) && !(bitA && bitB); // A ⊕ B
  const sum = (xor1 || cin) && !(xor1 && cin); // (A ⊕ B) ⊕ Cin
  const and1 = bitA && bitB; // A · B
  const and2 = cin && xor1; // Cin · (A ⊕ B)
  const cout = and1 || and2; // Carry Out

  // Arithmetic representation: 0 or 1
  const numA = bitA ? 1 : 0;
  const numB = bitB ? 1 : 0;
  const numCin = cin ? 1 : 0;
  const totalDecimal = numA + numB + numCin;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>STEM Lab 05 · Computer Science & Digital Hardware
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            Boolean Logic Gates & 1-Bit ALU Full Adder Simulator
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Visualizing Class 9 & Class 11 Computer Science binary logic: test Boolean truth tables and construct a hardware 1-Bit Full Adder ALU. These binary circuits form the systolic arrays and Tensor Cores running deep neural network training.
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g9-cs-ch3')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Boolean Logic Chapter →</span>
        </button>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('adder')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'adder'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50'
          }`}
        >
          1-Bit Binary ALU Full Adder Circuit
        </button>
        <button
          onClick={() => setActiveTab('gates')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'gates'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50'
          }`}
        >
          Discrete Logic Gates & Truth Table
        </button>
      </div>

      {activeTab === 'adder' ? (
        /* Full Adder Studio */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="card p-5 space-y-4">
              <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                1. Digital Binary Inputs
              </h4>

              {/* Bit A Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
                <div>
                  <span className="font-bold text-stone-800 text-sm block">Input Bit A:</span>
                  <span className="text-[11px] text-stone-500 font-mono">Value: {bitA ? '1 (HIGH)' : '0 (LOW)'}</span>
                </div>
                <button
                  onClick={() => setBitA(!bitA)}
                  className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer ${
                    bitA ? 'bg-indigo-600' : 'bg-stone-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-transform ${
                      bitA ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Bit B Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
                <div>
                  <span className="font-bold text-stone-800 text-sm block">Input Bit B:</span>
                  <span className="text-[11px] text-stone-500 font-mono">Value: {bitB ? '1 (HIGH)' : '0 (LOW)'}</span>
                </div>
                <button
                  onClick={() => setBitB(!bitB)}
                  className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer ${
                    bitB ? 'bg-indigo-600' : 'bg-stone-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-transform ${
                      bitB ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Carry In Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
                <div>
                  <span className="font-bold text-stone-800 text-sm block">Carry In (Cin):</span>
                  <span className="text-[11px] text-stone-500 font-mono">Value: {cin ? '1 (HIGH)' : '0 (LOW)'}</span>
                </div>
                <button
                  onClick={() => setCin(!cin)}
                  className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer ${
                    cin ? 'bg-indigo-600' : 'bg-stone-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-transform ${
                      cin ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Arithmetic Summary */}
              <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs space-y-1">
                <span className="font-bold text-indigo-950 block">Binary Addition Equation:</span>
                <div className="font-mono text-indigo-900 text-sm font-bold">
                  {numA} + {numB} + {numCin} = {totalDecimal} (Binary: {cout ? '1' : '0'}{sum ? '1' : '0'})
                </div>
              </div>
            </div>
          </div>

          {/* Circuit Visualizer & Outputs (8 cols) */}
          <div className="lg:col-span-8 card p-6 space-y-5">
            <h4 className="text-base font-bold text-stone-900 border-b border-stone-100 pb-3">
              Hardware Circuit Logic Flow (5 Gates)
            </h4>

            {/* Circuit Diagram Diagrammatic Node Boxes */}
            <div className="space-y-4">
              {/* Row 1: XOR1 and AND1 */}
              <div className="grid grid-cols-2 gap-4">
                <div className={`p-4 rounded-xl border transition-all ${
                  xor1 ? 'border-indigo-600 bg-indigo-50/70 shadow-sm' : 'border-stone-200 bg-stone-50'
                }`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-xs">Gate 1: XOR (A ⊕ B)</span>
                    <span className={`pill text-[10px] font-mono font-bold ${xor1 ? 'bg-indigo-600 text-white' : 'bg-stone-200 text-stone-600'}`}>
                      {xor1 ? '1' : '0'}
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500 font-mono">
                    {numA} ⊕ {numB} = {xor1 ? 1 : 0}
                  </span>
                </div>

                <div className={`p-4 rounded-xl border transition-all ${
                  and1 ? 'border-indigo-600 bg-indigo-50/70 shadow-sm' : 'border-stone-200 bg-stone-50'
                }`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-xs">Gate 2: AND (A · B)</span>
                    <span className={`pill text-[10px] font-mono font-bold ${and1 ? 'bg-indigo-600 text-white' : 'bg-stone-200 text-stone-600'}`}>
                      {and1 ? '1' : '0'}
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500 font-mono">
                    {numA} · {numB} = {and1 ? 1 : 0}
                  </span>
                </div>
              </div>

              {/* Row 2: Final Output Stage (Sum and Cout) */}
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-stone-100">
                {/* Sum Output */}
                <div className={`p-4 rounded-xl border transition-all ${
                  sum ? 'border-emerald-600 bg-emerald-50 shadow-sm' : 'border-stone-200 bg-stone-50'
                }`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-xs text-stone-900">Sum Output (S):</span>
                    <span className={`text-sm font-mono font-bold px-2.5 py-0.5 rounded ${sum ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-600'}`}>
                      {sum ? '1' : '0'}
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500 font-mono block">
                    Formula: (A ⊕ B) ⊕ Cin
                  </span>
                </div>

                {/* Carry Out Output */}
                <div className={`p-4 rounded-xl border transition-all ${
                  cout ? 'border-amber-600 bg-amber-50 shadow-sm' : 'border-stone-200 bg-stone-50'
                }`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-xs text-stone-900">Carry Out (Cout):</span>
                    <span className={`text-sm font-mono font-bold px-2.5 py-0.5 rounded ${cout ? 'bg-amber-600 text-white' : 'bg-stone-200 text-stone-600'}`}>
                      {cout ? '1' : '0'}
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500 font-mono block">
                    Formula: (A · B) + (Cin · (A ⊕ B))
                  </span>
                </div>
              </div>
            </div>

            {/* AI Hardware Connection */}
            <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 text-xs space-y-1">
              <span className="font-bold text-purple-950 block">From Binary Adders to Tensor Processing Units (TPUs):</span>
              <p className="text-purple-900 leading-relaxed text-[11.5px]">
                A GPU or TPU is nothing more than millions of these 1-bit full adders arranged into a **Systolic Multiply-Accumulate (MAC) Array**. When you multiply two matrices during neural network training, billions of these gates flip simultaneously at 1.5 GHz clock speed!
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Discrete Logic Gates Studio */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Select Logic Gate
            </h4>

            <div className="grid grid-cols-3 gap-2">
              {(['AND', 'OR', 'XOR', 'NAND', 'NOR'] as GateType[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setGateType(g)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    gateType === g
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  {g} Gate
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-stone-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-800">Input A:</span>
                <button
                  onClick={() => setGateInputA(!gateInputA)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                    gateInputA ? 'bg-indigo-600 text-white' : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {gateInputA ? '1 (TRUE)' : '0 (FALSE)'}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-800">Input B:</span>
                <button
                  onClick={() => setGateInputB(!gateInputB)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                    gateInputB ? 'bg-indigo-600 text-white' : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {gateInputB ? '1 (TRUE)' : '0 (FALSE)'}
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-stone-100 border border-stone-200 text-center space-y-1">
              <span className="text-stone-500 text-xs block">Gate Output:</span>
              <div className={`text-2xl font-mono font-bold ${gateOutput ? 'text-emerald-600' : 'text-stone-400'}`}>
                {gateOutput ? '1 (HIGH)' : '0 (LOW)'}
              </div>
            </div>
          </div>

          {/* Truth Table (7 cols) */}
          <div className="lg:col-span-7 card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900">
              {gateType} Gate Complete Truth Table
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border border-stone-200 rounded-xl overflow-hidden">
                <thead className="bg-stone-100 text-stone-700 font-bold border-b border-stone-200">
                  <tr>
                    <th className="p-2.5 font-mono">Input A</th>
                    <th className="p-2.5 font-mono">Input B</th>
                    <th className="p-2.5 font-mono">Output ({gateType})</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-mono">
                  {[
                    { a: false, b: false },
                    { a: false, b: true },
                    { a: true, b: false },
                    { a: true, b: true }
                  ].map((row, idx) => {
                    const out = computeGate(gateType, row.a, row.b);
                    const isActive = row.a === gateInputA && row.b === gateInputB;

                    return (
                      <tr
                        key={idx}
                        className={`transition-colors ${
                          isActive ? 'bg-indigo-50/80 font-bold text-indigo-900' : 'text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <td className="p-2.5">{row.a ? '1' : '0'}</td>
                        <td className="p-2.5">{row.b ? '1' : '0'}</td>
                        <td className="p-2.5 font-bold">{out ? '1' : '0'}</td>
                        <td className="p-2.5 font-sans text-[11px]">
                          {isActive ? 'Active Input State' : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
