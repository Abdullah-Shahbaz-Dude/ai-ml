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
  Zap,
  HelpCircle,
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
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
          <Bot className="h-4 w-4" />
        </div>
      )}

      <div
        className={`relative max-w-[85%] rounded-2xl p-4 shadow-xs leading-relaxed ${
          isBot
            ? "border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            : "bg-indigo-600 text-white shadow-indigo-600/20"
        }`}
      >
        {/* Role Persona Tag */}
        {isBot && message.roleMode && (
          <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-1.5 text-[10px] font-semibold text-slate-400">
            <span className="flex items-center gap-1 uppercase tracking-wider text-indigo-600">
              <Sparkles className="h-3 w-3" />
              {message.roleMode} mode
            </span>
            {message.model && <span className="font-mono">{message.model}</span>}
          </div>
        )}

        {/* Content */}
        {isBot ? (
          <div
            className="prose prose-sm max-w-none text-slate-800 dark:text-slate-200 prose-pre:bg-slate-900 prose-pre:text-slate-100"
            dangerouslySetInnerHTML={{
              __html: parseMathMarkdown(message.content),
            }}
          />
        ) : (
          <p className="whitespace-pre-wrap">{message.content}</p>
        )}

        {/* Action Toolbar for AI message */}
        {isBot && (
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-slate-400">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] hover:bg-slate-100 hover:text-slate-700 transition"
                title="Copy to clipboard"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                {copied ? "Copied" : "Copy"}
              </button>

              <button
                onClick={handleToggleSpeak}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] hover:bg-slate-100 hover:text-slate-700 transition"
                title="Voice narration"
              >
                {isSpeaking ? (
                  <VolumeX className="h-3 w-3 text-indigo-600 animate-pulse" />
                ) : (
                  <Volume2 className="h-3 w-3" />
                )}
                {isSpeaking ? "Stop" : "Listen"}
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setFeedback("liked")}
                className={`rounded p-1 transition ${
                  feedback === "liked" ? "text-emerald-600 bg-emerald-50" : "hover:text-slate-700 hover:bg-slate-100"
                }`}
                title="Helpful"
              >
                <ThumbsUp className="h-3 w-3" />
              </button>
              <button
                onClick={() => setFeedback("disliked")}
                className={`rounded p-1 transition ${
                  feedback === "disliked" ? "text-rose-600 bg-rose-50" : "hover:text-slate-700 hover:bg-slate-100"
                }`}
                title="Needs improvement"
              >
                <ThumbsDown className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {!isBot && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
};
