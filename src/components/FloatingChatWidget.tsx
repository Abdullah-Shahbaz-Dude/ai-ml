"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Bot,
  X,
  Send,
  Sparkles,
  Maximize2,
  Minimize2,
  Trash2,
  Zap,
  GraduationCap,
  Languages,
  Code2,
  CheckCircle,
  ExternalLink,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { ChatRole, getPageSuggestions } from "@/lib/useGeminiChat";
import { useTutorFreemium } from "@/lib/useTutorFreemium";
import { ChatMessageBubble } from "./ChatMessageBubble";
import { TutorFreeQuestionCounter } from "@/components/tutor/TutorFreeQuestionCounter";
import { TutorSignInCard } from "@/components/tutor/TutorSignInCard";
import { TutorSignInModal } from "@/components/tutor/TutorSignInModal";
import { PhotoDoubtControls, PhotoDropOverlay } from "@/components/tutor/PhotoDoubtControls";
import { usePhotoDoubtAttachment } from "@/components/tutor/usePhotoDoubtAttachment";

export function FloatingChatWidget() {
  const pathname = usePathname() || "";
  const suggestions = getPageSuggestions(pathname);
  const [isOpen, setIsOpen] = useState(false);
  // Reading the site does not require a tutor session until the launcher is used.
  const [activated, setActivated] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputPrompt, setInputPrompt] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    isLoading,
    authStatus,
    role,
    setRole,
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
  } = useTutorFreemium("", activated);
  const photo = usePhotoDoubtAttachment(isOpen);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen, showInlineSignIn]);

  useEffect(() => {
    const handleOpen = (e?: Event) => {
      setActivated(true);
      setIsOpen(true);
      const customEvent = e as CustomEvent<{
        role?: ChatRole;
        prompt?: string;
      }>;
      if (customEvent?.detail?.role) {
        setRole(customEvent.detail.role);
      }
      if (customEvent?.detail?.prompt) {
        setInputPrompt(customEvent.detail.prompt);
      }
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    };
    window.addEventListener("open-ai-tutor", handleOpen);
    return () => window.removeEventListener("open-ai-tutor", handleOpen);
  }, [setRole]);

  const handleSend = () => {
    if (isLoading || authStatus === "loading" || photo.isPreparing) return;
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
      board: photo.board,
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

  const ROLES: Array<{ id: ChatRole; label: string; icon: React.ReactNode }> = [
    { id: "mentor", label: "TOI", icon: <GraduationCap className="h-3 w-3" /> },
    {
      id: "problem_solver",
      label: "Math & Physics",
      icon: <Zap className="h-3 w-3" />,
    },
    { id: "coder", label: "PyTorch", icon: <Code2 className="h-3 w-3" /> },
    {
      id: "quizzer",
      label: "Exam MCQs",
      icon: <CheckCircle className="h-3 w-3" />,
    },
    { id: "bilingual", label: "Urdu", icon: <Languages className="h-3 w-3" /> },
  ];

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => { setActivated(true); setIsOpen(true); }}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full border border-slate-700/60 bg-[#0F172A] px-4 py-3 text-white shadow-xl shadow-slate-900/25 transition-all duration-200 hover:scale-105 hover:bg-[#1E293B] hover:shadow-2xl active:scale-95 group cursor-pointer"
          title="Ask TOI"
        >
          <div className="relative flex items-center justify-center">
            <span className="absolute -inset-1 rounded-full border border-[#00D2B4]/40 border-dashed animate-[spin_12s_linear_infinite]" />
            <Bot className="h-5 w-5 text-[#00D2B4]" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
          </div>
          <span className="text-xs sm:text-sm font-bold tracking-wide">
            Ask TOI
          </span>
        </button>
      )}

      {/* Chat Window Modal */}
      {isOpen && (
        <div
          className={`fixed z-50 flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-[#f8fafc] shadow-2xl transition-all duration-300 ${
            isExpanded
              ? "inset-4 md:inset-10"
              : "bottom-5 right-5 w-[94vw] sm:w-[440px] h-[600px] max-h-[88vh]"
          }`}
          {...photo.dragHandlers}
        >
          <PhotoDropOverlay visible={photo.isDragging} />
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 bg-[#0F172A] px-4 py-3 text-white shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-[#00D2B4] shadow-xs">
                <Bot className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs sm:text-sm font-bold tracking-tight truncate">
                    TOI
                  </h3>
                  <span className="rounded bg-[#00D2B4]/20 border border-[#00D2B4]/30 px-1.5 py-0.2 text-[9px] font-semibold text-[#00D2B4]">
                    Online
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 truncate">
                  Theory of Intelligence AI Companion
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {/* Launch Full Workstation Link */}
              <Link
                href="/ai-tutor"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#00D2B4] transition flex items-center gap-1 text-[11px] font-mono"
                title="Launch full dedicated workstation"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Hub</span>
              </Link>
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                title={isExpanded ? "Collapse" : "Expand"}
              >
                {isExpanded ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={clearHistory}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-rose-300 transition cursor-pointer"
                title="Reset conversation"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                title="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Compact Role Persona Bar without ugly scrollbars */}
          <div className="flex items-center justify-between border-b border-slate-200/80 bg-white px-3 py-1.5 text-xs shrink-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1.5">
              Persona:
            </span>
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
              {ROLES.map((r) => {
                const isSelected = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`inline-flex items-center gap-1 shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                      isSelected
                        ? "bg-[#0F172A] text-[#00D2B4] shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
                    }`}
                  >
                    <span>{r.icon}</span>
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unified Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {/* Claude-style mini intro on fresh conversation */}
            {messages.length <= 1 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center px-4 space-y-2.5 animate-in fade-in zoom-in-95 duration-200">
                <div className="h-11 w-11 rounded-2xl bg-[#0F172A] text-[#00D2B4] flex items-center justify-center shadow-md border border-slate-800">
                  <Bot className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-[#0F172A]">
                  Welcome to TOI
                </h4>
                <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                  How can I help you explore physics, mathematical proofs, or AI
                  systems today?
                </p>
              </div>
            ) : (
              messages.map((m) => <ChatMessageBubble key={m.id} message={m} />)
            )}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] text-[#00D2B4] shadow-xs">
                  <Bot className="h-4 w-4 animate-spin" />
                </div>
                <div className="flex items-center gap-1 rounded-2xl border border-slate-200/90 bg-white px-3 py-2 shadow-xs">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-bounce" />
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-bounce [animation-delay:0.2s]" />
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-bounce [animation-delay:0.4s]" />
                  <span className="ml-1 text-[11px] text-slate-600 font-medium">
                    TOI is deriving...
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions Touching Chat Box Top Edge */}
          {!showInlineSignIn && messages.length <= 1 && (
            <div className="px-3 pt-2 pb-0.5 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 shrink-0 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[#00D2B4]" />
              </span>
              <div className="flex items-center gap-1.5 shrink-0 flex-nowrap">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => sendMessage(s.prompt)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-white hover:border-[#00D2B4] px-2.5 py-0.5 text-[11px] font-medium text-slate-700 hover:text-[#00A890] transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span className="text-xs">{s.icon}</span>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Clean Input Box or inline signup wall */}
          <div className="border-t border-slate-200/80 p-3 bg-white shrink-0 shadow-lg space-y-2">
            {showInlineSignIn ? (
              <TutorSignInCard
                compact
                redirectPath={pathname || "/ai-tutor"}
                onBeforeSignIn={persistConversationForSignIn}
                onAskAnother={openSignInModal}
              />
            ) : (
              <>
                {showCounter && (
                  <div className="mb-1.5">
                    <TutorFreeQuestionCounter remaining={remainingQuestions} />
                  </div>
                )}
                <PhotoDoubtControls
                  compact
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
                <div className="relative flex items-end rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-1.5 focus-within:bg-white focus-within:border-[#00D2B4] focus-within:shadow-xs transition-all">
                  <textarea
                    ref={textareaRef}
                    value={inputPrompt}
                    onChange={(e) => {
                      setInputPrompt(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = `${Math.min(e.target.scrollHeight, 100)}px`;
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      photo.attachment
                        ? "Add a note or send the photo..."
                        : "Ask TOI about physics, math, PyTorch, derivations..."
                    }
                    rows={1}
                    className="w-full resize-none border-0 bg-transparent px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none max-h-[100px] leading-relaxed"
                  />
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={(!inputPrompt.trim() && !photo.attachment) || isLoading || authStatus === "loading" || photo.isPreparing}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-white hover:bg-[#1E293B] border border-slate-800 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer active:scale-95"
                    title="Send message"
                  >
                    <Send className="h-3.5 w-3.5 text-[#00D2B4]" />
                  </button>
                </div>
                <p className="mt-1 text-center text-[9px] font-mono text-slate-400">
                  Photo Doubt: camera, upload, drop, or paste • Enter to send
                </p>
              </>
            )}
          </div>
        </div>
      )}
      <TutorSignInModal
        open={signInModalOpen}
        redirectPath={pathname || "/ai-tutor"}
        onBeforeSignIn={persistConversationForSignIn}
        onClose={closeSignInModal}
      />
    </>
  );
}
