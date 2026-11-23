"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Activity, Radio, Waves, Zap } from "lucide-react";

type HistoryPoint = {
  t: number;
  u: number;
  negX: number;
};

const F_WAVE = 2.0; // Seismic wave carrier frequency (Hz)
const WINDOW_SEC = 6.0;
const DT_SIM = 0.002; // 500 Hz RK4 fixed step for stiff stability up to f0 = 5 Hz
const SAMPLE_INTERVAL = 0.012; // Store waveform sample every 12 ms (~500 points across 6s)

export default function SeismometerResponseSim() {
  const [zeta, setZeta] = useState<number>(0.71);
  const [f0, setF0] = useState<number>(0.5);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mutable physics simulation state
  const simRef = useRef({
    t: 0,
    x: 0, // Relative mass displacement x(t)
    v: 0, // Relative mass velocity dx/dt
    u: 0, // Current ground displacement u(t)
    pulseStart: 1.6, // Active seismic packet on initial load
    sampleAccum: 0,
    history: [] as HistoryPoint[],
  });

  const stateRef = useRef({ zeta: 0.71, f0: 0.5 });
  useEffect(() => {
    stateRef.current = { zeta, f0 };
  }, [zeta, f0]);

  // Analytical ground displacement u(t) and second derivative ddu(t)
  const evalGroundKinematics = useCallback((t: number, pulseStart: number) => {
    const wBg = 2 * Math.PI * F_WAVE;
    const ampBg = 0.22;
    // Ambient continuous microseism at 2.0 Hz
    let u = ampBg * Math.sin(wBg * t);
    let ddu = -ampBg * wBg * wBg * Math.sin(wBg * t);

    const tau = t - pulseStart;
    if (tau > 0 && tau < 5.5) {
      // P-wave arrival (longitudinal, higher frequency 3.6 Hz, faster decay, starts at tau = 0)
      const wp = 2 * Math.PI * 3.6;
      const ap = 0.42;
      const kp = 2.8;
      const envP = ap * Math.pow(tau, 1.5) * Math.exp(-kp * tau);
      const dEnvP =
        ap * Math.exp(-kp * tau) * (1.5 * Math.pow(tau, 0.5) - kp * Math.pow(tau, 1.5));
      const ddEnvP =
        ap *
        Math.exp(-kp * tau) *
        (0.75 * Math.pow(Math.max(tau, 1e-4), -0.5) -
          3.0 * kp * Math.pow(tau, 0.5) +
          kp * kp * Math.pow(tau, 1.5));
      const sinP = Math.sin(wp * tau);
      const cosP = Math.cos(wp * tau);
      u += envP * sinP;
      ddu += (ddEnvP - wp * wp * envP) * sinP + 2 * wp * dEnvP * cosP;

      // S-wave arrival (transverse, larger destructive amplitude at 2.0 Hz, arrives at tau = 0.85s)
      const tauS = tau - 0.85;
      if (tauS > 0) {
        const ws = 2 * Math.PI * F_WAVE;
        const as = 0.95;
        const ks = 1.65;
        const envS = as * Math.pow(tauS, 1.6) * Math.exp(-ks * tauS);
        const dEnvS =
          as * Math.exp(-ks * tauS) * (1.6 * Math.pow(tauS, 0.6) - ks * Math.pow(tauS, 1.6));
        const ddEnvS =
          as *
          Math.exp(-ks * tauS) *
          (0.96 * Math.pow(Math.max(tauS, 1e-4), -0.4) -
            3.2 * ks * Math.pow(tauS, 0.6) +
            ks * ks * Math.pow(tauS, 1.6));
        const sinS = Math.sin(ws * tauS);
        const cosS = Math.cos(ws * tauS);
        u += envS * sinS;
        ddu += (ddEnvS - ws * ws * envS) * sinS + 2 * ws * dEnvS * cosS;
      }
    }

    return { u, ddu };
  }, []);

  // 4th-Order Runge-Kutta numerical integration step
  // x'' + 2*zeta*w0*x' + w0^2*x = -u''(t)
  const rk4Step = useCallback(
    (
      t: number,
      x: number,
      v: number,
      dt: number,
      w0: number,
      z: number,
      pulseStart: number
    ) => {
      const c1 = 2 * z * w0;
      const c2 = w0 * w0;

      const k1_x = v;
      const k1_v = -evalGroundKinematics(t, pulseStart).ddu - c1 * v - c2 * x;

      const tHalf = t + 0.5 * dt;
      const dduHalf = evalGroundKinematics(tHalf, pulseStart).ddu;

      const x2 = x + 0.5 * dt * k1_x;
      const v2 = v + 0.5 * dt * k1_v;
      const k2_x = v2;
      const k2_v = -dduHalf - c1 * v2 - c2 * x2;

      const x3 = x + 0.5 * dt * k2_x;
      const v3 = v + 0.5 * dt * k2_v;
      const k3_x = v3;
      const k3_v = -dduHalf - c1 * v3 - c2 * x3;

      const tEnd = t + dt;
      const dduEnd = evalGroundKinematics(tEnd, pulseStart).ddu;
      const x4 = x + dt * k3_x;
      const v4 = v + dt * k3_v;
      const k4_x = v4;
      const k4_v = -dduEnd - c1 * v4 - c2 * x4;

      const nextX = x + (dt / 6) * (k1_x + 2 * k2_x + 2 * k3_x + k4_x);
      const nextV = v + (dt / 6) * (k1_v + 2 * k2_v + 2 * k3_v + k4_v);
      return { x: nextX, v: nextV };
    },
    [evalGroundKinematics]
  );

  // Trigger sudden seismic pulse
  const triggerSeismicPulse = () => {
    simRef.current.pulseStart = simRef.current.t;
  };

  // Helper drawing functions
  const drawSpring = (
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    coils: number,
    amplitude: number
  ) => {
    const dx = x2 - x1;
    const len = Math.max(Math.abs(dx), 16);
    const dir = dx >= 0 ? 1 : -1;
    const lead = Math.min(12, len * 0.16);
    const bodyLen = Math.max(len - 2 * lead, 4);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + dir * lead, y1);

    const steps = coils * 2;
    for (let i = 1; i < steps; i++) {
      const frac = i / steps;
      const px = x1 + dir * (lead + frac * bodyLen);
      const py = y1 + (i % 2 === 1 ? -amplitude : amplitude);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(x2 - dir * lead, y2);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  const drawDashpot = (
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ) => {
    const dir = x2 >= x1 ? 1 : -1;
    const midX = (x1 + x2) * 0.5;
    const cylW = 24;
    const cylH = 12;

    // Left rod from frame to cylinder
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(midX - dir * (cylW * 0.5), y1);
    ctx.stroke();

    // Cylinder housing
    const cStart = midX - dir * (cylW * 0.5);
    const cEnd = midX + dir * (cylW * 0.5);
    ctx.beginPath();
    ctx.moveTo(cEnd, y1 - cylH * 0.5);
    ctx.lineTo(cStart, y1 - cylH * 0.5);
    ctx.lineTo(cStart, y1 + cylH * 0.5);
    ctx.lineTo(cEnd, y1 + cylH * 0.5);
    ctx.stroke();

    // Piston rod from mass into cylinder
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(midX, y1);
    ctx.stroke();

    // Piston head
    ctx.beginPath();
    ctx.moveTo(midX, y1 - cylH * 0.38);
    ctx.lineTo(midX, y1 + cylH * 0.38);
    ctx.stroke();
  };

  // Pre-warm simulation on mount
  useEffect(() => {
    const sim = simRef.current;
    sim.t = 0;
    sim.x = 0;
    sim.v = 0;
    sim.pulseStart = 1.6;
    sim.history = [];
    sim.sampleAccum = 0;

    const warmupDuration = WINDOW_SEC + 1.0;
    const steps = Math.floor(warmupDuration / DT_SIM);
    for (let i = 0; i < steps; i++) {
      const w0 = 2 * Math.PI * stateRef.current.f0;
      const res = rk4Step(
        sim.t,
        sim.x,
        sim.v,
        DT_SIM,
        w0,
        stateRef.current.zeta,
        sim.pulseStart
      );
      sim.x = res.x;
      sim.v = res.v;
      sim.t += DT_SIM;
      sim.sampleAccum += DT_SIM;
      if (sim.sampleAccum >= SAMPLE_INTERVAL) {
        sim.sampleAccum -= SAMPLE_INTERVAL;
        const kin = evalGroundKinematics(sim.t, sim.pulseStart);
        sim.u = kin.u;
        sim.history.push({ t: sim.t, u: kin.u, negX: -sim.x });
        if (sim.history.length > 540) sim.history.shift();
      }
    }
  }, [evalGroundKinematics, rk4Step]);

  // Main animation render loop
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const render = (now: number) => {
      const frameDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const sim = simRef.current;
      const currentZeta = stateRef.current.zeta;
      const currentF0 = stateRef.current.f0;
      const w0 = 2 * Math.PI * currentF0;

      // Integrate physics substeps
      const subSteps = Math.max(1, Math.round(frameDt / DT_SIM));
      const dtSub = frameDt / subSteps;

      for (let i = 0; i < subSteps; i++) {
        const res = rk4Step(
          sim.t,
          sim.x,
          sim.v,
          dtSub,
          w0,
          currentZeta,
          sim.pulseStart
        );
        sim.x = res.x;
        sim.v = res.v;
        sim.t += dtSub;
        sim.sampleAccum += dtSub;

        if (sim.sampleAccum >= SAMPLE_INTERVAL) {
          sim.sampleAccum -= SAMPLE_INTERVAL;
          const kin = evalGroundKinematics(sim.t, sim.pulseStart);
          sim.u = kin.u;
          sim.history.push({ t: sim.t, u: kin.u, negX: -sim.x });
          if (sim.history.length > 540) sim.history.shift();
        }
      }

      // Render Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const isDark = document.documentElement.classList.contains("dark");

          // Theme-aware colors
          const bgCard = isDark ? "#0f172a" : "#ffffff";
          const borderCard = isDark ? "#1e293b" : "#e2e8f0";
          const dividerColor = isDark ? "#334155" : "#f1f5f9";
          const textPrimary = isDark ? "#f8fafc" : "#0f172a";
          const textSecondary = isDark ? "#94a3b8" : "#64748b";
          const colorGround = "#3b82f6"; // Blue
          const colorRecorded = "#16a34a"; // Green
          const frameColor = isDark ? "#60a5fa" : "#2563eb";

          const w = canvas.width;
          const h = canvas.height;

          ctx.clearRect(0, 0, w, h);

          // Top panel: Mechanical schematic (y: 0 to 125)
          const topH = 120;
          const botTop = 135;
          const botH = h - botTop;

          // Draw top card background
          ctx.fillStyle = bgCard;
          ctx.beginPath();
          ctx.roundRect(0, 0, w, topH, 12);
          ctx.fill();
          ctx.strokeStyle = borderCard;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Physical parameters for top schematic
          const scalePx = 36; // Maps 1 unit of displacement to pixels
          const uPx = sim.u * scalePx; // Bedrock displacement in pixels
          const xRelPx = sim.x * scalePx; // Relative mass displacement from frame

          const neutralMassX = w * 0.47;
          const massW = 54;
          const massH = 40;
          const massCenterY = 56;
          const massCenterX = neutralMassX + uPx + xRelPx;

          // Bedrock wall and floor position
          const frameLeft = Math.max(16, 40 + uPx);
          const frameFloorY = 100;
          const frameRight = Math.min(w - 20, w * 0.72 + uPx);

          // Bedrock Frame Wall and Hatching
          ctx.strokeStyle = frameColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(frameLeft, 24);
          ctx.lineTo(frameLeft, frameFloorY);
          ctx.lineTo(frameRight + 40, frameFloorY);
          ctx.stroke();

          // Bedrock floor hatching
          ctx.strokeStyle = frameColor;
          ctx.lineWidth = 1.2;
          for (let hx = frameLeft; hx <= frameRight + 35; hx += 12) {
            ctx.beginPath();
            ctx.moveTo(hx, frameFloorY);
            ctx.lineTo(hx - 8, frameFloorY + 10);
            ctx.stroke();
          }

          // Inertial space reference line (dashed vertical line)
          ctx.strokeStyle = isDark ? "#475569" : "#cbd5e1";
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(neutralMassX, 18);
          ctx.lineTo(neutralMassX, frameFloorY);
          ctx.stroke();
          ctx.setLineDash([]);

          // Spring connection (upper)
          ctx.strokeStyle = isDark ? "#94a3b8" : "#64748b";
          ctx.lineWidth = 1.75;
          drawSpring(
            ctx,
            frameLeft,
            massCenterY - 10,
            massCenterX - massW * 0.5,
            massCenterY - 10,
            7,
            6
          );

          // Dashpot connection (lower)
          drawDashpot(
            ctx,
            frameLeft,
            massCenterY + 10,
            massCenterX - massW * 0.5,
            massCenterY + 10
          );

          // Inertial Mass block
          ctx.fillStyle = isDark ? "#1e293b" : "#f8fafc";
          ctx.strokeStyle = textPrimary;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(
            massCenterX - massW * 0.5,
            massCenterY - massH * 0.5,
            massW,
            massH,
            8
          );
          ctx.fill();
          ctx.stroke();

          // Mass label 'm'
          ctx.fillStyle = textPrimary;
          ctx.font = "bold 14px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("m", massCenterX, massCenterY);

          // Stylus arm from mass to bedrock frame sensor (-x(t) readout)
          ctx.strokeStyle = colorRecorded;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(massCenterX + massW * 0.5, massCenterY);
          ctx.lineTo(frameRight, massCenterY);
          ctx.stroke();

          // Needle sensor tip
          ctx.fillStyle = colorRecorded;
          ctx.beginPath();
          ctx.arc(frameRight, massCenterY, 4, 0, Math.PI * 2);
          ctx.fill();

          // Top schematic annotations
          ctx.fillStyle = textSecondary;
          ctx.font = "11px sans-serif";
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText("Bedrock Frame u(t)", 12, 10);

          ctx.textAlign = "right";
          ctx.fillText("Inertial Space Reference", w - 12, 10);

          // --- BOTTOM PANEL: TIME-SERIES SYNCHRONIZED WAVEFORM PLOT ---
          ctx.fillStyle = bgCard;
          ctx.beginPath();
          ctx.roundRect(0, botTop, w, botH, 12);
          ctx.fill();
          ctx.strokeStyle = borderCard;
          ctx.lineWidth = 1;
          ctx.stroke();

          const padL = 46;
          const padR = 16;
          const padT = botTop + 16;
          const padB = h - 22;
          const plotW = Math.max(10, w - padL - padR);
          const plotH = Math.max(10, padB - padT);
          const midY = padT + plotH * 0.5;
          const ampScale = plotH * 0.36; // 1 unit displacement maps to 36% of plot height

          // Grid lines (+1.0, 0.0, -1.0)
          ctx.strokeStyle = dividerColor;
          ctx.lineWidth = 1;
          [-1, 0, 1].forEach((level) => {
            const gy = midY - level * ampScale;
            ctx.beginPath();
            ctx.moveTo(padL, gy);
            ctx.lineTo(w - padR, gy);
            ctx.stroke();
          });

          // Y-axis tick labels
          ctx.fillStyle = textSecondary;
          ctx.font = "11px monospace";
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          ctx.fillText("+1.0", padL - 8, midY - ampScale);
          ctx.fillText("0.0", padL - 8, midY);
          ctx.fillText("-1.0", padL - 8, midY + ampScale);

          // X-axis time labels (-6s to Now)
          ctx.textBaseline = "top";
          ctx.textAlign = "left";
          ctx.fillText("-6.0s", padL, padB + 5);
          ctx.textAlign = "center";
          ctx.fillText("-3.0s", padL + plotW * 0.5, padB + 5);
          ctx.textAlign = "right";
          ctx.fillText("t (now)", w - padR, padB + 5);

          // Clip waveforms strictly to plot area
          ctx.save();
          ctx.beginPath();
          ctx.rect(padL, padT - 4, plotW, plotH + 8);
          ctx.clip();

          const tNow = sim.t;
          const tStart = tNow - WINDOW_SEC;

          if (sim.history.length > 1) {
            // 1. Draw Ground Displacement u(t) in blue
            ctx.strokeStyle = colorGround;
            ctx.lineWidth = 2;
            ctx.beginPath();
            let started = false;
            for (let i = 0; i < sim.history.length; i++) {
              const pt = sim.history[i];
              if (pt.t < tStart - 0.05) continue;
              const px = padL + ((pt.t - tStart) / WINDOW_SEC) * plotW;
              const py = midY - pt.u * ampScale;
              if (!started) {
                ctx.moveTo(px, py);
                started = true;
              } else {
                ctx.lineTo(px, py);
              }
            }
            ctx.stroke();

            // 2. Draw Recorded Seismogram -x(t) in green
            ctx.strokeStyle = colorRecorded;
            ctx.lineWidth = 2.25;
            ctx.beginPath();
            started = false;
            for (let i = 0; i < sim.history.length; i++) {
              const pt = sim.history[i];
              if (pt.t < tStart - 0.05) continue;
              const px = padL + ((pt.t - tStart) / WINDOW_SEC) * plotW;
              const py = midY - pt.negX * ampScale;
              if (!started) {
                ctx.moveTo(px, py);
                started = true;
              } else {
                ctx.lineTo(px, py);
              }
            }
            ctx.stroke();

            // Live leading edge dots
            const lastPt = sim.history[sim.history.length - 1];
            const nowX = padL + plotW;
            ctx.fillStyle = colorGround;
            ctx.beginPath();
            ctx.arc(nowX, midY - lastPt.u * ampScale, 3.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = colorRecorded;
            ctx.beginPath();
            ctx.arc(nowX, midY - lastPt.negX * ampScale, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [rk4Step, evalGroundKinematics]);

  // Dynamic Regime Label
  const getRegimeLabel = (z: number) => {
    if (z < 0.35) return `Underdamped Ringing (ζ = ${z.toFixed(2)})`;
    if (z < 0.62) return `Lightly Damped (ζ = ${z.toFixed(2)})`;
    if (z <= 0.82) return `Optimal Flat Band (ζ = ${z.toFixed(2)})`;
    if (z <= 1.05) return `Critically Damped (ζ = ${z.toFixed(2)})`;
    return `Overdamped Sluggish (ζ = ${z.toFixed(2)})`;
  };

  // Dynamic Sensor Mode
  const getSensorMode = (freq: number) => {
    if (freq <= 0.8) return "Displacement Sensor (f ≫ f₀)";
    if (freq >= 2.8) return "Accelerometer Regime (f ≪ f₀)";
    return "Near-Resonance Band (f ≈ f₀)";
  };

  // Steady-state Transfer Function Gain |H(2 Hz)| = r^2 / sqrt((1 - r^2)^2 + (2*zeta*r)^2)
  const r = F_WAVE / f0;
  const denom = Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * zeta * r, 2));
  const gain = (r * r) / Math.max(denom, 1e-6);

  return (
    <div className="not-prose my-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      {/* Header Row */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Inertial Seismometer Response
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Compare true bedrock motion u(t) against recorded inertial mass displacement −x(t) integrated via 4th-order Runge-Kutta.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-md border border-blue-200/80 bg-blue-100/60 px-2.5 py-1 font-mono text-xs font-semibold text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300">
            ẍ + 2ζω₀ẋ + ω₀²x = −ü(t)
          </span>
        </div>
      </div>

      {/* Legend & Regime Badge */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-2 w-5 rounded-full bg-blue-500"></span>
            <span>Ground Displacement u(t)</span>
          </div>
          <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-2 w-5 rounded-full bg-emerald-600"></span>
            <span>Recorded Seismogram −x(t)</span>
          </div>
        </div>
        <span className="rounded-full bg-slate-200 px-3 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
          {getRegimeLabel(zeta)}
        </span>
      </div>

      {/* Simulation Viewport Canvas */}
      <div className="relative mb-5 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-950">
        <canvas
          ref={canvasRef}
          width={640}
          height={320}
          className="w-full h-auto block select-none"
        />
      </div>

      {/* Controls Deck */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Damping Ratio Slider */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Damping Ratio (ζ)
            </label>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-900 dark:bg-slate-800 dark:text-slate-100">
              {zeta.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={0.05}
            max={1.5}
            step={0.01}
            value={zeta}
            onChange={(e) => setZeta(parseFloat(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
            <span>0.05 Underdamped</span>
            <span>0.71 Critical</span>
            <span>1.50 Overdamped</span>
          </div>
        </div>

        {/* Natural Frequency Slider */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Natural Frequency (f₀)
            </label>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-900 dark:bg-slate-800 dark:text-slate-100">
              {f0.toFixed(2)} Hz
            </span>
          </div>
          <input
            type="range"
            min={0.2}
            max={5.0}
            step={0.05}
            value={f0}
            onChange={(e) => setF0(parseFloat(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
            <span>0.20 Hz Broadband</span>
            <span>2.0 Hz Wave</span>
            <span>5.00 Hz Short-Period</span>
          </div>
        </div>
      </div>

      {/* Action and Readouts Bar */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <Activity className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Gain |H(2 Hz)|:</span>
            <strong className="font-mono text-slate-900 dark:text-slate-100">
              {gain.toFixed(2)}×
            </strong>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <Waves className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Mode:</span>
            <strong className="text-slate-900 dark:text-slate-100">
              {getSensorMode(f0)}
            </strong>
          </div>
        </div>

        <button
          type="button"
          onClick={triggerSeismicPulse}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-98 dark:bg-blue-500 dark:hover:bg-blue-600 cursor-pointer"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>Trigger Seismic Pulse</span>
        </button>
      </div>
    </div>
  );
}
