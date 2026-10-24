"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Workflow,
  Sparkles,
  BookOpen,
  FlaskConical,
  GraduationCap,
  Layers,
  ChevronDown,
  CheckCircle2,
  ChevronRight,
  Video,
  Play,
  Clock,
  X,
  Info,
  ExternalLink,
  HelpCircle,
} from "lucide-react";
import {
  AimlPhase,
  StemGradeStage,
  VisualRoadmapNode,
  DifficultyLevel,
  AIML_PHASES,
  STEM_STAGES,
  TIER_DEFINITIONS,
  isAimlPhase,
  getTierMermaid,
} from "../data/roadmapData";
import { renderMermaidSvg } from "@/lib/mermaidHelper";

interface VisualArchitectureGraphClientProps {
  initialMilestone: AimlPhase | StemGradeStage;
}

export default function VisualArchitectureGraphClient({
  initialMilestone,
}: VisualArchitectureGraphClientProps) {
  const router = useRouter();
  const svgContainerRef = useRef<HTMLDivElement>(null);

  const [currentMilestone, setCurrentMilestone] = useState<AimlPhase | StemGradeStage>(initialMilestone);
  const [activeLevel, setActiveLevel] = useState<DifficultyLevel>("all");
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [mermaidSvg, setMermaidSvg] = useState<string>("");
  const [isRenderingSvg, setIsRenderingSvg] = useState<boolean>(true);
  const [isSelectorOpen, setIsSelectorOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"diagram" | "nodes">("diagram");

  // Node Inspector Modal State
  const [selectedNode, setSelectedNode] = useState<VisualRoadmapNode | null>(null);
  const [isNodeModalOpen, setIsNodeModalOpen] = useState<boolean>(false);
  const [showVideoAlert, setShowVideoAlert] = useState<boolean>(false);

  // Sync state if initial prop changes
  useEffect(() => {
    setCurrentMilestone(initialMilestone);
  }, [initialMilestone]);

  // Render Mermaid SVG whenever current milestone OR activeLevel filter changes
  useEffect(() => {
    let isCancelled = false;
    setIsRenderingSvg(true);

    const diagramCode = getTierMermaid(currentMilestone, activeLevel);

    renderMermaidSvg(diagramCode, "default").then((res) => {
      if (!isCancelled) {
        setMermaidSvg(res.svg || "");
        setIsRenderingSvg(false);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [currentMilestone, activeLevel]);

  // Bind interactive click handlers to SVG nodes
  useEffect(() => {
    if (!svgContainerRef.current || isRenderingSvg || !mermaidSvg) return;

    const container = svgContainerRef.current;
    const nodeElements = container.querySelectorAll(".node");

    nodeElements.forEach((el) => {
      const htmlEl = el as HTMLElement;
      htmlEl.style.cursor = "pointer";
      htmlEl.style.transition = "transform 0.15s ease, filter 0.15s ease";

      const handleMouseEnter = () => {
        htmlEl.style.filter = "drop-shadow(0 4px 6px rgba(0,0,0,0.15))";
      };
      const handleMouseLeave = () => {
        htmlEl.style.filter = "none";
      };

      const handleClick = (e: Event) => {
        e.stopPropagation();
        const textContent = htmlEl.textContent?.trim() || "";
        const idAttr = htmlEl.id || "";

        // Find matching node from currentMilestone.visualRoadmapNodes
        const matched = currentMilestone.visualRoadmapNodes.find((n) => {
          if (n.id && idAttr.includes(n.id)) return true;
          if (n.step && textContent.includes(n.step)) return true;
          if (n.title && textContent.toLowerCase().includes(n.title.toLowerCase().slice(0, 15))) return true;
          return false;
        });

        if (matched) {
          setSelectedNode(matched);
          setShowVideoAlert(false);
          setIsNodeModalOpen(true);
        } else if (currentMilestone.visualRoadmapNodes.length > 0) {
          // Default to first node if specific match not found
          setSelectedNode(currentMilestone.visualRoadmapNodes[0]);
          setShowVideoAlert(false);
          setIsNodeModalOpen(true);
        }
      };

      htmlEl.addEventListener("mouseenter", handleMouseEnter);
      htmlEl.addEventListener("mouseleave", handleMouseLeave);
      htmlEl.addEventListener("click", handleClick);
    });
  }, [mermaidSvg, isRenderingSvg, currentMilestone]);

  // Filtered nodes according to difficulty level
  const filteredNodes = useMemo(() => {
    if (activeLevel === "all") return currentMilestone.visualRoadmapNodes;
    return currentMilestone.visualRoadmapNodes.filter((n) => n.level === activeLevel);
  }, [currentMilestone, activeLevel]);

  // Previous and next milestone calculation
  const { prevMilestone, nextMilestone } = useMemo(() => {
    const isAiml = isAimlPhase(currentMilestone);
    const list = isAiml ? AIML_PHASES : STEM_STAGES;
    const currentIndex = list.findIndex((m) => m.id === currentMilestone.id);

    return {
      prevMilestone: currentIndex > 0 ? list[currentIndex - 1] : null,
      nextMilestone: currentIndex >= 0 && currentIndex < list.length - 1 ? list[currentIndex + 1] : null,
    };
  }, [currentMilestone]);

  const milestoneShortTag = isAimlPhase(currentMilestone)
    ? `PHASE ${currentMilestone.num}`
    : currentMilestone.grade.toUpperCase();

  const handleSelectMilestone = (milestoneId: string) => {
    setIsSelectorOpen(false);
    router.push(`/roadmap/visual/${milestoneId}`);
  };

  const handleWatchVideoClick = (node: VisualRoadmapNode) => {
    if (node.hasVideo && node.videoSlug) {
      router.push(`/videos/${node.videoSlug}`);
    } else {
      setShowVideoAlert(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 text-[#0F172A]">
      {/* 1. TOP UTILITY HEADER BAR */}
      <section className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3 shadow-2xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          {/* Left: Breadcrumb & Title Monospace Tag */}
          <div className="flex items-center gap-3">
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition shadow-2xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Roadmap</span>
            </Link>

            <div className="hidden sm:block h-4 w-px bg-slate-200" />

            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-lg text-[#00A890]">
                schema
              </span>
              <span className="text-[11px] sm:text-xs font-mono font-bold tracking-wider text-slate-700 uppercase">
                Visual Architecture Graph: {milestoneShortTag}
              </span>
            </div>
          </div>

          {/* Center: Active Tier Filter Pills */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveLevel("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeLevel === "all"
                  ? "bg-white text-[#0F172A] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="View all progressive stages from bedrock to production"
            >
              All Stages
            </button>
            <button
              type="button"
              onClick={() => setActiveLevel("beginner")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeLevel === "beginner"
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-emerald-700"
              }`}
              title="Basic: Core syntax, primitives, SI units, and first principles"
            >
              🌱 Basic
            </button>
            <button
              type="button"
              onClick={() => setActiveLevel("intermediate")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeLevel === "intermediate"
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-blue-700"
              }`}
              title="Intermediate: Algorithmic mechanisms, computational DAGs, and derivations"
            >
              ⚡ Intermediate
            </button>
            <button
              type="button"
              onClick={() => setActiveLevel("advanced")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeLevel === "advanced"
                  ? "bg-purple-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-purple-700"
              }`}
              title="Advanced: High-throughput scale, quantization, and production systems"
            >
              🚀 Advanced
            </button>
          </div>

          {/* Right: Zoom Controls */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.max(0.5, z - 0.15))}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white transition cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="px-2 font-mono text-[11px] text-slate-600 min-w-[42px] text-center">
              {Math.round(zoomScale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.min(1.8, z + 0.15))}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white transition cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale(1)}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white transition cursor-pointer"
              title="Reset Zoom"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. ACTIVE TIER EXPLANATORY BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-[#00A890]">
              {TIER_DEFINITIONS[activeLevel].badge}:
            </span>
            <span>{TIER_DEFINITIONS[activeLevel].description}</span>
          </div>
          <span className="hidden md:inline-block font-mono text-[11px] text-slate-400">
            Click any node in the vector diagram to open topic theory & video options
          </span>
        </div>
      </section>

      {/* 3. MILESTONE HERO BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-mono font-bold text-[#00A890]">
                  <Workflow className="h-3.5 w-3.5" />
                  {isAimlPhase(currentMilestone)
                    ? currentMilestone.badge
                    : `${currentMilestone.examBoard} · SSC/HSSC`}
                </span>
                <span className="text-xs text-slate-400">·</span>
                <span className="text-xs font-mono text-slate-500">
                  {currentMilestone.scope}
                </span>
                {isAimlPhase(currentMilestone) && (
                  <>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs font-mono text-slate-500">
                      Pace: {currentMilestone.duration}
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                {isAimlPhase(currentMilestone) ? currentMilestone.title : currentMilestone.levelName}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {currentMilestone.description}
              </p>
            </div>

            {/* Quick Actions & Phase Jump Dropdown (NO CURRICULUM BUTTON) */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              {/* Milestone Switcher Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsSelectorOpen(!isSelectorOpen)}
                  className="w-full inline-flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 transition shadow-2xs cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#00A890]" />
                    <span>Jump to Phase / Stage</span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                      isSelectorOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isSelectorOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50 divide-y divide-slate-100">
                    <div className="p-2 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      AI & ML Career (10 Phases)
                    </div>
                    <div className="py-1">
                      {AIML_PHASES.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectMilestone(p.id)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                            p.id === currentMilestone.id
                              ? "bg-teal-50 text-[#00A890] font-bold"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="truncate">
                            Phase {p.num}: {p.title}
                          </span>
                          {p.id === currentMilestone.id && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00A890]" />
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="p-2 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      STEM Academic Curriculum (Class 9–12)
                    </div>
                    <div className="py-1">
                      {STEM_STAGES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleSelectMilestone(s.id)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                            s.id === currentMilestone.id
                              ? "bg-teal-50 text-[#00A890] font-bold"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="truncate">{s.levelName}</span>
                          {s.id === currentMilestone.id && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00A890]" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button: Interactive Lab (Curriculum button removed as requested) */}
              {currentMilestone.labSlug && (
                <Link
                  href={`/ai-lab?lab=${currentMilestone.labSlug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0F172A] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition"
                >
                  <FlaskConical className="h-4 w-4 text-[#00D2B4]" />
                  <span>Launch Simulation Workstation</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. MAIN FLOWCHART VECTOR CANVAS & STEP BREAKDOWN */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-6">
        <div className="rounded-3xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
          {/* View Mode Switcher Header */}
          <div className="flex flex-wrap items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-[#00A890]">
                account_tree
              </span>
              <span className="text-xs font-bold text-slate-800">
                Industry-Standard Flowchart Architecture
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                (Click any node to inspect lesson theory & video)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("diagram")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === "diagram"
                    ? "bg-[#0F172A] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 bg-white border border-slate-200/80"
                }`}
              >
                <Workflow className="h-3.5 w-3.5 text-[#00D2B4]" />
                <span>Vector Graph</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("nodes")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === "nodes"
                    ? "bg-[#0F172A] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 bg-white border border-slate-200/80"
                }`}
              >
                <Layers className="h-3.5 w-3.5 text-[#00D2B4]" />
                <span>Step-by-Step Breakdown</span>
              </button>
            </div>
          </div>

          {/* SVG Vector Canvas */}
          {activeTab === "diagram" ? (
            <div
              ref={svgContainerRef}
              className="min-h-[540px] overflow-auto flex items-center justify-center p-6 sm:p-10 bg-[#f8fafc] relative select-none"
            >
              {isRenderingSvg ? (
                <div className="flex flex-col items-center justify-center gap-3 py-20 text-sm text-slate-400 font-mono">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#00D2B4] border-t-transparent" />
                  <span>Synthesizing vector architecture graph...</span>
                </div>
              ) : mermaidSvg ? (
                <div
                  style={{
                    transform: `scale(${zoomScale})`,
                    transformOrigin: "center center",
                    transition: "transform 0.15s ease-out",
                  }}
                  className="max-w-full overflow-visible [&_svg]:drop-shadow-xs"
                  dangerouslySetInnerHTML={{ __html: mermaidSvg }}
                />
              ) : (
                <div className="text-center py-16 text-slate-400 text-xs font-mono">
                  Unable to render diagram. Switch to Step-by-Step Breakdown.
                </div>
              )}
            </div>
          ) : (
            /* Step-by-Step Breakdown Grid */
            <div className="p-6 sm:p-8 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filteredNodes.map((node) => {
                  const levelBadgeColor =
                    node.level === "beginner"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : node.level === "intermediate"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-purple-50 text-purple-700 border-purple-200";

                  return (
                    <div
                      key={node.step}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-slate-400">
                            STEP {node.step}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${levelBadgeColor}`}
                          >
                            {node.levelLabel}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#0F172A] leading-snug">
                          {node.title}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {node.description}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100">
                        {/* Skills Chips */}
                        <div className="flex flex-wrap gap-1.5">
                          {node.keySkills.map((skill) => (
                            <span
                              key={skill}
                              className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        {/* Direct Lesson & Video Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                          <Link
                            href={node.lessonHref}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#00A890] hover:text-[#008975] transition"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>Read Lesson</span>
                            <ChevronRight className="h-3 w-3" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleWatchVideoClick(node)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-purple-700 transition cursor-pointer"
                          >
                            <Video className="h-3.5 w-3.5 text-purple-600" />
                            <span>Watch Video</span>
                          </button>

                          {node.labSlug && (
                            <Link
                              href={`/ai-lab?lab=${node.labSlug}`}
                              className="w-full mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-50 border border-teal-200/80 px-3 py-1.5 text-[11px] font-bold text-[#00A890] hover:bg-teal-100 transition"
                            >
                              <FlaskConical className="h-3 w-3" />
                              <span>Launch Simulation</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. INTERACTIVE NODE INSPECTOR MODAL */}
      {isNodeModalOpen && selectedNode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                setIsNodeModalOpen(false);
                setShowVideoAlert(false);
              }}
              className="absolute right-5 top-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="space-y-2 pr-8">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#00A890]">
                  STEP {selectedNode.step}
                </span>
                <span className="text-xs text-slate-300">·</span>
                <span
                  className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    selectedNode.level === "beginner"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : selectedNode.level === "intermediate"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-purple-50 text-purple-700 border-purple-200"
                  }`}
                >
                  {selectedNode.levelLabel}
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-[#0F172A] leading-snug">
                {selectedNode.title}
              </h3>
            </div>

            {/* Modal Content */}
            <div className="mt-4 space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedNode.description}
              </p>

              {/* Competencies */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  Key Skills & Mathematical Concepts
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.keySkills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Video In-Production Alert Message */}
              {showVideoAlert && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs space-y-1 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2 font-bold text-amber-900">
                    <Clock className="h-4 w-4 text-amber-600" />
                    <span>Video Lecture In Production</span>
                  </div>
                  <p className="text-amber-800 leading-relaxed">
                    Our academic team is currently recording this 4K studio lecture.
                    It will be updated soon! You can dive straight into the full lesson
                    and interactive lab below in the meantime.
                  </p>
                </div>
              )}

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
                <Link
                  href={selectedNode.lessonHref}
                  onClick={() => setIsNodeModalOpen(false)}
                  className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition"
                >
                  <BookOpen className="h-4 w-4 text-[#00D2B4]" />
                  <span>Open Topic Lesson</span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleWatchVideoClick(selectedNode)}
                  className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-5 py-3 text-xs font-bold text-purple-800 hover:bg-purple-100 transition cursor-pointer"
                >
                  <Play className="h-4 w-4 text-purple-600 fill-purple-600" />
                  <span>Watch Video Lecture</span>
                </button>

                {selectedNode.labSlug && (
                  <Link
                    href={`/ai-lab?lab=${selectedNode.labSlug}`}
                    onClick={() => setIsNodeModalOpen(false)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-bold text-[#00A890] hover:bg-teal-100 transition"
                  >
                    <FlaskConical className="h-4 w-4" />
                    <span>Launch Lab</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. PREV / NEXT PAGINATION FOOTER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-6">
        <div className="flex items-center justify-between gap-4">
          {prevMilestone ? (
            <Link
              href={`/roadmap/visual/${prevMilestone.id}`}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition shadow-2xs group"
            >
              <ArrowLeft className="h-4 w-4 text-slate-400 group-hover:-translate-x-0.5 transition-transform" />
              <div className="text-left">
                <span className="block text-[10px] font-mono text-slate-400 uppercase">
                  Previous
                </span>
                <span className="block font-bold">
                  {isAimlPhase(prevMilestone)
                    ? `Phase ${prevMilestone.num}: ${prevMilestone.title}`
                    : prevMilestone.levelName}
                </span>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextMilestone && (
            <Link
              href={`/roadmap/visual/${nextMilestone.id}`}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition shadow-2xs group ml-auto"
            >
              <div className="text-right">
                <span className="block text-[10px] font-mono text-slate-400 uppercase">
                  Next
                </span>
                <span className="block font-bold">
                  {isAimlPhase(nextMilestone)
                    ? `Phase ${nextMilestone.num}: ${nextMilestone.title}`
                    : nextMilestone.levelName}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
