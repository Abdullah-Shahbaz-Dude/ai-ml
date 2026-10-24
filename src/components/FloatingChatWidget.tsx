"use client";

import React, { useState, useRef, useEffect } from "react";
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
  ChevronDown,
  Languages,
  Code2,
  CheckCircle,
} from "lucide-react";
import { useGeminiChat, ChatRole, STARTER_PROMPTS } from "@/lib/useGeminiChat";
import { ChatMessageBubble } from "./ChatMessageBubble";

export function FloatingChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputPrompt, setInputPrompt] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    isLoading,
    role,
    setRole,
    sendMessage,
    clearHistory,
  } = useGeminiChat();

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  const handleSend = () => {
    if (!inputPrompt.trim() || isLoading) return;
    sendMessage(inputPrompt);
    setInputPrompt("");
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
    { id: "mentor", label: "Ustadh IlmAI (Mentor)", icon: <GraduationCap className="h-3 w-3" /> },
    { id: "problem_solver", label: "Derivations & Numericals", icon: <Zap className="h-3 w-3" /> },
    { id: "coder", label: "PyTorch & Systems Coder", icon: <Code2 className="h-3 w-3" /> },
    { id: "quizzer", label: "Exam Quizzer", icon: <CheckCircle className="h-3 w-3" /> },
    { id: "bilingual", label: "Urdu / Roman Urdu", icon: <Languages className="h-3 w-3" /> },
  ];

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full border border-slate-700/60 bg-[#0F172A] px-4 py-3 text-white shadow-xl shadow-slate-900/25 transition-all duration-200 hover:scale-105 hover:bg-[#1E293B] hover:shadow-2xl active:scale-95 group cursor-pointer"
          title="Ask Ustadh IlmAI"
        >
          <div className="relative flex items-center justify-center">
            <span className="absolute -inset-1 rounded-full border border-[#00D2B4]/40 border-dashed animate-[spin_12s_linear_infinite]" />
            <Bot className="h-5 w-5 text-[#00D2B4]" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
          </div>
          <span className="text-xs sm:text-sm font-bold tracking-wide">
            Ask AI Tutor
          </span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-mono font-medium text-[#00D2B4] hidden sm:inline border border-white/10">
            Gemini
          </span>
        </button>
      )}

      {/* Chat Window Modal */}
      {isOpen && (
        <div
          className={`fixed z-50 flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl transition-all duration-300 dark:border-slate-800 dark:bg-slate-900 ${
            isExpanded
              ? "inset-4 md:inset-10"
              : "bottom-4 right-4 w-[95vw] sm:w-[420px] h-[580px] max-h-[88vh]"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 bg-[#0F172A] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-[#00D2B4] shadow-xs">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs sm:text-sm font-bold tracking-tight">Ustadh IlmAI</h3>
                  <span className="rounded bg-[#00D2B4]/20 border border-[#00D2B4]/30 px-1.5 py-0.2 text-[9px] font-semibold text-[#00D2B4]">
                    Online
                  </span>
                </div>
                <p className="text-[10px] text-slate-300">
                  Pakistani STEM & AI Engineering Companion
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition"
                title={isExpanded ? "Collapse" : "Expand"}
              >
                {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                onClick={clearHistory}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-rose-300 transition"
                title="Clear conversation"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition"
                title="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Role Persona Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-100 bg-slate-50 px-3 py-2 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
              Role:
            </span>
            {ROLES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRole(r.id)}
                className={`inline-flex items-center gap-1 shrink-0 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                  role === r.id
                    ? "bg-[#0F172A] text-[#00D2B4] border border-[#00D2B4]/30 shadow-xs font-bold"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {r.icon}
                {r.label}
              </button>
            ))}
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m) => (
              <ChatMessageBubble key={m.id} message={m} />
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] text-[#00D2B4]">
                  <Bot className="h-4 w-4 animate-spin" />
                </div>
                <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xs">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-bounce" />
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-bounce [animation-delay:0.2s]" />
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-bounce [animation-delay:0.4s]" />
                  <span className="ml-1 text-[11px] text-slate-500 font-medium">Ustadh is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Starter Prompts (if only welcome message) */}
          {messages.length <= 1 && (
            <div className="border-t border-slate-100 bg-slate-50/50 p-2 overflow-x-auto">
              <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Suggested questions:
              </p>
              <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto">
                {STARTER_PROMPTS.map((sp, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendMessage(sp.prompt)}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 text-left text-[11px] text-slate-700 hover:border-[#00D2B4]/50 hover:bg-teal-50/30 transition cursor-pointer"
                  >
                    <span className="text-sm shrink-0">{sp.icon}</span>
                    <span className="line-clamp-1 font-medium">{sp.prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Box */}
          <div className="border-t border-slate-100 p-3 bg-white dark:bg-slate-900">
            <div className="relative flex items-end rounded-2xl border border-slate-200 bg-slate-50 p-1.5 focus-within:border-[#00D2B4] focus-within:ring-1 focus-within:ring-[#00D2B4] dark:border-slate-800 dark:bg-slate-800">
              <textarea
                ref={textareaRef}
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about 9th-12th physics/math, PyTorch, backprop, or exam traps..."
                rows={1}
                className="w-full resize-none border-0 bg-transparent px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none dark:text-slate-100"
              />
              <button
                onClick={handleSend}
                disabled={!inputPrompt.trim() || isLoading}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-white hover:bg-[#1E293B] border border-slate-700 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
                title="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1 text-center text-[9px] text-slate-400">
              Powered by Google Gemini 2.5 Flash • Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>
      )}
    </>
  );
}
