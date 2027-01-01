"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";

export type QuadraticExplorerMode = "anatomy" | "vertex-form" | "discriminant";

interface QuadraticExplorerSimProps {
  mode?: QuadraticExplorerMode;
}

function safeNum(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function sliderBg(val: number, min: number, max: number): string {
  const pct = clamp(((val - min) / (max - min)) * 100, 0, 100);
  return `linear-gradient(to right, #0f766e 0%, #0f766e ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)`;
}

function RangeControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
      <label className="w-44 text-[13px] text-[#373a3c] dark:text-slate-200 font-medium shrink-0">
        {label}
      </label>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          if (Number.isFinite(parsed)) onChange(clamp(parsed, min, max));
        }}
        className="w-20 rounded border border-[#cbd5e1] dark:border-neutral-700 bg-white dark:bg-neutral-900 px-2 py-1 text-xs font-mono text-[#373a3c] dark:text-slate-100 tabular-nums focus:outline-none focus:border-[#2563eb]"
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          WebkitAppearance: "none",
          appearance: "none",
          height: "6px",
          borderRadius: "9999px",
          background: sliderBg(value, min, max),
          outline: "none",
        }}
        className="flex-1 min-w-[140px] cursor-pointer accent-[#0f766e]"
      />
    </div>
  );
}

type PlotMarker = {
  x: number;
  y: number;
  label: string;
  color: string;
  dy?: number;
};

type PlotCurve = {
  fn: (x: number) => number;
  color: string;
  width?: number;
  dashed?: boolean;
};

function niceTickStep(span: number, targetCount: number): number {
  const safeSpan = Math.max(span, 1e-6);
  const raw = safeSpan / Math.max(targetCount, 1);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const factor = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  return factor * mag;
}

function formatTickVal(n: number): string {
  if (Math.abs(n) < 1e-9) return "0";
  return Number(n.toFixed(3)).toString();
}

function CleanPlotSVG({
  xDomain,
  yDomain,
  curves,
  symmetryX,
  markers,
  height = 380,
}: {
  xDomain: [number, number];
  yDomain: [number, number];
  xStep?: number;
  yStep?: number;
  curves: PlotCurve[];
  symmetryX?: number;
  markers: PlotMarker[];
  height?: number;
}) {
  const width = 760;
  const padL = 46;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const [baseXMin, baseXMax] = xDomain;
  const [baseYMin, baseYMax] = yDomain;
  const baseCx = (baseXMin + baseXMax) / 2;
  const baseCy = (baseYMin + baseYMax) / 2;
  const baseHalfW = (baseXMax - baseXMin) / 2 || 1;
  const baseHalfH = (baseYMax - baseYMin) / 2 || 1;

  const [view, setView] = useState({ zoom: 1, panX: 0, panY: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [hoverPt, setHoverPt] = useState<{ x: number; y: number } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const cx = baseCx + view.panX;
  const cy = baseCy + view.panY;
  const halfW = baseHalfW / view.zoom;
  const halfH = baseHalfH / view.zoom;
  const xMin = cx - halfW;
  const xMax = cx + halfW;
  const yMin = cy - halfH;
  const yMax = cy + halfH;
  const xSpan = xMax - xMin || 1;
  const ySpan = yMax - yMin || 1;

  const toX = (x: number) => padL + ((safeNum(x) - xMin) / xSpan) * plotW;
  const toY = (y: number) => padT + ((yMax - safeNum(y)) / ySpan) * plotH;

  // Non-passive wheel listener on SVG canvas so scrolling zooms smoothly around cursor
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const svgX = ((e.clientX - rect.left) / rect.width) * width;
      const svgY = ((e.clientY - rect.top) / rect.height) * height;
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;

      setView((prev) => {
        const nextZoom = clamp(prev.zoom * factor, 0.15, 25);
        const oldCx = baseCx + prev.panX;
        const oldCy = baseCy + prev.panY;
        const oldHalfW = baseHalfW / prev.zoom;
        const oldHalfH = baseHalfH / prev.zoom;
        const mx = oldCx - oldHalfW + ((svgX - padL) / plotW) * (2 * oldHalfW);
        const my = oldCy + oldHalfH - ((svgY - padT) / plotH) * (2 * oldHalfH);
        const ratio = prev.zoom / nextZoom;
        const newCx = mx - (mx - oldCx) * ratio;
        const newCy = my - (my - oldCy) * ratio;
        return {
          zoom: nextZoom,
          panX: newCx - baseCx,
          panY: newCy - baseCy,
        };
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [baseCx, baseCy, baseHalfW, baseHalfH, height, plotH, plotW, width]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: view.panX,
      panY: view.panY,
    };
    setIsDragging(true);
    setHoverPt(null);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    if (dragRef.current) {
      const { clientX, clientY, panX: startPanX, panY: startPanY } = dragRef.current;
      const dxPx = e.clientX - clientX;
      const dyPx = e.clientY - clientY;
      const dxSvg = (dxPx / rect.width) * width;
      const dySvg = (dyPx / rect.height) * height;
      const dxMath = (dxSvg / plotW) * xSpan;
      const dyMath = (dySvg / plotH) * ySpan;
      setView((prev) => ({
        ...prev,
        panX: startPanX - dxMath,
        panY: startPanY + dyMath,
      }));
      return;
    }

    const svgX = ((e.clientX - rect.left) / rect.width) * width;
    const svgY = ((e.clientY - rect.top) / rect.height) * height;
    if (svgX < padL || svgX > padL + plotW || svgY < padT || svgY > padT + plotH) {
      setHoverPt(null);
      return;
    }
    const mx = xMin + ((svgX - padL) / plotW) * xSpan;
    const my = yMax - ((svgY - padT) / plotH) * ySpan;
    setHoverPt({ x: mx, y: my });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }
    dragRef.current = null;
    setIsDragging(false);
  };

  const effXStep = useMemo(() => niceTickStep(xSpan, 9), [xSpan]);
  const effYStep = useMemo(() => niceTickStep(ySpan, 7), [ySpan]);

  const xTicks = useMemo(() => {
    const arr: number[] = [];
    const start = Math.ceil(xMin / effXStep) * effXStep;
    for (let v = start; v <= xMax + 1e-9; v += effXStep) {
      arr.push(Number(v.toFixed(4)));
    }
    return arr;
  }, [xMin, xMax, effXStep]);

  const yTicks = useMemo(() => {
    const arr: number[] = [];
    const start = Math.ceil(yMin / effYStep) * effYStep;
    for (let v = start; v <= yMax + 1e-9; v += effYStep) {
      arr.push(Number(v.toFixed(4)));
    }
    return arr;
  }, [yMin, yMax, effYStep]);

  const paths = useMemo(() => {
    const steps = 340;
    const dx = xSpan / steps;
    return curves.map((curve) => {
      const segs: string[] = [];
      let seg: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const x = xMin + i * dx;
        const y = curve.fn(x);
        const valid =
          Number.isFinite(y) &&
          y >= yMin - ySpan * 0.45 &&
          y <= yMax + ySpan * 0.45;
        if (!valid) {
          if (seg.length > 1) segs.push(seg.join(" "));
          seg = [];
        } else {
          seg.push(
            `${seg.length === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`,
          );
        }
      }
      if (seg.length > 1) segs.push(seg.join(" "));
      return segs.join(" ");
    });
  }, [curves, xMin, xSpan, yMin, yMax, ySpan]);

  const axisY0 = toY(0);
  const axisX0 = toX(0);
  const reactId = useId();
  const clipId = `quad-clip-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const isModified = view.zoom !== 1 || view.panX !== 0 || view.panY !== 0;

  return (
    <div className="w-full bg-white dark:bg-[#0f1115] rounded-lg border border-[#e2e8f0] dark:border-neutral-800 overflow-hidden">
      {/* Canvas Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#f8fafc] dark:bg-neutral-900 border-b border-[#e2e8f0] dark:border-neutral-800 text-[11px]">
        <span className="text-[#64748b] dark:text-slate-400 font-medium flex items-center gap-2">
          <span>Drag canvas to pan · Scroll to zoom</span>
          {hoverPt && !isDragging ? (
            <span className="font-mono text-[#2563eb] dark:text-sky-400 font-semibold">
              ({hoverPt.x.toFixed(2)}, {hoverPt.y.toFixed(2)})
            </span>
          ) : null}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setView((v) => ({ ...v, zoom: clamp(v.zoom * 1.25, 0.15, 25) }))}
            className="px-2 py-0.5 font-semibold rounded border border-[#cbd5e1] dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[#373a3c] dark:text-slate-200 hover:bg-[#e9f2fc] cursor-pointer"
            title="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setView((v) => ({ ...v, zoom: clamp(v.zoom / 1.25, 0.15, 25) }))}
            className="px-2 py-0.5 font-semibold rounded border border-[#cbd5e1] dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[#373a3c] dark:text-slate-200 hover:bg-[#e9f2fc] cursor-pointer"
            title="Zoom out"
          >
            −
          </button>
          {isModified ? (
            <button
              type="button"
              onClick={() => setView({ zoom: 1, panX: 0, panY: 0 })}
              className="px-2 py-0.5 font-medium rounded border border-[#cbd5e1] dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[#2563eb] hover:bg-[#e9f2fc] cursor-pointer"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>

      <div className="p-2">
        <svg
          data-simulation-preview
          role="img"
          aria-label="Interactive coordinate graph"
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className={`w-full h-auto block select-none touch-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            if (!dragRef.current) setHoverPt(null);
          }}
          onDoubleClick={() => setView({ zoom: 1, panX: 0, panY: 0 })}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={padL} y={padT} width={plotW} height={plotH} />
            </clipPath>
          </defs>

          {/* Grid */}
          {xTicks.map((t) => {
            const px = toX(t);
            return (
              <g key={`xt-${t}`}>
                <line
                  x1={px}
                  y1={padT}
                  x2={px}
                  y2={padT + plotH}
                  stroke="var(--sim-grid-line, #e2e8f0)"
                  strokeWidth={1}
                />
                <text
                  x={px}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize="10.5"
                  className="max-sm:text-[17px]"
                  fill="var(--sim-plot-label, #475569)"
                  fontFamily="system-ui, sans-serif"
                >
                  {formatTickVal(t)}
                </text>
              </g>
            );
          })}
          {yTicks.map((t) => {
            const py = toY(t);
            return (
              <g key={`yt-${t}`}>
                <line
                  x1={padL}
                  y1={py}
                  x2={padL + plotW}
                  y2={py}
                  stroke="var(--sim-grid-line, #e2e8f0)"
                  strokeWidth={1}
                />
                <text
                  x={padL - 7}
                  y={py + 3.5}
                  textAnchor="end"
                  fontSize="10.5"
                  className="max-sm:text-[17px]"
                  fill="var(--sim-plot-label, #475569)"
                  fontFamily="system-ui, sans-serif"
                >
                  {formatTickVal(t)}
                </text>
              </g>
            );
          })}

          {/* Axis labels */}
          <text
            x={padL - 4}
            y={padT - 7}
            fontSize="10.5"
            fill="var(--sim-plot-label, #475569)"
            fontFamily="system-ui, sans-serif"
          >
            ↑ y axis
          </text>
          <text
            x={width - padR}
            y={height - 1}
            textAnchor="end"
            fontSize="10.5"
            fill="var(--sim-plot-label, #475569)"
            fontFamily="system-ui, sans-serif"
          >
            x axis →
          </text>

          {/* Origin axes */}
          {yMin <= 0 && yMax >= 0 && (
            <line
              x1={padL}
              y1={axisY0}
              x2={padL + plotW}
              y2={axisY0}
              stroke="var(--sim-axis-line, #64748b)"
              strokeWidth={1.6}
            />
          )}
          {xMin <= 0 && xMax >= 0 && (
            <line
              x1={axisX0}
              y1={padT}
              x2={axisX0}
              y2={padT + plotH}
              stroke="var(--sim-axis-line, #64748b)"
              strokeWidth={1.6}
            />
          )}

          {/* Clipped curves & markers */}
          <g clipPath={`url(#${clipId})`}>
            {typeof symmetryX === "number" &&
              Number.isFinite(symmetryX) &&
              symmetryX >= xMin &&
              symmetryX <= xMax && (
                <line
                  x1={toX(symmetryX)}
                  y1={padT}
                  x2={toX(symmetryX)}
                  y2={padT + plotH}
                  stroke="#16a34a"
                  strokeWidth={2}
                  strokeDasharray="6 6"
                />
              )}

            {paths.map((d, idx) =>
              d ? (
                <path
                  key={`c-${idx}`}
                  d={d}
                  fill="none"
                  stroke={curves[idx].color}
                  strokeWidth={curves[idx].width ?? 3}
                  strokeDasharray={curves[idx].dashed ? "5 5" : undefined}
                  strokeLinecap="round"
                />
              ) : null,
            )}

            {markers.map((m, idx) => {
              if (!Number.isFinite(m.x) || !Number.isFinite(m.y)) return null;
              if (m.x < xMin || m.x > xMax || m.y < yMin || m.y > yMax) return null;
              const px = toX(m.x);
              const py = toY(m.y);
              const dy = m.dy ?? -12;
              const clampedTextY = clamp(py + dy, padT + 14, padT + plotH - 6);
              const anchor =
                px < padL + 75
                  ? "start"
                  : px > padL + plotW - 75
                    ? "end"
                    : "middle";
              return (
                <g key={`m-${idx}`}>
                  <circle
                    cx={px}
                    cy={py}
                    r={5.5}
                    fill={m.color}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                  <text
                    x={px}
                    y={clampedTextY}
                    textAnchor={anchor}
                    fontSize="11.5"
                    fontWeight="700"
                    fill={m.color}
                    fontFamily="system-ui, sans-serif"
                    style={{ paintOrder: "stroke", stroke: "#ffffff", strokeWidth: 3, strokeLinejoin: "round" }}
                  >
                    {m.label}
                  </text>
                </g>
              );
            })}

            {/* Hover crosshair */}
            {hoverPt && !isDragging ? (
              <g opacity={0.55}>
                <line
                  x1={toX(hoverPt.x)}
                  y1={padT}
                  x2={toX(hoverPt.x)}
                  y2={padT + plotH}
                  stroke="#64748b"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <line
                  x1={padL}
                  y1={toY(hoverPt.y)}
                  x2={padL + plotW}
                  y2={toY(hoverPt.y)}
                  stroke="#64748b"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
              </g>
            ) : null}
          </g>

          {/* Plot border */}
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={plotH}
            fill="none"
            stroke="var(--sim-plot-frame, #cbd5e1)"
            strokeWidth={1}
          />
        </svg>
      </div>
    </div>
  );
}

export default function QuadraticExplorerSim({
  mode = "anatomy",
}: QuadraticExplorerSimProps) {
  // Mode 1: Anatomy of a Parabola (a, b, c)
  const [aStd, setAStd] = useState(1);
  const [bStd, setBStd] = useState(-4);
  const [cStd, setCStd] = useState(3);

  // Mode 2: Vertex Form (a, h, k)
  const [aVtx, setAVtx] = useState(1);
  const [hVtx, setHVtx] = useState(2);
  const [kVtx, setKVtx] = useState(-3);

  // Mode 3: Discriminant (shift c)
  const [cDisc, setCDisc] = useState(-3);

  if (mode === "vertex-form") {
    const effA = aVtx === 0 ? 0.001 : aVtx;
    const eqStr = `y = ${effA.toFixed(1)}(x ${hVtx >= 0 ? `- ${hVtx.toFixed(1)}` : `+ ${Math.abs(hVtx).toFixed(1)}`})² ${kVtx >= 0 ? `+ ${kVtx.toFixed(1)}` : `- ${Math.abs(kVtx).toFixed(1)}`}`;

    return (
      <div className="not-prose my-5 w-full max-w-[780px] space-y-3 font-sans">
        <div className="space-y-2">
          <RangeControl
            label="a (stretch / flip)"
            value={aVtx}
            min={-3}
            max={3}
            step={0.2}
            onChange={setAVtx}
          />
          <RangeControl
            label="h (horizontal shift)"
            value={hVtx}
            min={-6}
            max={6}
            step={0.5}
            onChange={setHVtx}
          />
          <RangeControl
            label="k (vertical shift)"
            value={kVtx}
            min={-8}
            max={8}
            step={0.5}
            onChange={setKVtx}
          />
        </div>

        <div className="rounded-lg border border-[#bfdbfe] bg-[#eff6ff] dark:bg-sky-950/30 dark:border-sky-800 px-4 py-2.5 text-sm text-[#1e293b] dark:text-slate-100">
          <strong>Vertex Form:</strong>{" "}
          <span className="font-bold text-[#1d4ed8] dark:text-sky-400">
            {eqStr}
          </span>
        </div>

        <CleanPlotSVG
          xDomain={[-8, 8]}
          yDomain={[-10, 14]}
          xStep={2}
          yStep={2}
          symmetryX={hVtx}
          curves={[
            { fn: (x) => x * x, color: "#94a3b8", width: 1.5, dashed: true },
            {
              fn: (x) => effA * Math.pow(x - hVtx, 2) + kVtx,
              color: "#2563eb",
              width: 3,
            },
          ]}
          markers={[
            {
              x: hVtx,
              y: kVtx,
              label: `Vertex (${hVtx.toFixed(1)}, ${kVtx.toFixed(1)})`,
              color: "#e11d48",
              dy: effA >= 0 ? -13 : 16,
            },
          ]}
        />
      </div>
    );
  }

  if (mode === "discriminant") {
    const aD = 1;
    const bD = 2;
    const dVal = bD * bD - 4 * aD * cDisc;
    const hD = -bD / (2 * aD);

    const isPos = dVal > 0.0001;
    const isZero = Math.abs(dVal) <= 0.0001;

    const markers: PlotMarker[] = [];
    if (isPos) {
      const r1 = (-bD + Math.sqrt(dVal)) / (2 * aD);
      const r2 = (-bD - Math.sqrt(dVal)) / (2 * aD);
      markers.push(
        { x: r1, y: 0, label: `x₁ = ${r1.toFixed(2)}`, color: "#16a34a", dy: -13 },
        { x: r2, y: 0, label: `x₂ = ${r2.toFixed(2)}`, color: "#16a34a", dy: -13 },
      );
    } else if (isZero) {
      markers.push({
        x: hD,
        y: 0,
        label: `Repeated Root x = ${hD.toFixed(2)}`,
        color: "#ca8a04",
        dy: -13,
      });
    }

    const boxClass = isPos
      ? "bg-[#f0fdf4] border-[#86efac] text-[#15803d]"
      : isZero
        ? "bg-[#fefce8] border-[#fde047] text-[#a16207]"
        : "bg-[#fef2f2] border-[#fca5a5] text-[#b91c1c]";

    const curveColor = isPos ? "#16a34a" : isZero ? "#ca8a04" : "#dc2626";

    return (
      <div className="not-prose my-5 w-full max-w-[780px] space-y-3 font-sans">
        <RangeControl
          label="Shift c (affects Δ)"
          value={cDisc}
          min={-6}
          max={6}
          step={0.25}
          onChange={setCDisc}
        />

        <div className={`rounded-lg border-2 px-4 py-3 ${boxClass}`}>
          <div className="text-base font-bold tabular-nums">
            Δ = b² - 4ac = ({bD})² - 4(1)({cDisc.toFixed(2)}) = {dVal.toFixed(2)}
          </div>
          <div className="mt-1 text-xs sm:text-sm font-medium text-[#373a3c]">
            {isPos
              ? "Two Distinct Real Roots (Parabola intersects x-axis at 2 points)"
              : isZero
                ? "Exactly One Real Double Root (Parabola vertex touches x-axis)"
                : "Zero Real Roots (Parabola misses the x-axis — 2 complex roots)"}
          </div>
        </div>

        <CleanPlotSVG
          xDomain={[-6, 4]}
          yDomain={[-6, 8]}
          xStep={1}
          yStep={2}
          height={350}
          curves={[
            { fn: (x) => aD * x * x + bD * x + cDisc, color: curveColor, width: 3 },
          ]}
          markers={markers}
        />
      </div>
    );
  }

  // Default: "anatomy"
  const effA = aStd === 0 ? 0.001 : aStd;
  const hStd = -bStd / (2 * effA);
  const kStd = effA * hStd * hStd + bStd * hStd + cStd;
  const discStd = bStd * bStd - 4 * effA * cStd;

  const rootMarkers: PlotMarker[] = [];
  if (discStd > 0.0001) {
    const r1 = (-bStd + Math.sqrt(discStd)) / (2 * effA);
    const r2 = (-bStd - Math.sqrt(discStd)) / (2 * effA);
    rootMarkers.push(
      { x: r1, y: 0, label: `Root (${r1.toFixed(2)}, 0)`, color: "#dc2626", dy: effA > 0 ? -13 : 16 },
      { x: r2, y: 0, label: `Root (${r2.toFixed(2)}, 0)`, color: "#dc2626", dy: effA > 0 ? -13 : 16 },
    );
  } else if (Math.abs(discStd) <= 0.0001) {
    const r0 = -bStd / (2 * effA);
    rootMarkers.push({
      x: r0,
      y: 0,
      label: `Double Root (${r0.toFixed(2)}, 0)`,
      color: "#dc2626",
      dy: -13,
    });
  }

  const markers: PlotMarker[] = [
    {
      x: hStd,
      y: kStd,
      label: `Vertex (${hStd.toFixed(2)}, ${kStd.toFixed(2)})`,
      color: "#2563eb",
      dy: effA > 0 ? 18 : -13,
    },
    {
      x: 0,
      y: cStd,
      label: `y-intercept (0, ${cStd.toFixed(2)})`,
      color: "#9333ea",
      dy: -12,
    },
    ...rootMarkers,
  ];

  const eqLabel = `y = ${effA.toFixed(1)}x² ${bStd >= 0 ? `+ ${bStd.toFixed(1)}` : `- ${Math.abs(bStd).toFixed(1)}`}x ${cStd >= 0 ? `+ ${cStd.toFixed(1)}` : `- ${Math.abs(cStd).toFixed(1)}`}`;

  return (
    <div className="not-prose my-5 w-full max-w-[780px] space-y-3 font-sans">
      <div className="space-y-2">
        <RangeControl
          label="Coefficient a (curvature)"
          value={aStd}
          min={-4}
          max={4}
          step={0.1}
          onChange={setAStd}
        />
        <RangeControl
          label="Coefficient b (tilt/shift)"
          value={bStd}
          min={-8}
          max={8}
          step={0.5}
          onChange={setBStd}
        />
        <RangeControl
          label="Coefficient c (y-intercept)"
          value={cStd}
          min={-8}
          max={8}
          step={0.5}
          onChange={setCStd}
        />
      </div>

      <div className="rounded-lg border border-[#cbd5e1] bg-[#f8fafc] dark:bg-neutral-900 dark:border-neutral-800 px-4 py-3 text-[13px] text-[#373a3c] dark:text-slate-200">
        <div className="flex flex-wrap gap-x-6 gap-y-1.5 justify-between items-center">
          <div>
            <strong>Active Equation:</strong>{" "}
            <span className="text-[#2563eb] font-semibold tabular-nums">
              {eqLabel}
            </span>
          </div>
          <div className="tabular-nums">
            <strong>Vertex:</strong> ({hStd.toFixed(2)}, {kStd.toFixed(2)}) [
            {effA > 0 ? "Minimum" : "Maximum"}]
          </div>
          <div className="tabular-nums">
            <strong>Axis of Symmetry:</strong> x = {hStd.toFixed(2)}
          </div>
          <div className="tabular-nums">
            <strong>Discriminant (Δ):</strong>{" "}
            <span
              className="font-semibold"
              style={{
                color:
                  discStd > 0.0001
                    ? "#16a34a"
                    : Math.abs(discStd) <= 0.0001
                      ? "#ca8a04"
                      : "#dc2626",
              }}
            >
              {discStd.toFixed(2)}
            </span>{" "}
            (
            {discStd > 0.0001
              ? "2 real roots"
              : Math.abs(discStd) <= 0.0001
                ? "1 real double root"
                : "0 real roots"}
            )
          </div>
        </div>
      </div>

      <CleanPlotSVG
        xDomain={[-9, 9]}
        yDomain={[-12, 16]}
        xStep={2}
        yStep={2}
        symmetryX={hStd}
        curves={[
          {
            fn: (x) => effA * x * x + bStd * x + cStd,
            color: "#2563eb",
            width: 3,
          },
        ]}
        markers={markers}
      />
    </div>
  );
}
