"use client";
import React, { useState } from 'react';
import { BookOpen, Sparkles, Sliders, ChevronRight, RefreshCw, Eye } from 'lucide-react';
import { CONV_PRESETS, SAMPLE_IMAGES, ConvKernelPreset } from '@/lib/ai-lab/labData';

interface ConvolutionStudioProps {
  onOpenChapter?: (key: string) => void;
}

export const ConvolutionStudio: React.FC<ConvolutionStudioProps> = ({ onOpenChapter }) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('sobel-h');
  const [selectedImageKey, setSelectedImageKey] = useState<keyof typeof SAMPLE_IMAGES>('diagonalLine');
  const [customKernel, setCustomKernel] = useState<number[][]>([
    [-1, -2, -1],
    [ 0,  0,  0],
    [ 1,  2,  1]
  ]);
  const [windowPos, setWindowPos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });

  const currentPreset = CONV_PRESETS.find((p) => p.id === selectedPresetId) || CONV_PRESETS[0];
  const inputImage = SAMPLE_IMAGES[selectedImageKey];

  // Select Preset Kernel
  const handleSelectPreset = (preset: ConvKernelPreset) => {
    setSelectedPresetId(preset.id);
    setCustomKernel(preset.matrix.map((row) => [...row]));
  };

  // Modify cell in custom kernel
  const handleKernelCellChange = (r: number, c: number, val: number) => {
    const next = customKernel.map((row) => [...row]);
    next[r][c] = val;
    setCustomKernel(next);
    setSelectedPresetId('custom');
  };

  // Output feature map dimension: (6 - 3 + 1) = 4x4
  const featureMap: number[][] = [];
  for (let r = 0; r < 4; r++) {
    const row: number[] = [];
    for (let c = 0; c < 4; c++) {
      let sum = 0;
      for (let kr = 0; kr < 3; kr++) {
        for (let kc = 0; kc < 3; kc++) {
          sum += inputImage[r + kr][c + kc] * customKernel[kr][kc];
        }
      }
      row.push(Math.round(sum * currentPreset.scale + currentPreset.bias));
    }
    featureMap.push(row);
  }

  // Calculate current receptive window math step
  const receptiveWindowValues: number[][] = [];
  const mathProducts: { imgVal: number; kVal: number; prod: number }[] = [];
  let currentWindowSum = 0;

  for (let kr = 0; kr < 3; kr++) {
    const row: number[] = [];
    for (let kc = 0; kc < 3; kc++) {
      const imgVal = inputImage[windowPos.r + kr][windowPos.c + kc];
      const kVal = customKernel[kr][kc];
      const prod = imgVal * kVal;
      currentWindowSum += prod;
      row.push(imgVal);
      mathProducts.push({ imgVal, kVal, prod });
    }
    receptiveWindowValues.push(row);
  }

  const finalOutputVal = Math.round(currentWindowSum * currentPreset.scale + currentPreset.bias);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>Workstation 03 · Computer Vision & Spatial Math
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            2D Convolution Kernel & Feature Map Explorer
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            See how Convolutional Neural Networks (CNNs) process imagery: a 3×3 matrix kernel slides across pixel tensors, computing element-wise matrix products (Class 9 Matrices) to detect edges and gradients.
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g9-math-ch1')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Matrix Multiplication →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Preset Kernels & Custom Kernel Editor (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Convolution Filter Preset
            </h4>

            <div className="space-y-1.5">
              {CONV_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all ${
                    selectedPresetId === preset.id
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-semibold shadow-sm'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <div className="font-bold">{preset.name}</div>
                  <div className="text-[11px] text-stone-500 font-normal">{preset.desc}</div>
                </button>
              ))}
            </div>

            {/* Editable 3x3 Kernel Matrix */}
            <div className="pt-3 border-t border-stone-100 space-y-2">
              <span className="text-xs font-bold text-stone-800 block">
                Interactive Kernel Matrix K (3×3):
              </span>
              <div className="grid grid-cols-3 gap-2">
                {customKernel.map((row, r) =>
                  row.map((val, c) => (
                    <input
                      key={`${r}-${c}`}
                      type="number"
                      value={val}
                      onChange={(e) => handleKernelCellChange(r, c, parseFloat(e.target.value) || 0)}
                      className="p-2 text-center text-xs font-mono font-bold bg-stone-50 border border-stone-300 rounded-lg focus:border-indigo-600 focus:bg-white"
                    />
                  ))
                )}
              </div>
            </div>

            {/* Image Selector */}
            <div className="pt-2 border-t border-stone-100 space-y-2">
              <label className="text-xs font-bold text-stone-800 block">
                Input Image Tensor (6×6 pixels):
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setSelectedImageKey('diagonalLine')}
                  className={`py-1.5 text-xs font-bold rounded-lg border ${
                    selectedImageKey === 'diagonalLine'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  Diagonal Line
                </button>
                <button
                  onClick={() => setSelectedImageKey('boxBorder')}
                  className={`py-1.5 text-xs font-bold rounded-lg border ${
                    selectedImageKey === 'boxBorder'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  Box Edge
                </button>
                <button
                  onClick={() => setSelectedImageKey('plusSign')}
                  className={`py-1.5 text-xs font-bold rounded-lg border ${
                    selectedImageKey === 'plusSign'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  Plus Sign
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Sliding Window & Feature Map Visualizer (8 cols) */}
        <div className="lg:col-span-8 card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <h4 className="text-base font-bold text-stone-900">
                Spatial Convolution Step Visualizer
              </h4>
              <p className="text-xs text-stone-500">
                Move the $3 \times 3$ sliding window across the image grid to inspect the inner products.
              </p>
            </div>

            {/* Position Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-stone-600">Receptive Window:</span>
              <select
                value={`${windowPos.r},${windowPos.c}`}
                onChange={(e) => {
                  const [r, c] = e.target.value.split(',').map(Number);
                  setWindowPos({ r, c });
                }}
                className="p-1.5 text-xs font-mono font-bold rounded-lg border border-stone-300 bg-white"
              >
                {Array.from({ length: 4 }).map((_, r) =>
                  Array.from({ length: 4 }).map((_, c) => (
                    <option key={`${r},${c}`} value={`${r},${c}`}>
                      Row {r}, Col {c}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Grids Display: Input Image vs Feature Map */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Input Image Tensor 6x6 */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-stone-800">1. Input Image Tensor (6×6):</span>
                <span className="text-[11px] text-stone-500 font-mono">0 (Black) to 255 (White)</span>
              </div>

              <div className="grid grid-cols-6 gap-1 bg-stone-900 p-2 rounded-xl">
                {inputImage.map((row, r) =>
                  row.map((val, c) => {
                    // Check if inside receptive window
                    const isInside =
                      r >= windowPos.r &&
                      r < windowPos.r + 3 &&
                      c >= windowPos.c &&
                      c < windowPos.c + 3;

                    return (
                      <div
                        key={`${r}-${c}`}
                        onClick={() => {
                          const newR = Math.min(3, Math.max(0, r - 1));
                          const newC = Math.min(3, Math.max(0, c - 1));
                          setWindowPos({ r: newR, c: newC });
                        }}
                        className={`aspect-square flex items-center justify-center text-[10px] font-mono font-bold rounded transition-all cursor-pointer ${
                          isInside
                            ? 'ring-2 ring-indigo-400 z-10 text-white'
                            : 'opacity-70 text-stone-300'
                        }`}
                        style={{
                          backgroundColor: `rgb(${val}, ${val}, ${val})`,
                          color: val > 128 ? '#000000' : '#FFFFFF'
                        }}
                        title={`Pixel (${r}, ${c}): ${val}`}
                      >
                        {val}
                      </div>
                    );
                  })
                )}
              </div>
              <span className="text-[11px] text-stone-400 block text-center">
                Highlighted with purple outline: Active 3×3 Receptive Window
              </span>
            </div>

            {/* Output Feature Map 4x4 */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-stone-800">2. Convolved Feature Map (4×4):</span>
                <span className="text-[11px] text-indigo-700 font-bold font-mono">
                  Active Cell: ({windowPos.r}, {windowPos.c})
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 bg-stone-100 p-3 rounded-xl border border-stone-200">
                {featureMap.map((row, r) =>
                  row.map((val, c) => {
                    const isActive = r === windowPos.r && c === windowPos.c;
                    return (
                      <div
                        key={`${r}-${c}`}
                        onClick={() => setWindowPos({ r, c })}
                        className={`aspect-square flex flex-col items-center justify-center rounded-xl font-mono text-xs font-bold transition-all cursor-pointer border ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-md scale-105 border-indigo-700'
                            : 'bg-white text-stone-800 border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        <span className="text-[10px] opacity-70">({r},{c})</span>
                        <span className="text-sm">{val}</span>
                      </div>
                    );
                  })
                )}
              </div>
              <span className="text-[11px] text-stone-500 block text-center">
                Click any cell to highlight the receptive window that produced it
              </span>
            </div>
          </div>

          {/* Mathematical Step Breakdown */}
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2">
            <span className="font-bold text-stone-900 block">
              Convolution Inner Product Arithmetic for Output({windowPos.r}, {windowPos.c}):
            </span>
            <div className="p-3 bg-white rounded-lg border border-stone-200 font-mono text-[11px] text-stone-800 overflow-x-auto space-y-1">
              <div>
                Output({windowPos.r}, {windowPos.c}) = ∑ (Pixel × Kernel) =
              </div>
              <div className="text-indigo-900 font-semibold leading-relaxed">
                {mathProducts.map((p, idx) => (
                  <span key={idx}>
                    ({p.imgVal} × {p.kVal})
                    {idx < mathProducts.length - 1 ? ' + ' : ''}
                  </span>
                ))}
              </div>
              <div className="pt-2 border-t border-stone-200 text-emerald-800 font-bold text-xs">
                = {currentWindowSum} × scale({currentPreset.scale.toFixed(3)}) = <span className="text-sm">{finalOutputVal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
