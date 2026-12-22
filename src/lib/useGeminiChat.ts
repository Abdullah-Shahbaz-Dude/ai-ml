"use client";

import { useState, useEffect, useCallback } from "react";
import {
  defaultPhotoPrompt,
  type ChatImagePayload,
  type ExamBoard,
  type PhotoSolverMode,
} from "@/lib/ai/photoDoubt";

export type ChatRole = "mentor" | "problem_solver" | "coder" | "quizzer" | "bilingual";

export type GeminiModelId =
  | "gemini-3.8-flash"
  | "gemini-3.5-flash-lite"
  | "gemini-3.1-flash-lite"
  | "gemini-3-flash-preview"
  | "gemini-2.5-pro";

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: number;
  model?: string;
  roleMode?: ChatRole;
  isStreaming?: boolean;
  imagePreviewUrl?: string;
  board?: ExamBoard;
  solverMode?: PhotoSolverMode;
}

export interface SendMessageOptions {
  contextOverride?: string;
  image?: ChatImagePayload & { previewUrl?: string };
  board?: ExamBoard;
  solverMode?: PhotoSolverMode;
}

export const DEFAULT_WELCOME_MESSAGE: ChatMessage = {
  id: "welcome-msg",
  role: "model",
  content: `Welcome to **TOI**! What concept, derivation, or implementation would you like to explore today?`,
  timestamp: Date.now(),
  model: "gemini-3.8-flash",
  roleMode: "mentor",
};

export interface SuggestionChip {
  id: string;
  icon: string;
  label: string;
  prompt: string;
}

export function getPageSuggestions(pathname: string = ""): SuggestionChip[] {
  if (pathname.startsWith("/academy")) {
    return [
      {
        id: "acad-1",
        icon: "📐",
        label: "Matrices to GPU Tensors",
        prompt:
          "Explain how Class 9 Matrices (Cramer's Rule & Inverses) directly power GPU operations and tensor math in modern AI neural networks.",
      },
      {
        id: "acad-2",
        icon: "⚡",
        label: "Equations of Motion",
        prompt:
          "Derive the equations of motion for Class 11 Physics and explain how physics engines compute velocity using numerical integration.",
      },
      {
        id: "acad-3",
        icon: "📝",
        label: "Physics Concept Quiz",
        prompt:
          "Quiz me with 3 challenging conceptual questions from 11th Class Physics Chapter 3 (Motion & Force). Don't give answers immediately!",
      },
      {
        id: "acad-4",
        icon: "⚛️",
        label: "Work-Energy Theorem",
        prompt:
          "Derive the Work-Energy Principle from first principles and link it to loss minimization in gradient descent.",
      },
    ];
  }

  if (pathname.startsWith("/ai-lab")) {
    return [
      {
        id: "lab-1",
        icon: "🌀",
        label: "Eigenvector Mixing Intuition",
        prompt:
          "Explain intuitively how eigenvectors and eigenvalues stretch coordinate systems in linear transformations.",
      },
      {
        id: "lab-2",
        icon: "📊",
        label: "Loss Landscape Geometry",
        prompt:
          "Explain how momentum and learning rates alter the trajectory down non-convex loss surfaces.",
      },
      {
        id: "lab-3",
        icon: "🧠",
        label: "Perceptron Boundary",
        prompt:
          "How does a single perceptron compute a linear hyperplane, and why did XOR require multi-layer networks?",
      },
    ];
  }

  if (pathname.startsWith("/papers")) {
    return [
      {
        id: "paper-1",
        icon: "📄",
        label: "Attention Is All You Need",
        prompt:
          "Deconstruct the key architectural breakthroughs in Vaswani et al. (2017) 'Attention Is All You Need'.",
      },
      {
        id: "paper-2",
        icon: "🔬",
        label: "ResNet Skip Connections",
        prompt:
          "Why do residual skip connections prevent vanishing gradients in deep networks? Derive the gradient flow.",
      },
      {
        id: "paper-3",
        icon: "⚡",
        label: "Diffusion & Thermodynamics",
        prompt:
          "Explain how non-equilibrium thermodynamics directly inspires denoising score-based diffusion models.",
      },
    ];
  }

  if (pathname.startsWith("/ai-ml")) {
    return [
      {
        id: "ml-1",
        icon: "🧠",
        label: "Derive Self-Attention",
        prompt:
          "Derive Scaled Dot-Product Attention: Attention(Q,K,V) = softmax((QK^T)/sqrt(d_k))V and explain what each matrix represents.",
      },
      {
        id: "ml-2",
        icon: "📉",
        label: "Backprop Chain Rule Proof",
        prompt:
          "Derive backpropagation from the multivariable chain rule step-by-step for a 2-layer neural network.",
      },
      {
        id: "ml-3",
        icon: "🐍",
        label: "Autograd from Scratch",
        prompt:
          "Write a clean autograd engine from scratch in pure Python with a computational graph DAG and backward() pass.",
      },
      {
        id: "ml-4",
        icon: "⚡",
        label: "KV-Cache VRAM Math",
        prompt:
          "Calculate the exact VRAM memory required for the KV-cache of an 8B LLaMA model at 4096 context length.",
      },
    ];
  }

  // Default general chips for /ai-tutor and other pages
  return [
    {
      id: "gen-1",
      icon: "🧠",
      label: "Derive Self-Attention",
      prompt:
        "Derive Scaled Dot-Product Attention: Attention(Q,K,V) = softmax((QK^T)/sqrt(d_k))V and explain what each matrix intuitively represents.",
    },
    {
      id: "gen-2",
      icon: "📉",
      label: "Backprop Chain Rule",
      prompt:
        "Derive backpropagation from the multivariable chain rule step-by-step for a 2-layer neural network.",
    },
    {
      id: "gen-3",
      icon: "🐍",
      label: "Autograd DAG in Python",
      prompt:
        "Write a clean autograd engine from scratch in pure Python with a Value node and backward() pass.",
    },
    {
      id: "gen-4",
      icon: "📐",
      label: "Matrices to GPU Tensors",
      prompt:
        "Explain how Class 9 Matrices (Cramer's Rule & Inverses) directly power GPU operations and weights in modern AI neural networks.",
    },
    {
      id: "gen-5",
      icon: "⚡",
      label: "Diffusion & Brownian Motion",
      prompt:
        "Explain the connection between Langevin dynamics, Brownian motion, and modern diffusion models.",
    },
  ];
}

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
];

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  role: ChatRole;
  model: GeminiModelId;
}

const SESSIONS_STORAGE_KEY = "firstprinciples:gemini_sessions_v2";
const LEGACY_STORAGE_KEY = "firstprinciples:gemini_chat_history_v1";
const CURRENT_SESSION_STORAGE_KEY = "firstprinciples:gemini_current_session_v1";
const ANONYMOUS_CONVERSATION_SNAPSHOT_KEY =
  "firstprinciples:anonymous_tutor_conversation_v1";

function createDefaultSession(role: ChatRole = "mentor", model: GeminiModelId = "gemini-3.8-flash"): ChatSession {
  return {
    id: `session-${Date.now()}`,
    title: "New Conversation",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [DEFAULT_WELCOME_MESSAGE],
    role,
    model,
  };
}

export function useGeminiChat(initialContext: string = "") {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    if (typeof window === "undefined") return [createDefaultSession()];
    try {
      const snapshotRaw = localStorage.getItem(ANONYMOUS_CONVERSATION_SNAPSHOT_KEY);
      if (snapshotRaw) {
        const snapshot = JSON.parse(snapshotRaw) as { sessions?: ChatSession[] };
        if (Array.isArray(snapshot?.sessions) && snapshot.sessions.length > 0) {
          return snapshot.sessions;
        }
      }
      const stored = localStorage.getItem(SESSIONS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: ChatSession) => ({
            ...s,
            messages: s.messages.map((m) =>
              m.id === "welcome-msg" || m.content.includes("Assalam-o-Alaikum")
                ? { ...m, content: DEFAULT_WELCOME_MESSAGE.content }
                : m
            ),
          }));
        }
      }
      // Migrate legacy single session if present
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const legacyMsgs = JSON.parse(legacy);
        if (Array.isArray(legacyMsgs) && legacyMsgs.length > 0) {
          const firstUserMsg = legacyMsgs.find((m: ChatMessage) => m.role === "user");
          const title = firstUserMsg ? firstUserMsg.content.slice(0, 34) : "Previous Chat";
          return [{
            id: `session-migrated-${Date.now()}`,
            title,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            messages: legacyMsgs,
            role: "mentor",
            model: "gemini-3.5-flash-lite",
          }];
        }
      }
    } catch (e) {
      console.error("Error loading chat sessions", e);
    }
    return [createDefaultSession()];
  });

  const [currentSessionId, setCurrentSessionId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const snapshotRaw = localStorage.getItem(ANONYMOUS_CONVERSATION_SNAPSHOT_KEY);
        if (snapshotRaw) {
          const snapshot = JSON.parse(snapshotRaw) as {
            sessions?: ChatSession[];
            currentSessionId?: string;
          };
          if (snapshot?.currentSessionId && snapshot.sessions?.some((s) => s.id === snapshot.currentSessionId)) {
            return snapshot.currentSessionId;
          }
        }
        const storedId = localStorage.getItem(CURRENT_SESSION_STORAGE_KEY);
        if (storedId && sessions.some((s) => s.id === storedId)) {
          return storedId;
        }
      } catch {
        // Fall through to the first session.
      }
    }
    return sessions[0]?.id || `session-${Date.now()}`;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeContext, setActiveContext] = useState<string>(initialContext);

  // Active session helper
  const currentSession = sessions.find((s) => s.id === currentSessionId) || sessions[0] || createDefaultSession();
  const messages = currentSession.messages;
  const role = currentSession.role;
  const model = currentSession.model;

  // Restore a conversation saved immediately before sign-in, then persist.
  useEffect(() => {
    try {
      const snapshotRaw = localStorage.getItem(ANONYMOUS_CONVERSATION_SNAPSHOT_KEY);
      if (snapshotRaw) {
        const snapshot = JSON.parse(snapshotRaw) as {
          sessions?: ChatSession[];
          currentSessionId?: string;
        };
        if (Array.isArray(snapshot?.sessions) && snapshot.sessions.length > 0) {
          const snapshotHasUser = snapshot.sessions.some((session) =>
            session.messages.some((message) => message.role === "user"),
          );
          const currentHasUser = sessions.some((session) =>
            session.messages.some((message) => message.role === "user"),
          );
          if (snapshotHasUser && !currentHasUser) {
            setSessions(snapshot.sessions);
            if (
              snapshot.currentSessionId &&
              snapshot.sessions.some((session) => session.id === snapshot.currentSessionId)
            ) {
              setCurrentSessionId(snapshot.currentSessionId);
            }
          }
        }
        localStorage.removeItem(ANONYMOUS_CONVERSATION_SNAPSHOT_KEY);
      }
    } catch (e) {
      console.error("Error restoring tutor conversation", e);
    }
    // Restore once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist sessions
  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
      localStorage.setItem(CURRENT_SESSION_STORAGE_KEY, currentSessionId);
    } catch (e) {
      console.error("Error saving chat sessions", e);
      try {
        const slimSessions = sessions.map((session) => ({
          ...session,
          messages: session.messages.map((message) => {
            const rest = { ...message };
            delete rest.imagePreviewUrl;
            return rest;
          }),
        }));
        localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(slimSessions));
      } catch (slimError) {
        console.error("Error saving slim chat sessions", slimError);
      }
    }
  }, [sessions, currentSessionId]);

  // Update role for active session
  const setRole = useCallback((newRole: ChatRole) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === currentSessionId ? { ...s, role: newRole, updatedAt: Date.now() } : s
      )
    );
  }, [currentSessionId]);

  // Update model for active session
  const setModel = useCallback((newModel: GeminiModelId) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === currentSessionId ? { ...s, model: newModel, updatedAt: Date.now() } : s
      )
    );
  }, [currentSessionId]);

  // Start a fresh conversation
  const createNewChat = useCallback((initialRole: ChatRole = "mentor", initialModel: GeminiModelId = "gemini-3.8-flash") => {
    const newSession = createDefaultSession(initialRole, initialModel);
    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setError(null);
    return newSession.id;
  }, []);

  // Switch to another session
  const switchSession = useCallback((sessionId: string) => {
    if (sessions.some((s) => s.id === sessionId)) {
      setCurrentSessionId(sessionId);
      setError(null);
    }
  }, [sessions]);

  // Delete a session
  const deleteSession = useCallback((sessionId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== sessionId);
      if (filtered.length === 0) {
        const fresh = createDefaultSession();
        setCurrentSessionId(fresh.id);
        return [fresh];
      }
      if (sessionId === currentSessionId) {
        setCurrentSessionId(filtered[0].id);
      }
      return filtered;
    });
  }, [currentSessionId]);

  // Rename a session
  const renameSession = useCallback((sessionId: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, title: newTitle.trim() } : s))
    );
  }, []);

  // Send message in active session
  const sendMessage = useCallback(
    async (
      userText: string,
      contextOverrideOrOptions?: string | SendMessageOptions,
    ): Promise<{ ok: boolean; quotaExceeded?: boolean; anonymousLimit?: boolean }> => {
      const options: SendMessageOptions =
        typeof contextOverrideOrOptions === "string"
          ? { contextOverride: contextOverrideOrOptions }
          : contextOverrideOrOptions || {};

      const attachedImage = options.image;
      const board = options.board || "punjab";
      const solverMode = options.solverMode || "solve";
      const trimmed = userText.trim();
      const content =
        trimmed ||
        (attachedImage ? defaultPhotoPrompt(solverMode, board) : "");

      if (!content || isLoading) return { ok: false };

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        timestamp: Date.now(),
        roleMode: role,
        model,
        imagePreviewUrl: attachedImage?.previewUrl,
        board: attachedImage ? board : undefined,
        solverMode: attachedImage ? solverMode : undefined,
      };

      const updatedMessages = [...messages, userMsg];

      // Auto-title if it's the first user message
      const shouldAutoTitle = currentSession.title === "New Conversation";
      const titleSource = trimmed || (attachedImage ? "Photo doubt" : content);
      const newTitle = shouldAutoTitle
        ? titleSource.replace(/^[^a-zA-Z0-9]+/, "").slice(0, 36) + (titleSource.length > 36 ? "..." : "")
        : currentSession.title;

      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSessionId
            ? {
                ...s,
                title: newTitle,
                messages: updatedMessages,
                updatedAt: Date.now(),
              }
            : s
        )
      );

      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: updatedMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            role: attachedImage ? "problem_solver" : role,
            context: options.contextOverride || activeContext,
            ...(attachedImage
              ? {
                  image: {
                    mimeType: attachedImage.mimeType,
                    data: attachedImage.data,
                  },
                  board,
                  solverMode,
                }
              : {}),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          const anonymousLimit =
            res.status === 429 && data?.code === "ANONYMOUS_CHAT_LIMIT";
          if (anonymousLimit) {
            setSessions((prev) =>
              prev.map((s) =>
                s.id === currentSessionId
                  ? {
                      ...s,
                      messages: s.messages.filter((m) => m.id !== userMsg.id),
                      updatedAt: Date.now(),
                    }
                  : s
              )
            );
            setError(null);
            return { ok: false, quotaExceeded: true, anonymousLimit: true };
          }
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

        setSessions((prev) =>
          prev.map((s) =>
            s.id === currentSessionId
              ? {
                  ...s,
                  messages: [...s.messages, botMsg],
                  updatedAt: Date.now(),
                }
              : s
          )
        );
        return { ok: true };
      } catch (err: unknown) {
        console.error("Chat error:", err);
        const message =
          err instanceof Error ? err.message : "Something went wrong.";
        setError(message);
        const fallbackMsg: ChatMessage = {
          id: `bot-err-${Date.now()}`,
          role: "model",
          content: `⚠️ Error: ${message || "Unable to reach AI tutor. Please check your network or API key."}`,
          timestamp: Date.now(),
          model,
          roleMode: role,
        };
        setSessions((prev) =>
          prev.map((s) =>
            s.id === currentSessionId
              ? {
                  ...s,
                  messages: [...s.messages, fallbackMsg],
                  updatedAt: Date.now(),
                }
              : s
          )
        );
        return { ok: false };
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading, role, model, activeContext, currentSession, currentSessionId]
  );

  const clearHistory = useCallback(() => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === currentSessionId
          ? {
              ...s,
              title: "New Conversation",
              messages: [DEFAULT_WELCOME_MESSAGE],
              updatedAt: Date.now(),
            }
          : s
      )
    );
  }, [currentSessionId]);

  return {
    sessions,
    currentSessionId,
    createNewChat,
    switchSession,
    deleteSession,
    renameSession,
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
