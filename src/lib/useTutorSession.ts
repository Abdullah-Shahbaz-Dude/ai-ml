"use client";

import { useCallback, useEffect, useState } from "react";
import { clearAnonymousConversationSnapshot } from "@/lib/tutor/anonymousGateStorage";

export type TutorAuthStatus = "loading" | "anonymous" | "signed-in";

export type TutorSessionUser = {
  id: string;
  name: string;
  email: string | null;
};

export function useTutorSession() {
  const [status, setStatus] = useState<TutorAuthStatus>("loading");
  const [user, setUser] = useState<TutorSessionUser | null>(null);

  const applySession = useCallback((nextUser: TutorSessionUser | null) => {
    if (nextUser) {
      setUser(nextUser);
      setStatus("signed-in");
      return;
    }
    setUser(null);
    setStatus("anonymous");
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (data?.user?.id) {
        clearAnonymousConversationSnapshot();
        applySession({
          id: data.user.id,
          name: data.user.name || "Learner",
          email: data.user.email ?? null,
        });
        return;
      }
      applySession(null);
    } catch {
      applySession(null);
    }
  }, [applySession]);

  useEffect(() => {
    let cancelled = false;

    const loadSession = async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        if (data?.user?.id) {
          clearAnonymousConversationSnapshot();
          applySession({
            id: data.user.id,
            name: data.user.name || "Learner",
            email: data.user.email ?? null,
          });
          return;
        }
        applySession(null);
      } catch {
        if (!cancelled) applySession(null);
      }
    };

    void loadSession();
    const onAuthChanged = () => {
      void loadSession();
    };
    window.addEventListener("aiml_auth_changed", onAuthChanged);
    window.addEventListener("focus", onAuthChanged);
    return () => {
      cancelled = true;
      window.removeEventListener("aiml_auth_changed", onAuthChanged);
      window.removeEventListener("focus", onAuthChanged);
    };
  }, [applySession]);

  return {
    status,
    user,
    isLoading: status === "loading",
    isAnonymous: status === "anonymous",
    isSignedIn: status === "signed-in",
    refresh,
  };
}
