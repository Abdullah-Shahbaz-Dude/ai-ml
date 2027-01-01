"use client";

import { useCallback, useEffect, useState } from "react";
import { clearAnonymousConversationSnapshot } from "@/lib/tutor/anonymousGateStorage";

export type TutorAuthStatus = "loading" | "anonymous" | "signed-in";

export type TutorSessionUser = {
  id: string;
  name: string;
  email: string | null;
};

export function useTutorSession(enabled = true) {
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
    if (!enabled) return;
    let cancelled = false;
    let pending = false;
    let requestVersion = 0;

    const loadSession = async (authChanged = false) => {
      // A focus event can arrive while the initial session check is still running.
      // Coalesce it, but explicit login/logout must always refresh the identity.
      if (pending && !authChanged) return;
      const version = ++requestVersion;
      pending = true;
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (cancelled || version !== requestVersion) return;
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
        if (!cancelled && version === requestVersion) applySession(null);
      } finally {
        if (version === requestVersion) pending = false;
      }
    };

    void loadSession();
    const onAuthChanged = () => {
      void loadSession(true);
    };
    const onFocus = () => { void loadSession(); };
    window.addEventListener("aiml_auth_changed", onAuthChanged);
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("aiml_auth_changed", onAuthChanged);
      window.removeEventListener("focus", onFocus);
    };
  }, [applySession, enabled]);

  return {
    status,
    user,
    isLoading: status === "loading",
    isAnonymous: status === "anonymous",
    isSignedIn: status === "signed-in",
    refresh,
  };
}
