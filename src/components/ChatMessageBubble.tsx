"use client";

import React, { useState } from "react";
import { ChatMessage } from "@/lib/useGeminiChat";
import { parseMathMarkdown } from "@/lib/katexHelper";
import {
  Bot,
  User,
  Copy,
  Check,
  Volume2,
  VolumeX,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
} from "lucide-react";

interface ChatMessageBubbleProps {
  message: ChatMessage;
  onSelectPrompt?: (prompt: string) => void;
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  onSelectPrompt,
}) => {
  const isBot = message.role === "model";
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [feedback, setFeedback] = useState<"liked" | "disliked" | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Speech synthesis is not supported in this browser.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanSpeech = message.content
      .replace(/```[\s\S]*?```/g, "Code block omitted.")
      .replace(/\$\$([\s\S]*?)\$\$/g, "mathematical formula $1")
      .replace(/\$([^\$\n]+?)\$/g, "$1")
      .replace(/[*_#`~>]/g, "");

    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className={`flex gap-3 ${isBot ? "justify-start" : "justify-end"} text-xs sm:text-sm`}>
      {isBot && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-[#00D2B4] shadow-xs border border-slate-700/40">
          <Bot className="h-4 w-4" />
        </div>
      )}

      <div
        className={`relative max-w-[85%] rounded-2xl p-4 sm:p-5 shadow-xs leading-relaxed ${
          isBot
            ? "border border-slate-200/90 bg-white text-slate-800 shadow-sm"
            : "bg-[#0F172A] text-white shadow-md border border-slate-800"
        }`}
      >
        {/* Role Persona Tag */}
        {isBot && message.roleMode && (
          <div className="mb-2.5 flex items-center justify-between border-b border-slate-100 pb-2 text-[10px] font-semibold text-slate-400">
            <span className="flex items-center gap-1.5 uppercase tracking-wider text-[#0F766E] font-bold">
              <Sparkles className="h-3 w-3 text-[#00D2B4]" />
              {message.roleMode} mode
            </span>
            {message.model && (
              <span className="font-mono text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                {message.model}
              </span>
            )}
          </div>
        )}

        {/* Content */}
        {isBot ? (
          <div
            className="prose prose-sm max-w-none text-slate-800 prose-p:text-slate-800 prose-p:leading-relaxed prose-headings:text-[#0F172A] prose-strong:text-[#0F172A] prose-strong:font-bold prose-code:text-[#0F172A] prose-code:bg-slate-100 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-pre:bg-[#0F172A] prose-pre:text-slate-100 prose-pre:rounded-xl prose-pre:border prose-pre:border-slate-800"
            dangerouslySetInnerHTML={{
              __html: parseMathMarkdown(message.content),
            }}
          />
        ) : (
          <div className="space-y-2">
            {message.imagePreviewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={message.imagePreviewUrl}
                alt="Uploaded question or solution"
                className="max-h-40 w-auto max-w-full rounded-xl border border-white/15 object-contain bg-black/20"
              />
            )}
            {(message.board || message.solverMode) && (
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#00D2B4]">
                {message.solverMode === "grade" ? "Grade attempt" : "Solve question"}
                {message.board === "punjab"
                  ? " · Punjab Board"
                  : message.board === "federal"
                    ? " · Federal Board"
                    : message.board === "general"
                      ? " · General"
                      : ""}
              </p>
            )}
            <p className="whitespace-pre-wrap font-medium text-white">{message.content}</p>
          </div>
        )}

        {/* Action Toolbar for AI message */}
        {isBot && (
          <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-slate-400">
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
                title="Copy to clipboard"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>

              <button
                onClick={handleToggleSpeak}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
                title="Voice narration"
              >
                {isSpeaking ? (
                  <VolumeX className="h-3.5 w-3.5 text-[#00A890] animate-pulse" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                <span>{isSpeaking ? "Stop" : "Listen"}</span>
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setFeedback("liked")}
                className={`rounded-lg p-1.5 transition cursor-pointer ${
                  feedback === "liked" ? "text-emerald-600 bg-emerald-50" : "hover:text-slate-700 hover:bg-slate-100"
                }`}
                title="Helpful"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setFeedback("disliked")}
                className={`rounded-lg p-1.5 transition cursor-pointer ${
                  feedback === "disliked" ? "text-rose-600 bg-rose-50" : "hover:text-slate-700 hover:bg-slate-100"
                }`}
                title="Needs improvement"
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {!isBot && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-[#0F172A] font-bold shadow-xs">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
};
