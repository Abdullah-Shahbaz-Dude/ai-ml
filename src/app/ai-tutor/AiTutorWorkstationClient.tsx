"use client";

import DashboardToolHeading from "@/components/dashboard/DashboardToolHeading";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useDashboardTutorSidebar } from "@/components/dashboard/DashboardShell";
import {
  Bot,
  Send,
  Sparkles,
  Zap,
  GraduationCap,
  Code2,
  CheckCircle,
  Languages,
  Trash2,
  ArrowLeft,
  ChevronRight,
  Plus,
  MessageSquare,
  ChevronDown,
  Check,
  Cpu,
  Camera,
  ImagePlus,
  ScanSearch,
  ClipboardCheck,
} from "lucide-react";
import { ChatRole, getPageSuggestions } from "@/lib/useGeminiChat";
import { useTutorFreemium } from "@/lib/useTutorFreemium";
import { ChatMessageBubble } from "@/components/ChatMessageBubble";
import { TutorFreeQuestionCounter } from "@/components/tutor/TutorFreeQuestionCounter";
import { TutorSignInCard } from "@/components/tutor/TutorSignInCard";
import { TutorSignInModal } from "@/components/tutor/TutorSignInModal";
import { PhotoDoubtControls, PhotoDropOverlay } from "@/components/tutor/PhotoDoubtControls";
import { usePhotoDoubtAttachment } from "@/components/tutor/usePhotoDoubtAttachment";

const ROLES: Array<{
  id: ChatRole;
  label: string;
  icon: React.ReactNode;
  desc: string;
  badge: string;
}> = [
  {
    id: "mentor",
    label: "TOI Mentor",
    icon: <GraduationCap className="h-4 w-4" />,
    desc: "First-principles Socratic mentor for STEM & AI curricula.",
    badge: "General Mentor",
  },
  {
    id: "problem_solver",
    label: "Derivations & Numericals",
    icon: <Zap className="h-4 w-4" />,
    desc: "Multivariable calculus, linear algebra proofs, & FSc physics.",
    badge: "Math & Physics",
  },
  {
    id: "coder",
    label: "PyTorch & Systems Coder",
    icon: <Code2 className="h-4 w-4" />,
    desc: "Autograd DAGs, CUDA kernels, VRAM math & neural networks.",
    badge: "AI Systems",
  },
  {
    id: "quizzer",
    label: "Board Exam Quizzer",
    icon: <CheckCircle className="h-4 w-4" />,
    desc: "SLO MCQs for FBISE & Punjab Boards with verified rationales.",
    badge: "Exam Prep",
  },
  {
    id: "bilingual",
    label: "Urdu / Roman Urdu",
    icon: <Languages className="h-4 w-4" />,
    desc: "Accessible explanations in intuitive Roman Urdu & English.",
    badge: "Bilingual",
  },
];

export default function AiTutorWorkstationClient({studyScope,studySubject}: {studyScope?: import("@/lib/dashboard/toolRoutes").StudyScope;studySubject?: string} = {}) {
  const suggestions = getPageSuggestions("/ai-tutor");
  const redirectPath = studyScope ? "/dashboard/tools/ai-tutor?" + new URLSearchParams(studyScope).toString() : "/ai-tutor";
  const [inputPrompt, setInputPrompt] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const embedded = Boolean(studyScope);
  const dashboardSidebar = useDashboardTutorSidebar();

  // Near-chat dropdown popovers
  const [inputPersonaMenuOpen, setInputPersonaMenuOpen] = useState(false);
  const [inputToolsOpen, setInputToolsOpen] = useState(false);

  const {
    sessions,
    currentSessionId,
    createNewChat,
    switchSession,
    deleteSession,
    messages,
    isLoading,
    role,
    setRole,
    model,
    sendMessage,
    clearHistory,
    remainingQuestions,
    showCounter,
    showInlineSignIn,
    composerLocked,
    signInModalOpen,
    openSignInModal,
    closeSignInModal,
    persistConversationForSignIn,
  } = useTutorFreemium(studyScope ? "Student is studying Class "+studyScope.grade+" under "+studyScope.board+" board. Prioritize that syllabus and level when answering."+(studySubject ? " Current study subject: "+studySubject+"." : "") : "");

  const photo = usePhotoDoubtAttachment(true);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, showInlineSignIn]);

  // Keyboard shortcut Ctrl/Cmd+N for New Chat
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n") {
        e.preventDefault();
        createNewChat(role, model);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [createNewChat, role, model]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setInputPersonaMenuOpen(false);
      setInputToolsOpen(false);
    };
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const handleSend = () => {
    if (isLoading || photo.isPreparing) return;
    if (composerLocked) {
      openSignInModal();
      return;
    }
    if (!inputPrompt.trim() && !photo.attachment) return;
    sendMessage(inputPrompt, {
      image: photo.attachment
        ? {
            mimeType: photo.attachment.mimeType,
            data: photo.attachment.data,
            previewUrl: photo.attachment.previewUrl,
          }
        : undefined,
      board: studyScope ? (studyScope.board === "fbise" ? "federal" : "punjab") : photo.board,
      solverMode: photo.solverMode,
    });
    setInputPrompt("");
    photo.clearAttachment();
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const currentRoleObj = ROLES.find((r) => r.id === role) || ROLES[0];

  const historyPanel = (
        <div className={embedded ? "space-y-3" : "flex flex-col h-full justify-between p-3"}>
          {/* Top: + New chat button */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {createNewChat(role, model); if (embedded) dashboardSidebar.closeMobile();}}
              className="w-full flex items-center justify-between gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white px-3.5 py-2.5 text-xs font-bold transition-all shadow-xs cursor-pointer group active:scale-[0.99]"
            >
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#00D2B4] group-hover:rotate-90 transition-transform" />
                <span>New chat</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700/60">
                ⌘N
              </span>
            </button>

            {/* Conversation History List */}
            <div>
              <div className="flex items-center justify-between px-1 mb-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  Recent chats
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {sessions.length}
                </span>
              </div>

              <div className={embedded ? "space-y-1 max-h-56 overflow-y-auto custom-scrollbar pr-0.5" : "space-y-1 max-h-[calc(100vh-17rem)] overflow-y-auto custom-scrollbar pr-0.5"}>
                {sessions.map((s) => {
                  const isActive = s.id === currentSessionId;
                  return (
                    <div
                      key={s.id}
                      onClick={() => {switchSession(s.id); if (embedded) dashboardSidebar.closeMobile();}}
                      className={`group relative flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-all cursor-pointer ${
                        isActive
                          ? "bg-white text-[#0F172A] font-bold border border-slate-200/90 shadow-xs dark:bg-slate-800 dark:text-white dark:border-slate-700"
                          : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-6">
                        <MessageSquare
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? "text-[#00A890]" : "text-slate-400"
                          }`}
                        />
                        <span className="truncate">
                          {s.title || "New Conversation"}
                        </span>
                      </div>

                      {/* Delete Session Action on Hover */}
                      <button
                        type="button"
                        onClick={(e) => deleteSession(s.id, e)}
                        className={`absolute right-1.5 p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-opacity cursor-pointer ${
                          isActive
                            ? "opacity-70 group-hover:opacity-100"
                            : "opacity-0 group-hover:opacity-100"
                        }`}
                        title="Delete chat"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Footer: Ecosystem Hub Links & User Status */}
          {!embedded && <div className="pt-3 border-t border-slate-200/80 space-y-2">
            <Link
              href="/ai-ml"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#00D2B4]" />
              <span>Back to AI & ML Hub</span>
            </Link>

            <div className="grid grid-cols-2 gap-1.5 text-center text-[10px] font-bold text-slate-600">
              <Link
                href="/ai-lab"
                className="py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-[#0F172A] hover:text-white transition-all shadow-2xs"
              >
                33+ Labs ↗
              </Link>
              <Link
                href="/practice"
                className="py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-[#0F172A] hover:text-white transition-all shadow-2xs"
              >
                Practice ↗
              </Link>
            </div>
          </div>}
        </div>
  );

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      {/* Left Sidebar: ChatGPT / Grok Style Conversation History */}
      {!embedded && sidebarOpen && (
        <button
          type="button"
          className="md:hidden absolute inset-y-0 right-0 left-64 z-20 bg-[#0F172A]/35"
          aria-label="Close conversation history"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {embedded && dashboardSidebar.container && createPortal(historyPanel,dashboardSidebar.container)}
      {!embedded && <aside
        className={`${
          sidebarOpen ? "w-64 sm:w-72" : "w-0 -translate-x-full"
        } shrink-0 transition-all duration-300 border-r border-slate-200/80 bg-[#fbfcfd] flex flex-col justify-between overflow-hidden shadow-xs z-30 max-md:absolute max-md:inset-y-0 max-md:left-0`}
      >
        {historyPanel}
      </aside>}

      {/* Main Workstation Canvas */}
      <main
        className="flex-1 flex flex-col min-w-0 bg-[#f7f9fb] h-full relative overflow-hidden"
        {...photo.dragHandlers}
      >
        <PhotoDropOverlay visible={photo.isDragging} />
        {/* Top Control Bar with Clean Workstation Title & Live Status */}
        {embedded ? (
          <div className="z-10 shrink-0 border-b border-slate-200/80 bg-[#f7f9fb] px-3 py-5 sm:px-6 lg:px-8 lg:py-8 dark:border-neutral-800 dark:bg-black">
            <div className="mx-auto max-w-[1400px]">
              <DashboardToolHeading
                inFlow
                title="TOI"
                description={studySubject ? "AI study assistant · "+studySubject : "AI study assistant"}
                actions={<div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><MessageSquare size={15} className="shrink-0 text-teal-600" aria-hidden/><span className="max-w-[100px] truncate sm:max-w-[220px]" title={sessions.find(s=>s.id===currentSessionId)?.title || "New conversation"}>{sessions.find(s=>s.id===currentSessionId)?.title || "New conversation"}</span></div>}
              />
            </div>
          </div>
        ) : (
        <header className={`border-b border-slate-200/80 bg-white px-4 sm:px-6 flex items-center justify-between shrink-0 z-10 ${embedded ? "h-14 dark:bg-[#101923]" : "h-14 shadow-xs"}`}>
          <div className="flex items-center gap-3">
            {!embedded && <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Toggle sidebar"
            >
              <ChevronRight
                className={`h-4 w-4 transition-transform duration-200 ${
                  sidebarOpen ? "rotate-180" : ""
                }`}
              />
            </button>}

            <div className="flex items-center gap-2.5">
              <div className={`rounded-xl bg-[#0F172A] text-[#00D2B4] flex items-center justify-center border border-slate-800 shrink-0 ${embedded ? "h-9 w-9" : "h-8 w-8 shadow-xs"}`}>
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className={`font-extrabold text-[#0F172A] tracking-tight leading-none ${embedded ? "text-base" : "text-sm"}`}>
                    {embedded ? "TOI" : "TOI Workstation"}
                  </h1>
                  {!embedded && <span className="rounded-full bg-[#00D2B4]/20 border border-[#00D2B4]/40 px-2 py-0.5 text-[9px] font-mono font-bold text-[#0F766E] uppercase">
                    Live
                  </span>}
                </div>
                {embedded && <p className="mt-1 text-[11px] leading-none font-medium text-slate-500 dark:text-slate-400">AI study assistant</p>}
                {!embedded && <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-pulse" />
                  <span>Google Gemini 2.5 • First-Principles Reasoning</span>
                </div>}
              </div>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            {embedded && <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><MessageSquare size={15} className="shrink-0 text-teal-600" aria-hidden/><span className="max-w-[100px] truncate sm:max-w-[220px]" title={sessions.find(s=>s.id===currentSessionId)?.title || "New conversation"}>{sessions.find(s=>s.id===currentSessionId)?.title || "New conversation"}</span></div>}
            {!embedded && <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-600 bg-slate-100 border border-slate-200/80 px-2.5 py-1 rounded-lg">
              <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
              <span>Session:</span>
              <span className="font-bold text-[#0F172A] truncate max-w-[140px]">
                {sessions.find((s) => s.id === currentSessionId)?.title ||
                  "Active"}
              </span>
            </span>}
          </div>
        </header>
        )}


        {/* Message Stream */}
        <div className={`flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 py-6 space-y-6 custom-scrollbar ${embedded && messages.length<=1 && !isLoading ? "flex flex-col justify-center" : ""}`}>
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Claude-Style Centered Introduction for Fresh Conversations */}
            {messages.length <= 1 ? (embedded ? (
              <div className="flex flex-col items-center justify-center text-center mx-auto px-2 py-5">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0F172A] text-[#00D2B4] border border-slate-800"><Bot aria-hidden size={32} strokeWidth={1.6}/></div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">Let’s understand it together.</h2>
                <p className="mt-2 text-sm text-slate-500">A question, a concept, or a photo of your work.</p>
              </div>
            ) : (
              <div className="py-12 sm:py-20 flex flex-col items-center justify-center text-center max-w-lg mx-auto px-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="h-16 w-16 rounded-2xl bg-[#0F172A] text-[#00D2B4] flex items-center justify-center shadow-xl border border-slate-800 mb-5 relative group">
                  <span className="absolute -inset-1 rounded-2xl border border-[#00D2B4]/30 animate-pulse pointer-events-none" />
                  <Bot className="h-8 w-8" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] mb-2.5">
                  Welcome to TOI
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed mb-6">
                  Your first-principles AI companion for mathematical
                  derivations, physics intuition, and scalable AI systems
                  engineering.
                </p>
                <div className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200/90 px-4 py-1.5 text-xs text-slate-600 shadow-2xs">
                  <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
                  <span>
                    Choose a suggestion below or type any mathematical
                    derivation
                  </span>
                </div>
              </div>
            )) : (
              messages.map((msg) => (
                <ChatMessageBubble
                  key={msg.id}
                  message={msg}
                  onSelectPrompt={(p) => {
                    if (composerLocked) {
                      openSignInModal();
                      return;
                    }
                    void sendMessage(p);
                  }}
                />
              ))
            )}

            {isLoading && (
              <div className="flex items-start gap-3 animate-pulse">
                <div className="h-8 w-8 rounded-xl bg-[#0F172A] text-[#00D2B4] flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm max-w-md">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                    <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-ping" />
                    <span>TOI is deriving explanation...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Bottom Input Console with Near-Chat Model & Persona Selector Bar (Like Grok / Perplexity) */}
        <div className={embedded ? "px-3 pb-4 pt-2 sm:px-6 shrink-0 z-10" : "border-t border-slate-200/80 bg-white p-3 sm:p-4 shrink-0 z-10 shadow-lg"}>
          <div className={embedded ? "mx-auto max-w-3xl space-y-1.5" : "max-w-4xl mx-auto space-y-2.5"}>
            {showInlineSignIn ? (
              <TutorSignInCard
                redirectPath={redirectPath}
                onBeforeSignIn={persistConversationForSignIn}
                onAskAnother={openSignInModal}
              />
            ) : (
              <>
            {/* Quick Suggestions Touching Chat Box Top Edge */}
            {!embedded && messages.length <= 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 shrink-0 flex items-center gap-1 mr-1">
                  <Sparkles className="h-3 w-3 text-[#00D2B4]" />
                  <span>Suggestions:</span>
                </span>
                <div className="flex items-center gap-1.5 shrink-0 flex-nowrap">
                  {suggestions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => sendMessage(s.prompt)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-white hover:border-[#00D2B4] px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-[#00A890] transition-all shadow-2xs hover:shadow-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                    >
                      <span className="text-xs">{s.icon}</span>
                      <span>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showCounter && (
              <TutorFreeQuestionCounter remaining={remainingQuestions} />
            )}

            <PhotoDoubtControls
              compact={embedded}
              showOptions={!embedded}
              board={photo.board}
              onBoardChange={photo.setBoard}
              solverMode={photo.solverMode}
              onSolverModeChange={photo.setSolverMode}
              attachment={photo.attachment}
              onClearAttachment={photo.clearAttachment}
              photoError={photo.photoError}
              isPreparing={photo.isPreparing}
              cameraInputRef={photo.cameraInputRef}
              galleryInputRef={photo.galleryInputRef}
              onCameraChange={photo.onCameraChange}
              onGalleryChange={photo.onGalleryChange}
            />

            <div data-toi-composer className={embedded ? "relative flex flex-col rounded-[24px] border border-slate-200 bg-white p-2 shadow-sm focus-within:border-teal-500 dark:border-slate-700 dark:bg-[#14212b] transition-all" : "relative rounded-2xl border-2 border-slate-200 bg-white focus-within:border-[#00D2B4] focus-within:shadow-md transition-all"}>
              {/* Near-Chat Toolbar: Persona Pill + Model Pill + Clear Action */}
              <div className={embedded ? "order-2 flex items-center justify-between px-1 pb-0.5 pr-14 text-xs" : "flex items-center justify-between px-3 pt-2.5 pb-1 border-b border-slate-100 text-xs"}>
                <div
                  className="flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  {embedded && <div className="relative">
                    <button type="button" aria-label="Add photo or study tools" aria-expanded={inputToolsOpen} onClick={()=>{setInputToolsOpen(!inputToolsOpen);setInputPersonaMenuOpen(false);}} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700 dark:bg-slate-800 dark:text-slate-200" title="Add photo or study tools"><Plus size={20}/></button>
                    {inputToolsOpen && <div className="absolute bottom-full left-0 z-50 mb-2 w-[min(19rem,calc(100vw-3rem))] max-h-[48dvh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-[#14212b]" onKeyDown={event=>{if(event.key==="Escape")setInputToolsOpen(false);}}>
                      <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Photo doubt</p>
                      <button type="button" onClick={()=>{photo.galleryInputRef.current?.click();setInputToolsOpen(false);}} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"><ImagePlus size={16}/> Upload image</button>
                      <button type="button" onClick={()=>{photo.cameraInputRef.current?.click();setInputToolsOpen(false);}} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"><Camera size={16}/> Take photo</button>
                      <div className="mt-1 grid grid-cols-2 gap-1 border-y border-slate-100 py-2 dark:border-slate-700">
                        {(["solve","grade"] as const).map(mode=>{const Icon=mode==="solve"?ScanSearch:ClipboardCheck;return <button type="button" key={mode} aria-pressed={photo.solverMode===mode} onClick={()=>photo.setSolverMode(mode)} className={`flex items-center justify-center gap-1 rounded-lg p-2 text-xs font-bold ${photo.solverMode===mode?"bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200":"text-slate-600 hover:bg-slate-100 dark:text-slate-300"}`}><Icon size={14}/>{mode==="solve"?"Solve":"Grade"}</button>})}
                      </div>
                      <details className="group">
                        <summary className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"><Sparkles size={16} className="text-teal-500"/> Suggested prompts <ChevronDown size={14} className="ml-auto group-open:rotate-180"/></summary>
                        {suggestions.map(s=><button type="button" key={s.id} onClick={()=>{setInputPrompt(s.prompt);setInputToolsOpen(false);textareaRef.current?.focus();}} className="block w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800">{s.icon} {s.label}</button>)}
                      </details>
                      <button type="button" onClick={()=>{setInputToolsOpen(false);clearHistory();}} className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-2 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:hover:bg-rose-950/30"><Trash2 size={14}/> Clear conversation</button>
                    </div>}
                  </div>}
                  {/* Near-Chat Persona Selector Pill */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setInputPersonaMenuOpen((prev) => !prev);
                        setInputToolsOpen(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold bg-slate-100 hover:bg-slate-200/80 text-slate-800 transition cursor-pointer"
                    >
                      <span className="text-[#00A890]">
                        {currentRoleObj.icon}
                      </span>
                      <span>{currentRoleObj.label}</span>
                      <ChevronDown className="h-3 w-3 text-slate-400" />
                    </button>

                    {inputPersonaMenuOpen && (
                      <div className="absolute left-0 bottom-full mb-1.5 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 px-2 pb-1 border-b border-slate-100 mb-1">
                          Switch AI Persona
                        </div>
                        {ROLES.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => {
                              setRole(r.id);
                              setInputPersonaMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between rounded-lg px-2 py-1.5 text-xs text-left cursor-pointer ${
                              role === r.id
                                ? "bg-[#0F172A] text-white font-bold"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="flex items-center gap-1.5">
                              {r.icon}
                              <span>{r.label}</span>
                            </span>
                            {role === r.id && (
                              <Check className="h-3.5 w-3.5 text-[#00D2B4]" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Near-Chat Model Selector Pill */}
                  {!embedded && <div className="relative">
                    <div
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold bg-slate-100 text-slate-800"
                      title="The server selects the Gemini model. Client model names are ignored."
                    >
                      <Cpu className="h-3 w-3 text-[#00A890]" />
                      <span>Server model</span>
                    </div>
                  </div>}
                </div>

                {/* Reset current chat */}
                {!embedded && <button
                  type="button"
                  onClick={clearHistory}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-rose-600 transition-colors cursor-pointer px-1.5 py-0.5 rounded"
                  title="Clear conversation"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear</span>
                </button>}
              </div>

              {/* Textarea Input */}
              <textarea
                ref={textareaRef}
                value={inputPrompt}
                onChange={(e) => {
                  setInputPrompt(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
                }}
                onKeyDown={handleKeyDown}
                placeholder={
                  photo.attachment
                    ? photo.solverMode === "grade"
                      ? "Optional note about your attempt, then send to grade..."
                      : "Optional note about the photo, then send to solve..."
                    : embedded ? "Ask TOI anything..." : "Ask TOI any derivation, numerical formula, or Python autograd code..."
                }
                className={embedded ? "order-1 w-full resize-none bg-transparent px-3 py-2 text-[15px] text-[#0F172A] placeholder-slate-400 focus:outline-none min-h-[44px] max-h-[180px] leading-relaxed" : "w-full resize-none bg-transparent px-4 py-3 pr-14 text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none min-h-[50px] max-h-[180px] leading-relaxed"}
                rows={1}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={(!inputPrompt.trim() && !photo.attachment) || isLoading || photo.isPreparing}
                className={embedded ? "absolute right-3 bottom-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#0F172A] text-[#00D2B4] hover:bg-[#1E293B] disabled:opacity-35 transition-all cursor-pointer active:scale-95" : "absolute right-2.5 bottom-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white disabled:opacity-40 transition-all cursor-pointer active:scale-95 shadow-sm"}
                aria-label="Send query"
              >
                <Send className={"h-4 w-4 text-[#00D2B4]"} />
              </button>
            </div>

            {embedded ? <p className="text-center text-[10px] text-slate-500">TOI can make mistakes. Check important answers.</p> : <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-[11px] font-mono text-slate-400 px-1">
              <span>Press ↵ to send • Shift + ↵ for new line • Ctrl/Cmd+V to paste a photo</span>
              <span>Punjab & Federal Board marking • Full Math LaTeX supported</span>
            </div>}
              </>
            )}
          </div>
        </div>
      </main>
      <TutorSignInModal
        open={signInModalOpen}
        redirectPath={redirectPath}
        onBeforeSignIn={persistConversationForSignIn}
        onClose={closeSignInModal}
      />
    </div>
  );
}
