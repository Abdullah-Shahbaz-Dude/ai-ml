"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export type ChatRole = "mentor" | "problem_solver" | "coder" | "quizzer" | "bilingual";

export type GeminiModelId =
  | "gemini-2.5-flash"
  | "gemini-2.0-flash"
  | "gemini-1.5-flash"
  | "gemini-2.5-pro";

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: number;
  model?: string;
  roleMode?: ChatRole;
  isStreaming?: boolean;
}

export const DEFAULT_WELCOME_MESSAGE: ChatMessage = {
  id: "welcome-msg",
  role: "model",
  content: `Assalam-o-Alaikum! I am **Ustadh IlmAI**, your personalized AI learning companion for Pakistani STEM (Grades 9–12 FBISE/Punjab) and Modern AI/ML Engineering.\n\nWhether you need help with:\n- 📐 **FSc / Matric Numericals & Proofs** (Physics, Math, Chemistry, Computer Science)\n- 🧠 **AI/ML Track Concepts** (Python, Linear Algebra, PyTorch, Transformers, MLOps)\n- 💻 **Debugging Python Code or Building ML Pipelines**\n- 🎯 **Exam Practice & Conceptual Quiz**\n\nAsk me any question below, or select a suggested topic!`,
  timestamp: Date.now(),
  model: "gemini-2.5-flash",
  roleMode: "mentor",
};

export const STARTER_PROMPTS = [
  {
    category: "Academic 9–12",
    icon: "📐",
    title: "Matrices & Linear Algebra",
    prompt:
      "Explain how Class 9 Matrices (Cramer's Rule & Inverse Matrix) directly power GPU operations and weights in modern AI neural networks.",
  },
  {
    category: "Academic 9–12",
    icon: "⚡",
    title: "Equations of Motion",
    prompt:
      "Derive the equations of motion for Class 11 Physics and explain how physics engines (like Unreal Engine) calculate velocity using Euler integration.",
  },
  {
    category: "AI / ML Track",
    icon: "🧠",
    title: "Transformer Self-Attention",
    prompt:
      "Derive Scaled Dot-Product Attention: Attention(Q,K,V) = softmax((QK^T)/sqrt(d_k))V and explain what each matrix intuitively represents.",
  },
  {
    category: "AI / ML Track",
    icon: "🐍",
    title: "PyTorch Training Loop",
    prompt:
      "Write a clean PyTorch training loop from scratch with loss.backward(), optimizer.step(), and explain how autograd builds the computational graph.",
  },
  {
    category: "Exam Prep",
    icon: "📝",
    title: "Board Exam Trap Questions",
    prompt:
      "Quiz me with 3 challenging conceptual questions from 11th Class Physics Chapter 3 (Motion & Force). Don't give answers immediately!",
  },
];

const CHAT_STORAGE_KEY = "firstprinciples:gemini_chat_history_v1";

export function useGeminiChat(initialContext: string = "") {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window === "undefined") return [DEFAULT_WELCOME_MESSAGE];
    try {
      const stored = localStorage.getItem(CHAT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error("Error reading chat history", e);
    }
    return [DEFAULT_WELCOME_MESSAGE];
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState<ChatRole>("mentor");
  const [model, setModel] = useState<GeminiModelId>("gemini-2.5-flash");
  const [activeContext, setActiveContext] = useState<string>(initialContext);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.error("Error saving chat history", e);
    }
  }, [messages]);

  const sendMessage = useCallback(
    async (userText: string, contextOverride?: string) => {
      if (!userText.trim() || isLoading) return;

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: userText.trim(),
        timestamp: Date.now(),
        roleMode: role,
        model,
      };

      const newMessages = [...messages, userMsg];
      setMessages(newMessages);
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: newMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            role,
            model,
            context: contextOverride || activeContext,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to get AI response");
        }

        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          role: "model",
          content: data.reply || "No response received.",
          timestamp: Date.now(),
          model: data.model || model,
          roleMode: role,
        };

        setMessages((prev) => [...prev, botMsg]);
      } catch (err: any) {
        console.error("Chat error:", err);
        setError(err.message || "Something went wrong.");
        const fallbackMsg: ChatMessage = {
          id: `bot-err-${Date.now()}`,
          role: "model",
          content: `⚠️ Error: ${err.message || "Unable to reach AI tutor. Please check your network or API key."}`,
          timestamp: Date.now(),
          model,
          roleMode: role,
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading, role, model, activeContext]
  );

  const clearHistory = useCallback(() => {
    setMessages([DEFAULT_WELCOME_MESSAGE]);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch (e) {
      console.error("Error clearing chat history", e);
    }
  }, []);

  return {
    messages,
    isLoading,
    error,
    role,
    setRole,
    model,
    setModel,
    activeContext,
    setActiveContext,
    sendMessage,
    clearHistory,
  };
}
