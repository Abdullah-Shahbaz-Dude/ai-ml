"use client";
import React, { useState, useEffect } from 'react';
import { Zap, Play, RotateCcw, Sliders, BookOpen, Sparkles, Activity, BatteryCharging } from 'lucide-react';

interface ElectricCircuitLabProps {
  onOpenChapter?: (key: string) => void;
}

export const ElectricCircuitLab: React.FC<ElectricCircuitLabProps> = ({ onOpenChapter }) => {
  const [supplyVoltage, setSupplyVoltage] = useState<number>(12); // Volts
  const [resistance, setResistance] = useState<number>(1000); // Ohms
  const [capacitanceUf, setCapacitanceUf] = useState<number>(100); // Microfarads
  const [isCharging, setIsCharging] = useState<boolean>(true);
  const [simTimeSec, setSimTimeSec] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Time constant tau = R * C (in seconds)
  const tauSec = (resistance * (capacitanceUf * 1e-6));

  // Capacitor voltage V_c(t)
  // Charging: V(t) = V0 * (1 - e^(-t / tau))
  // Discharging: V(t) = V0 * e^(-t / tau)
  const currentVoltage = isCharging
    ? supplyVoltage * (1 - Math.exp(-simTimeSec / Math.max(0.001, tauSec)))
    : supplyVoltage * Math.exp(-simTimeSec / Math.max(0.001, tauSec));

  const currentMilliAmps = Math.max(0, ((supplyVoltage - currentVoltage) / resistance) * 1000);
  const chargeMicroCoulombs = currentVoltage * capacitanceUf;

  // Simulation timer
  useEffect(() => {
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => {
        setSimTimeSec((prev) => {
          const next = prev + 0.05;
          if (next >= tauSec * 5) {
            setIsRunning(false);
            return tauSec * 5;
          }
          return next;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isRunning, tauSec]);

  const handleReset = () => {
    setIsRunning(false);
    setSimTimeSec(0);
  };

  const handleToggleMode = () => {
    setIsCharging(!isCharging);
    setSimTimeSec(0);
    setIsRunning(true);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Ohm's Law, Resistance & RC Capacitor Dynamics
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                Physics • Class 10 Ch 14 & Class 12 Ch 12/13
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Analyze charge accumulation, RC time constant τ = RC, and exponential decay V(t) = V₀(1 - e^&#123;-t/τ&#125;). 
              Discover how leaky RC capacitor circuits are the foundational hardware model for <strong>Neuromorphic Computing & Spiking Neural Networks (SNNs)</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isRunning ? 'Pause Sim' : 'Run RC Charging'}</span>
          </button>
          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset simulation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('phys-12-c13')}
              className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-amber-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 13 Textbook</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Circuit Visualizer & Live Graph */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-stone-950 text-white border border-stone-800 space-y-6 shadow-inner relative overflow-hidden">
            {/* Animated Circuit Diagram */}
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-stone-900/80 border border-stone-800 flex-wrap">
              {/* Battery */}
              <div className="flex items-center gap-2">
                <div className="p-2.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <BatteryCharging className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 block uppercase font-mono">DC Supply</span>
                  <span className="text-sm font-bold font-mono">{supplyVoltage} V</span>
                </div>
              </div>

              {/* Arrow */}
              <div className="text-stone-600 font-mono text-xs">────────►</div>

              {/* Resistor */}
              <div className="flex items-center gap-2">
                <div className="p-2.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30 font-mono font-bold text-xs">
                  {resistance >= 1000 ? `${(resistance/1000).toFixed(1)}k` : resistance}Ω
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 block uppercase font-mono">Resistor (R)</span>
                  <span className="text-sm font-bold font-mono">{resistance} Ω</span>
                </div>
              </div>

              {/* Arrow */}
              <div className="text-stone-600 font-mono text-xs">────────►</div>

              {/* Capacitor */}
              <div className="flex items-center gap-2">
                <div className="p-2.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono font-bold text-xs">
                  {capacitanceUf}µF
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 block uppercase font-mono">Capacitor (C)</span>
                  <span className="text-sm font-bold font-mono">{currentVoltage.toFixed(2)} V</span>
                </div>
              </div>
            </div>

            {/* Live Progress Bar simulating Charge Storage */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-stone-400">Capacitor Voltage:</span>
                <span className="text-emerald-400 font-bold">{currentVoltage.toFixed(2)} V / {supplyVoltage} V ({Math.round((currentVoltage / supplyVoltage) * 100)}%)</span>
              </div>
              <div className="w-full h-3 bg-stone-900 rounded-full overflow-hidden p-0.5 border border-stone-800">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-emerald-500 to-cyan-400 rounded-full transition-all duration-75"
                  style={{ width: `${Math.min(100, (currentVoltage / supplyVoltage) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-stone-500 font-mono">
                <span>0 V (Uncharged)</span>
                <span>Time elapsed: {simTimeSec.toFixed(2)}s (1τ = {tauSec.toFixed(2)}s)</span>
                <span>{supplyVoltage} V (Saturated)</span>
              </div>
            </div>

            {/* Toggle Charge / Discharge */}
            <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-xs">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleMode}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    isCharging ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}
                >
                  {isCharging ? 'Charging Cycle' : 'Discharge Cycle'}
                </button>
                <span className="text-stone-400 text-[11px]">Click to switch state</span>
              </div>

              <span className="font-mono text-stone-400 text-[11px]">
                Loop Current: <b className="text-amber-300">{currentMilliAmps.toFixed(2)} mA</b>
              </span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Time Constant τ = RC</span>
              <span className="text-base font-extrabold font-mono">{tauSec.toFixed(3)} sec</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Stored Charge Q = CV</span>
              <span className="text-base font-extrabold font-mono">{chargeMicroCoulombs.toFixed(1)} µC</span>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-950">
              <span className="text-[10px] uppercase font-bold text-blue-700 block">Energy Stored E = ½CV²</span>
              <span className="text-base font-extrabold font-mono">{(0.5 * (capacitanceUf * 1e-6) * Math.pow(currentVoltage, 2) * 1000).toFixed(2)} mJ</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-600" />
              <span>Circuit Parameters</span>
            </h4>

            {/* Voltage */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Supply Voltage ($V_0$):</span>
                <span className="font-mono font-bold text-stone-900">{supplyVoltage} V</span>
              </div>
              <input
                type="range"
                min={3}
                max={24}
                step={1}
                value={supplyVoltage}
                onChange={(e) => setSupplyVoltage(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>

            {/* Resistance */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Resistance ($R$):</span>
                <span className="font-mono font-bold text-stone-900">{resistance} Ω</span>
              </div>
              <input
                type="range"
                min={200}
                max={5000}
                step={100}
                value={resistance}
                onChange={(e) => setResistance(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>

            {/* Capacitance */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Capacitance ($C$):</span>
                <span className="font-mono font-bold text-stone-900">{capacitanceUf} µF</span>
              </div>
              <input
                type="range"
                min={10}
                max={500}
                step={10}
                value={capacitanceUf}
                onChange={(e) => setCapacitanceUf(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
          </div>

          {/* AI Bridge Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Neuromorphic AI Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Leaky Integrate-and-Fire (LIF) Spiking Neurons
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Biological brains do not calculate continuous matrix multiplications; they accumulate ionic charge across lipid membranes acting as RC circuits!
              <code className="block p-1.5 bg-black/40 rounded mt-1.5 font-mono text-[10px] text-amber-300">
                τ_m · (dV/dt) = -(V - V_rest) + R · I(t)
              </code>
              When voltage reaches threshold θ, the neuron emits an event-driven 0-1 spike. Neuromorphic chips like Intel Loihi use this exact physics to run AI with <strong>100x lower energy consumption</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
