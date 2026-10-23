"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Sparkles, BookOpen, Layers, Zap } from 'lucide-react';

interface Point {
  x: number;
  y: number;
  label: 0 | 1;
}

interface NeuralPlaygroundProps {
  onOpenChapter?: (key: string) => void;
}

export const NeuralPlayground: React.FC<NeuralPlaygroundProps> = ({ onOpenChapter }) => {
  const [datasetType, setDatasetType] = useState<'xor' | 'circle' | 'linear'>('xor');
  const [activation, setActivation] = useState<'relu' | 'tanh' | 'sigmoid'>('tanh');
  const [learningRate, setLearningRate] = useState<number>(0.15);
  const [hiddenNeurons, setHiddenNeurons] = useState<number>(3);
  const [epoch, setEpoch] = useState<number>(0);
  const [loss, setLoss] = useState<number>(0.69);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [lossHistory, setLossHistory] = useState<number[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Network weights:
  // Layer 1: [hiddenNeurons x 2] weights + [hiddenNeurons] biases
  // Layer 2: [1 x hiddenNeurons] weights + 1 bias
  const weightsRef = useRef<{
    W1: number[][];
    b1: number[];
    W2: number[];
    b2: number;
  }>({
    W1: Array.from({ length: 4 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1]),
    b1: [0, 0, 0, 0],
    W2: [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1],
    b2: 0
  });

  // Generate Dataset Points
  const [dataset, setDataset] = useState<Point[]>([]);

  const generateData = (type: 'xor' | 'circle' | 'linear') => {
    const pts: Point[] = [];
    const count = 100;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * 4 - 2; // -2 to 2
      const y = Math.random() * 4 - 2;
      let label: 0 | 1 = 0;

      if (type === 'xor') {
        label = (x > 0 && y > 0) || (x < 0 && y < 0) ? 1 : 0;
      } else if (type === 'circle') {
        label = Math.sqrt(x * x + y * y) < 1.2 ? 1 : 0;
      } else {
        label = y > x ? 1 : 0;
      }
      pts.push({ x, y, label });
    }
    setDataset(pts);
  };

  const resetWeights = () => {
    weightsRef.current = {
      W1: Array.from({ length: hiddenNeurons }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1]),
      b1: Array(hiddenNeurons).fill(0),
      W2: Array.from({ length: hiddenNeurons }, () => Math.random() * 2 - 1),
      b2: 0
    };
    setEpoch(0);
    setLoss(0.69);
    setLossHistory([]);
  };

  useEffect(() => {
    generateData(datasetType);
    resetWeights();
  }, [datasetType, hiddenNeurons]);

  // Activation & Derivative helpers
  const act = (z: number) => {
    if (activation === 'relu') return Math.max(0, z);
    if (activation === 'sigmoid') return 1 / (1 + Math.exp(-z));
    return Math.tanh(z); // tanh
  };

  const actDeriv = (a: number) => {
    if (activation === 'relu') return a > 0 ? 1 : 0;
    if (activation === 'sigmoid') return a * (1 - a);
    return 1 - a * a; // tanh deriv
  };

  const sigm = (z: number) => 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, z))));

  // Forward pass for single sample [x, y]
  const forward = (x: number, y: number) => {
    const { W1, b1, W2, b2 } = weightsRef.current;
    const h: number[] = [];
    for (let i = 0; i < hiddenNeurons; i++) {
      const z = W1[i][0] * x + W1[i][1] * y + b1[i];
      h.push(act(z));
    }
    let zOut = b2;
    for (let i = 0; i < hiddenNeurons; i++) {
      zOut += W2[i] * h[i];
    }
    const out = sigm(zOut);
    return { h, out };
  };

  // Perform 1 SGD Training Step (Backprop over dataset)
  const trainStep = () => {
    if (dataset.length === 0) return;
    const { W1, b1, W2, b2 } = weightsRef.current;
    let totalLoss = 0;

    // Accumulate gradients
    const dW1 = Array.from({ length: hiddenNeurons }, () => [0, 0]);
    const db1 = Array(hiddenNeurons).fill(0);
    const dW2 = Array(hiddenNeurons).fill(0);
    let db2 = 0;

    for (const pt of dataset) {
      const { h, out } = forward(pt.x, pt.y);
      const target = pt.label;
      // Binary Cross Entropy Loss
      const eps = 1e-7;
      const sampleLoss = -(target * Math.log(out + eps) + (1 - target) * Math.log(1 - out + eps));
      totalLoss += sampleLoss;

      // Output error: dL/dz = out - target
      const dZ_out = out - target;
      db2 += dZ_out;

      for (let i = 0; i < hiddenNeurons; i++) {
        dW2[i] += dZ_out * h[i];
        // Hidden error via Class 12 Calculus Chain Rule:
        const dH_i = dZ_out * W2[i];
        const dZ_hidden = dH_i * actDeriv(h[i]);
        db1[i] += dZ_hidden;
        dW1[i][0] += dZ_hidden * pt.x;
        dW1[i][1] += dZ_hidden * pt.y;
      }
    }

    // Apply Gradient Descent update
    const N = dataset.length;
    const lr = learningRate;

    weightsRef.current.b2 -= (lr * db2) / N;
    for (let i = 0; i < hiddenNeurons; i++) {
      weightsRef.current.W2[i] -= (lr * dW2[i]) / N;
      weightsRef.current.b1[i] -= (lr * db1[i]) / N;
      weightsRef.current.W1[i][0] -= (lr * dW1[i][0]) / N;
      weightsRef.current.W1[i][1] -= (lr * dW1[i][1]) / N;
    }

    const avgLoss = totalLoss / N;
    setLoss(parseFloat(avgLoss.toFixed(4)));
    setEpoch((prev) => prev + 1);
    setLossHistory((prev) => [...prev.slice(-30), parseFloat(avgLoss.toFixed(3))]);
  };

  // Continuous Training Loop
  useEffect(() => {
    let animId: number;
    if (isTraining) {
      const loop = () => {
        // Run 4 steps per frame for smooth animation
        for (let i = 0; i < 4; i++) {
          trainStep();
        }
        animId = requestAnimationFrame(loop);
      };
      animId = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(animId);
  }, [isTraining, dataset, activation, learningRate, hiddenNeurons]);

  // Draw Decision Boundary Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const resolution = 25; // Grid resolution for fast rendering

    const cellW = width / resolution;
    const cellH = height / resolution;

    // Render background prediction probability grid
    for (let i = 0; i < resolution; i++) {
      for (let j = 0; j < resolution; j++) {
        const x = (i / resolution) * 4 - 2;
        const y = -((j / resolution) * 4 - 2); // Invert y for standard cartesian
        const { out } = forward(x, y);

        // Color interpolation: Blue (0) to Orange (1)
        if (out > 0.5) {
          const alpha = (out - 0.5) * 1.5;
          ctx.fillStyle = `rgba(249, 115, 22, ${Math.min(0.7, alpha)})`;
        } else {
          const alpha = (0.5 - out) * 1.5;
          ctx.fillStyle = `rgba(99, 102, 241, ${Math.min(0.7, alpha)})`;
        }
        ctx.fillRect(i * cellW, j * cellH, cellW + 1, cellH + 1);
      }
    }

    // Draw Axes
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    // Draw Data Points
    for (const pt of dataset) {
      const cx = ((pt.x + 2) / 4) * width;
      const cy = ((-pt.y + 2) / 4) * height;

      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pt.label === 1 ? '#EA580C' : '#4338CA';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }, [epoch, dataset, hiddenNeurons]);

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>Workstation 01 · Full-Stack Deep Learning
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            Multi-Layer Perceptron (MLP) Decision Boundary Trainer
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Watch a neural network learn non-linear boundaries in real time using Class 9 Matrix Multiplication (Y = WX + b) and Class 12 Calculus Backpropagation (∂L/∂w).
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
        {/* Left Controls & Hyperparameters (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Dataset & Geometry
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setDatasetType('xor')}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  datasetType === 'xor'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                XOR Problem
              </button>
              <button
                onClick={() => setDatasetType('circle')}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  datasetType === 'circle'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                Concentric Circle
              </button>
              <button
                onClick={() => setDatasetType('linear')}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  datasetType === 'linear'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                Linear Cluster
              </button>
            </div>

            <div className="pt-2 border-t border-stone-100 space-y-3">
              <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                2. Architecture & Calculus
              </h4>

              {/* Hidden Neurons */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-stone-700">Hidden Layer Neurons:</span>
                  <span className="font-mono font-bold text-indigo-700">{hiddenNeurons} Neurons</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[2, 3, 4].map((n) => (
                    <button
                      key={n}
                      onClick={() => setHiddenNeurons(n)}
                      className={`py-1.5 text-xs font-bold rounded-lg border ${
                        hiddenNeurons === n
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      {n} Neurons
                    </button>
                  ))}
                </div>
              </div>

              {/* Activation Function */}
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Non-Linear Activation Function:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['tanh', 'relu', 'sigmoid'] as const).map((a) => (
                    <button
                      key={a}
                      onClick={() => setActivation(a)}
                      className={`py-1.5 text-xs font-bold rounded-lg uppercase tracking-wider border ${
                        activation === a
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              {/* Learning Rate */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-stone-700">Learning Rate (α):</span>
                  <span className="font-mono font-bold text-indigo-700">{learningRate}</span>
                </div>
                <input
                  type="range"
                  min="0.02"
                  max="0.5"
                  step="0.02"
                  value={learningRate}
                  onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2 border-t border-stone-100">
              <button
                onClick={() => setIsTraining(!isTraining)}
                className={`btn flex-1 text-xs py-2.5 font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  isTraining ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'btn-primary'
                }`}
              >
                {isTraining ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isTraining ? 'Pause Training' : 'Start Auto-Training'}</span>
              </button>

              <button
                onClick={trainStep}
                disabled={isTraining}
                className="btn btn-ghost text-xs px-3 py-2.5 border border-stone-300 disabled:opacity-50 cursor-pointer"
                title="Execute single gradient descent iteration"
              >
                Step
              </button>

              <button
                onClick={resetWeights}
                className="btn btn-ghost text-xs px-3 py-2.5 border border-stone-300 cursor-pointer"
                title="Re-initialize network weights with random numbers"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Loss Monitor */}
          <div className="card p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-stone-800">Training Metrics:</span>
              <div className="flex gap-3 font-mono">
                <span>Epoch: <strong className="text-stone-900">{epoch}</strong></span>
                <span>Loss: <strong className="text-emerald-700">{loss}</strong></span>
              </div>
            </div>

            {/* Sparkline Loss Curve */}
            <div className="h-14 bg-stone-50 border border-stone-200 rounded-lg p-1.5 flex items-end gap-1 overflow-hidden">
              {lossHistory.map((val, idx) => {
                const heightPct = Math.min(100, Math.max(10, (val / 1.0) * 100));
                return (
                  <div
                    key={idx}
                    className="flex-1 bg-indigo-500 rounded-t-sm transition-all"
                    style={{ height: `${heightPct}%` }}
                    title={`Loss: ${val}`}
                  />
                );
              })}
            </div>
            <span className="text-[10px] text-stone-500 block text-right font-mono">
              Binary Cross-Entropy Loss over time
            </span>
          </div>
        </div>

        {/* Right 2D Visual Decision Boundary Canvas (7 cols) */}
        <div className="lg:col-span-7 card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-stone-900">
              Real-Time Feature Space & Classification Boundary
            </h4>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-indigo-700">
                <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block"></span>
                Class 0
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-orange-700">
                <span className="w-3 h-3 rounded-full bg-orange-500 inline-block"></span>
                Class 1
              </span>
            </div>
          </div>

          <div className="relative flex justify-center bg-stone-900 rounded-2xl overflow-hidden p-2">
            <canvas
              ref={canvasRef}
              width={340}
              height={340}
              className="rounded-xl shadow-inner max-w-full h-auto"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-1.5">
            <span className="font-bold text-indigo-950 block">Mathematical Connection:</span>
            <p className="text-indigo-900 leading-relaxed">
              Without non-linear activations, a neural network is just 1 flat linear equation ($y = mx + c$) and <strong>cannot solve the XOR problem</strong>. Adding non-linear activations (like Tanh or ReLU) curves the space, allowing the network to carve out separate decision islands!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
