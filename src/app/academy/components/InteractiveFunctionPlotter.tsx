"use client";

import { memo, useEffect, useId, useMemo, useRef, useState } from "react";

type CurveSpec = {
  expr: string;
  label: string;
  color: string;
  dashed?: boolean;
};

type PointSpec = {
  x: number;
  y: number;
  label?: string;
  color?: string;
};

export type InteractiveFunctionPlotterProps = {
  expr: string;
  labels?: string;
  title?: string;
  xmin?: number;
  xmax?: number;
  ymin?: number;
  ymax?: number;
  points?: string;
  xsym?: number;
  color?: string;
  stableLegend?: boolean;
};

const CURVE_COLORS = ["#0f766e", "#2563eb", "#be123c", "#d97706", "#7c3aed"];

// Safe recursive-descent math expression evaluator for plotting f(x)
function compileMathExpr(raw: string): (x: number) => number {
  const s = raw
    .replace(/\s+/g, "")
    .replace(/−/g, "-")
    .replace(/\*\*/g, "^");

  let pos = 0;

  function peek(): string {
    return s[pos] ?? "";
  }

  function consume(): string {
    return s[pos++] ?? "";
  }

  function parseExpression(xVal: number): number {
    let val = parseTerm(xVal);
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const rhs = parseTerm(xVal);
      val = op === "+" ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseTerm(xVal: number): number {
    let val = parseUnary(xVal);
    while (true) {
      const ch = peek();
      if (ch === "*" || ch === "/") {
        consume();
        const rhs = parseUnary(xVal);
        val = ch === "*" ? val * rhs : val / rhs;
      } else if (
        ch === "(" ||
        ch === "x" ||
        ch === "t" ||
        /[a-zA-Z]/.test(ch)
      ) {
        // Implicit multiplication like 2x or 2(x-1)
        const rhs = parseUnary(xVal);
        val = val * rhs;
      } else {
        break;
      }
    }
    return val;
  }

  function parseUnary(xVal: number): number {
    if (peek() === "-") {
      consume();
      return -parseUnary(xVal);
    }
    if (peek() === "+") {
      consume();
      return parseUnary(xVal);
    }
    return parsePower(xVal);
  }

  function parsePower(xVal: number): number {
    const base = parsePrimary(xVal);
    if (peek() === "^") {
      consume();
      const exp = parseUnary(xVal);
      return Math.pow(base, exp);
    }
    return base;
  }

  function parsePrimary(xVal: number): number {
    const ch = peek();
    if (ch === "(") {
      consume();
      const val = parseExpression(xVal);
      if (peek() === ")") consume();
      return val;
    }

    if (ch === "|") {
      consume();
      const val = parseExpression(xVal);
      if (peek() === "|") consume();
      return Math.abs(val);
    }

    // Number literal
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (/[0-9.]/.test(peek())) {
        numStr += consume();
      }
      return Number(numStr);
    }

    // Identifier / function / constant
    if (/[a-zA-Z]/.test(ch)) {
      let id = "";
      while (/[a-zA-Z0-9_]/.test(peek())) {
        id += consume();
      }
      const lower = id.toLowerCase();
      if (lower === "x" || lower === "t") return xVal;
      if (lower === "pi") return Math.PI;
      if (lower === "e") return Math.E;

      if (peek() === "(") {
        consume();
        const arg = parseExpression(xVal);
        if (peek() === ")") consume();
        switch (lower) {
          case "sin":
            return Math.sin(arg);
          case "cos":
            return Math.cos(arg);
          case "tan":
            return Math.tan(arg);
          case "sec":
            return 1 / Math.cos(arg);
          case "csc":
          case "csch":
            return lower === "csch" ? 1 / Math.sinh(arg) : 1 / Math.sin(arg);
          case "cot":
            return 1 / Math.tan(arg);
          case "asin":
            return Math.asin(arg);
          case "acos":
            return Math.acos(arg);
          case "atan":
            return Math.atan(arg);
          case "sinh":
            return Math.sinh(arg);
          case "cosh":
            return Math.cosh(arg);
          case "tanh":
            return Math.tanh(arg);
          case "sech":
            return 1 / Math.cosh(arg);
          case "coth":
            return 1 / Math.tanh(arg);
          case "asinh":
            return Math.asinh(arg);
          case "acosh":
            return Math.acosh(arg);
          case "atanh":
            return Math.atanh(arg);
          case "ln":
            return Math.log(arg);
          case "log":
          case "log10":
            return Math.log10(arg);
          case "log2":
            return Math.log2(arg);
          case "log4":
            return Math.log(arg) / Math.log(4);
          case "sqrt":
            return Math.sqrt(arg);
          case "cbrt":
            return Math.cbrt(arg);
          case "abs":
            return Math.abs(arg);
          case "exp":
            return Math.exp(arg);
          default:
            return NaN;
        }
      }
    }

    return NaN;
  }

  return (x: number) => {
    pos = 0;
    try {
      const y = parseExpression(x);
      return Number.isFinite(y) ? y : NaN;
    } catch {
      return NaN;
    }
  };
}

function parsePoints(raw?: string): PointSpec[] {
  if (!raw) return [];
  const out: PointSpec[] = [];
  const parts = raw.split(";").map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    const m = part.match(/^\(\s*([^,]+)\s*,\s*([^)]+)\s*\)(?:\s*:\s*(.+))?$/);
    if (m) {
      const x = Number(m[1]);
      const y = Number(m[2]);
      if (Number.isFinite(x) && Number.isFinite(y)) {
        const rawMeta = m[3]?.trim();
        let label = rawMeta;
        let color: string | undefined;
        if (rawMeta && rawMeta.includes("|")) {
          const [lbl, col] = rawMeta.split("|");
          label = lbl.trim();
          color = col.trim() || undefined;
        }
        out.push({ x, y, label, color });
      }
    }
  }
  return out;
}

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return "undef";
  if (Math.abs(n) < 1e-9) return "0";
  if (Math.abs(n) >= 1000 || (Math.abs(n) > 0 && Math.abs(n) < 0.01)) {
    return n.toExponential(2);
  }
  return Number(n.toFixed(2)).toString();
}

const InteractiveFunctionPlotter = memo(function InteractiveFunctionPlotter({
  expr,
  labels,
  title,
  xmin = -6,
  xmax = 6,
  ymin = -6,
  ymax = 6,
  points,
  xsym,
  color,
  stableLegend = false,
}: InteractiveFunctionPlotterProps) {
  const [view, setView] = useState({ zoom: 1, panX: 0, panY: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const reactId = useId();
  const clipId = `plot-clip-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const width = 680;
  const height = 240;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const baseCx = (xmin + xmax) / 2;
  const baseCy = (ymin + ymax) / 2;
  const baseHalfW = (xmax - xmin) / 2 || 1;
  const baseHalfH = (ymax - ymin) / 2 || 1;

  const cx = baseCx + view.panX;
  const cy = baseCy + view.panY;
  const halfW = baseHalfW / view.zoom;
  const halfH = baseHalfH / view.zoom;
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const y0 = cy - halfH;
  const y1 = cy + halfH;

  const toPxX = (x: number) => padL + ((x - x0) / (x1 - x0)) * plotW;
  const toPxY = (y: number) => padT + ((y1 - y) / (y1 - y0)) * plotH;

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
        const nextZoom = Math.max(0.15, Math.min(25, prev.zoom * factor));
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

  const curves = useMemo(() => {
    const exprList = expr.split(";").map((s) => s.trim()).filter(Boolean);
    const labelList = labels ? labels.split(";").map((s) => s.trim()) : [];
    return exprList.map((e, idx): CurveSpec & { fn: (x: number) => number } => {
      const isSymmetryLine = e === "x" && exprList.length > 1;
      const defaultColor = idx === 0 && color ? color : CURVE_COLORS[idx % CURVE_COLORS.length];
      return {
        expr: e,
        label: labelList[idx] || e,
        color: isSymmetryLine ? "#6c757d" : defaultColor,
        dashed: isSymmetryLine,
        fn: compileMathExpr(e),
      };
    });
  }, [expr, labels, color]);

  const parsedPoints = useMemo(() => parsePoints(points), [points]);

  const paths = useMemo(() => {
    const steps = 260;
    const dx = (x1 - x0) / steps;
    const ySpan = y1 - y0;
    return curves.map((curve) => {
      const segments: string[] = [];
      let currentSeg: string[] = [];
      let prevY: number | null = null;

      for (let i = 0; i <= steps; i++) {
        const x = x0 + i * dx;
        const y = curve.fn(x);
        const outOfBounds =
          !Number.isFinite(y) || y < y0 - ySpan * 0.5 || y > y1 + ySpan * 0.5;
        const discontinuity =
          prevY !== null && Number.isFinite(y) && Math.abs(y - prevY) > ySpan * 0.85;

        if (outOfBounds || discontinuity) {
          if (currentSeg.length > 1) {
            segments.push(currentSeg.join(" "));
          }
          currentSeg = [];
          prevY = Number.isFinite(y) ? y : null;
        } else {
          const px = toPxX(x).toFixed(1);
          const py = toPxY(y).toFixed(1);
          currentSeg.push(`${currentSeg.length === 0 ? "M" : "L"}${px},${py}`);
          prevY = y;
        }
      }
      if (currentSeg.length > 1) {
        segments.push(currentSeg.join(" "));
      }
      return segments.join(" ");
    });
  }, [curves, x0, x1, y0, y1]);

  const xTicks = useMemo(() => {
    const span = x1 - x0;
    const rawStep = span / 6;
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / mag;
    const step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
    const start = Math.ceil(x0 / step) * step;
    const arr: number[] = [];
    for (let v = start; v <= x1 + 1e-9; v += step) {
      arr.push(Number(v.toFixed(6)));
    }
    return arr;
  }, [x0, x1]);

  const yTicks = useMemo(() => {
    const span = y1 - y0;
    const rawStep = span / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / mag;
    const step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
    const start = Math.ceil(y0 / step) * step;
    const arr: number[] = [];
    for (let v = start; v <= y1 + 1e-9; v += step) {
      arr.push(Number(v.toFixed(6)));
    }
    return arr;
  }, [y0, y1]);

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
    setHoverX(null);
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
      const dxMath = (dxSvg / plotW) * (x1 - x0);
      const dyMath = (dySvg / plotH) * (y1 - y0);
      setView((prev) => ({
        ...prev,
        panX: startPanX - dxMath,
        panY: startPanY + dyMath,
      }));
      return;
    }

    const relX = ((e.clientX - rect.left) / rect.width) * width;
    if (relX < padL || relX > width - padR) {
      setHoverX(null);
      return;
    }
    const mathX = x0 + ((relX - padL) / plotW) * (x1 - x0);
    setHoverX(mathX);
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

  const axisX = toPxY(0);
  const axisY = toPxX(0);
  const isModified = view.zoom !== 1 || view.panX !== 0 || view.panY !== 0;

  return (
    <div className="my-3 rounded-[0.375rem] border border-[#e1e1e2] dark:border-neutral-800 bg-[#f8f9fa] dark:bg-[#16181c] overflow-hidden max-w-[740px]">
      <div data-plot-toolbar className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#ffffff] dark:bg-neutral-900 border-b border-[#e1e1e2] dark:border-neutral-800">
        <div data-plot-legend className="flex flex-wrap items-center gap-3 text-[12px]">
          {title ? (
            <span className="font-semibold text-[#373a3c] dark:text-slate-200">
              {title}
            </span>
          ) : null}
          {curves.map((c, i) => (
            <span
              key={`leg-${i}`}
              data-plot-legend-item
              className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[#373a3c] dark:text-slate-300"
            >
              <span
                className="inline-block w-3 h-0.5"
                style={{
                  backgroundColor: c.color,
                  borderTop: c.dashed ? `2px dashed ${c.color}` : undefined,
                }}
              />
              <span>{c.label}</span>
              {stableLegend ? (
                <span data-plot-legend-value className="text-[#6c757d] dark:text-slate-400">
                  {hoverX !== null && !isDragging ? `(${formatNum(hoverX)}, ${formatNum(c.fn(hoverX))})` : "—"}
                </span>
              ) : hoverX !== null && !isDragging ? (
                <span className="text-[#6c757d] dark:text-slate-400">
                  ({formatNum(hoverX)}, {formatNum(c.fn(hoverX))})
                </span>
              ) : null}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="hidden sm:inline text-[10.5px] text-[#94a3b8] mr-1">
            Drag · Scroll
          </span>
          <button
            type="button"
            onClick={() => setView((v) => ({ ...v, zoom: Math.min(25, +(v.zoom * 1.3).toFixed(2)) }))}
            className="px-1.5 py-0.5 text-[11px] font-semibold rounded border border-[#e1e1e2] dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[#373a3c] dark:text-slate-200 hover:bg-[#e9f2fc] cursor-pointer"
            title="Zoom in" aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setView((v) => ({ ...v, zoom: Math.max(0.15, +(v.zoom / 1.3).toFixed(2)) }))}
            className="px-1.5 py-0.5 text-[11px] font-semibold rounded border border-[#e1e1e2] dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[#373a3c] dark:text-slate-200 hover:bg-[#e9f2fc] cursor-pointer"
            title="Zoom out" aria-label="Zoom out"
          >
            −
          </button>
          {isModified ? (
            <button
              type="button"
              onClick={() => setView({ zoom: 1, panX: 0, panY: 0 })}
              className="px-1.5 py-0.5 text-[11px] font-medium rounded border border-[#e1e1e2] dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[#2780e3] hover:bg-[#e9f2fc] cursor-pointer"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>

      <div className="bg-white dark:bg-[#0f1115] p-1.5">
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
            if (!dragRef.current) setHoverX(null);
          }}
          onDoubleClick={() => setView({ zoom: 1, panX: 0, panY: 0 })}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={padL} y={padT} width={plotW} height={plotH} />
            </clipPath>
          </defs>

          {/* Grid lines */}
          {xTicks.map((t) => {
            const px = toPxX(t);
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
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10"
                  className="max-sm:text-[17px]"
                  fill="var(--sim-plot-label, #475569)"
                >
                  {formatNum(t)}
                </text>
              </g>
            );
          })}

          {yTicks.map((t) => {
            const py = toPxY(t);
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
                  x={padL - 6}
                  y={py + 3}
                  textAnchor="end"
                  fontSize="10"
                  className="max-sm:text-[17px]"
                  fill="var(--sim-plot-label, #475569)"
                >
                  {formatNum(t)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          {axisX >= padT && axisX <= padT + plotH ? (
            <line
              x1={padL}
              y1={axisX}
              x2={padL + plotW}
              y2={axisX}
              stroke="var(--sim-axis-line, #64748b)"
              strokeWidth={1.6}
            />
          ) : null}
          {axisY >= padL && axisY <= padL + plotW ? (
            <line
              x1={axisY}
              y1={padT}
              x2={axisY}
              y2={padT + plotH}
              stroke="var(--sim-axis-line, #64748b)"
              strokeWidth={1.6}
            />
          ) : null}

          {/* Curves */}
          <g clipPath={`url(#${clipId})`}>
            {typeof xsym === "number" &&
            Number.isFinite(xsym) &&
            toPxX(xsym) >= padL &&
            toPxX(xsym) <= padL + plotW ? (
              <line
                x1={toPxX(xsym)}
                y1={padT}
                x2={toPxX(xsym)}
                y2={padT + plotH}
                stroke="#16a34a"
                strokeWidth={1.8}
                strokeDasharray="5 5"
              />
            ) : null}

            {paths.map((d, idx) =>
              d ? (
                <path
                  key={`curve-${idx}`}
                  d={d}
                  fill="none"
                  stroke={curves[idx].color}
                  strokeWidth={curves[idx].dashed ? 1.5 : 2.5}
                  strokeDasharray={curves[idx].dashed ? "5 4" : undefined}
                />
              ) : null,
            )}

            {/* Highlighted points */}
            {parsedPoints.map((pt, idx) => {
              const px = toPxX(pt.x);
              const py = toPxY(pt.y);
              if (px < padL || px > padL + plotW || py < padT || py > padT + plotH) {
                return null;
              }
              const ptColor = pt.color || "#e50033";
              const nearRight = px > padL + plotW - 90;
              const nearTop = py < padT + 22;
              const textAnchor = nearRight ? "end" : "start";
              const labelX = nearRight ? px - 7 : px + 7;
              const labelY = nearTop ? py + 15 : py - 7;
              return (
                <g key={`pt-${idx}`}>
                  <circle
                    cx={px}
                    cy={py}
                    r={4.5}
                    fill={ptColor}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor={textAnchor}
                    fontSize="10.5"
                    fontWeight="700"
                    fill={ptColor}
                    style={{
                      paintOrder: "stroke",
                      stroke: "#ffffff",
                      strokeWidth: 3,
                      strokeLinejoin: "round",
                    }}
                  >
                    {pt.label || `(${formatNum(pt.x)}, ${formatNum(pt.y)})`}
                  </text>
                </g>
              );
            })}

            {/* Hover crosshair & dots */}
            {hoverX !== null ? (
              <g>
                <line
                  x1={toPxX(hoverX)}
                  y1={padT}
                  x2={toPxX(hoverX)}
                  y2={padT + plotH}
                  stroke="#2780e3"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  opacity={0.6}
                />
                {curves.map((c, idx) => {
                  const yVal = c.fn(hoverX);
                  if (!Number.isFinite(yVal)) return null;
                  const py = toPxY(yVal);
                  if (py < padT || py > padT + plotH) return null;
                  return (
                    <circle
                      key={`hd-${idx}`}
                      cx={toPxX(hoverX)}
                      cy={py}
                      r={4}
                      fill={c.color}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                  );
                })}
              </g>
            ) : null}
          </g>

          {/* Plot frame */}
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
});

export default InteractiveFunctionPlotter;
