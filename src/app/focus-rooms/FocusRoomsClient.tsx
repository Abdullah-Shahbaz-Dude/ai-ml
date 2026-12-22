"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { playFocusChime } from "@/lib/focus/chime";
import { getProStartingPriceLabel } from "@/lib/billing/plans";
import { formatClock, getRoomClock, localStudyDate } from "@/lib/focus/clock";
import {
  getOrCreateGuestName,
  loadLocalGoals,
  logLocalSession,
  readLocalFocusState,
  readLocalLeaderboard,
  saveLocalGoals,
  setLocalDailyTarget,
} from "@/lib/focus/localStore";
import { cycleDurations, FOCUS_ROOMS, getFocusRoom } from "@/lib/focus/rooms";
import {
  DEFAULT_DAILY_TARGET,
  FREE_TARGET_PRESETS,
  type FocusActivity,
  type FocusCycleKind,
  type FocusGoal,
  type FocusLeaderboardEntry,
  type FocusPulse,
  type FocusRoomId,
  type FocusStateSnapshot,
} from "@/lib/focus/types";
import { useFocusPresence } from "./useFocusPresence";

type SessionUser = {
  id: string;
  name: string;
  email: string | null;
};

const PULSE_LABELS: Record<FocusPulse, string> = {
  focused: "Focused",
  stuck: "Stuck",
  break: "Break",
  done: "Done",
};

function subscribeToNothing() {
  return () => {};
}

function emptyState(displayName: string): FocusStateSnapshot {
  return {
    persisted: false,
    isAuthenticated: false,
    isPro: false,
    displayName,
    dailyTargetMinutes: DEFAULT_DAILY_TARGET,
    todayMinutes: 0,
    todaySessions: 0,
    currentStreak: 0,
    remainingFreeSessions: 4,
    history: [],
  };
}

export default function FocusRoomsClient() {
  const [roomId, setRoomId] = useState<FocusRoomId>("stem");
  const room = getFocusRoom(roomId) ?? FOCUS_ROOMS[3];
  const [cycle, setCycle] = useState<FocusCycleKind>(room.defaultCycle);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [ownPulse, setOwnPulse] = useState<FocusPulse | null>(null);
  const [chimeEnabled, setChimeEnabled] = useState(true);
  const [fullFocus, setFullFocus] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isPro, setIsPro] = useState(false);
  const guestName = useSyncExternalStore(
    subscribeToNothing,
    getOrCreateGuestName,
    () => "Guest",
  );
  const [state, setState] = useState<FocusStateSnapshot>(emptyState("Guest"));
  const [usingFallback, setUsingFallback] = useState(true);
  const [goals, setGoals] = useState<FocusGoal[]>([]);
  const [goalDraft, setGoalDraft] = useState("");
  const [activity, setActivity] = useState<FocusActivity>("reading");
  const [leaderboard, setLeaderboard] = useState<FocusLeaderboardEntry[]>([]);
  const [leaderboardScope, setLeaderboardScope] = useState<FocusRoomId | "overall">(
    "overall",
  );
  const [customTarget, setCustomTarget] = useState("75");
  const [notice, setNotice] = useState<string | null>(null);
  const [logging, setLogging] = useState(false);
  const lastPhaseRef = useRef<"focus" | "break" | null>(null);
  const lastFocusStampRef = useRef<string | null>(null);
  const loggingRef = useRef(false);

  const displayName = user?.name || guestName;
  const presenceKey = user?.id || `guest:${guestName}`;
  const clock = useMemo(
    () => getRoomClock(nowMs ?? 0, cycle),
    [nowMs, cycle],
  );
  const clockReady = nowMs !== null;
  const durations = cycleDurations(cycle);

  const presence = useFocusPresence({
    roomId,
    presenceKey,
    displayName,
    isGuest: !user,
    isPro,
    activity,
  });

  const refreshState = useCallback(async () => {
    const studyDate = localStudyDate();
    const local = readLocalFocusState({
      isAuthenticated: Boolean(user),
      isPro,
      displayName,
    });

    if (!user) {
      setUsingFallback(true);
      setState(local);
      setLeaderboard(readLocalLeaderboard(leaderboardScope));
      return;
    }

    try {
      const res = await fetch(`/api/focus/state?studyDate=${studyDate}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (data?.state) {
        setUsingFallback(false);
        setState(data.state as FocusStateSnapshot);
      } else {
        setUsingFallback(true);
        setState(local);
      }
    } catch {
      setUsingFallback(true);
      setState(local);
    }

    try {
      const boardRes = await fetch(
        `/api/focus/leaderboard?grade=${leaderboardScope}&studyDate=${studyDate}`,
        { cache: "no-store" },
      );
      const board = await boardRes.json().catch(() => null);
      if (board?.persisted && Array.isArray(board.entries) && board.entries.length > 0) {
        setLeaderboard(board.entries as FocusLeaderboardEntry[]);
      } else {
        setLeaderboard(readLocalLeaderboard(leaderboardScope));
      }
    } catch {
      setLeaderboard(readLocalLeaderboard(leaderboardScope));
    }
  }, [displayName, isPro, leaderboardScope, user]);

  useEffect(() => {
    let cancelled = false;
    const loadSession = async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        if (data?.user) {
          setUser({
            id: data.user.id,
            name: data.user.name || "Learner",
            email: data.user.email ?? null,
          });
          setIsPro(Boolean(data.entitlements?.isPaid));
        } else {
          setUser(null);
          setIsPro(false);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setIsPro(false);
        }
      }
    };
    void loadSession();
    window.addEventListener("aiml_auth_changed", loadSession);
    return () => {
      cancelled = true;
      window.removeEventListener("aiml_auth_changed", loadSession);
    };
  }, []);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setGoals(loadLocalGoals(roomId));
      void refreshState();
    }, 0);
    return () => window.clearTimeout(handle);
  }, [refreshState, roomId]);

  const selectRoom = (nextRoomId: FocusRoomId) => {
    setRoomId(nextRoomId);
    setGoals(loadLocalGoals(nextRoomId));
    const nextRoom = getFocusRoom(nextRoomId);
    if (nextRoom) setCycle(nextRoom.defaultCycle);
    lastPhaseRef.current = null;
  };

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const start = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 250);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, []);

  const completeSession = useCallback(async () => {
    if (loggingRef.current) return;
    if (!isPro && state.remainingFreeSessions !== null && state.remainingFreeSessions <= 0) {
      setNotice(
        "Free focus rooms include 4 completed sessions per day. Upgrade to AI Tutor Pro for unlimited sessions.",
      );
      return;
    }

    loggingRef.current = true;
    setLogging(true);
    setNotice(null);
    const studyDate = localStudyDate();
    const localResult = logLocalSession({
      roomId,
      cycleKind: cycle,
      focusMinutes: durations.focusMinutes,
      isPro,
    });
    if (!localResult.ok) {
      setNotice(localResult.error);
      loggingRef.current = false;
      setLogging(false);
      return;
    }

    if (user) {
      try {
        const res = await fetch("/api/focus/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roomId,
            cycleKind: cycle,
            studyDate,
            goals,
          }),
        });
        const data = await res.json().catch(() => null);
        if (res.status === 429) {
          setNotice(data?.error || "Daily free session limit reached.");
        } else if (data?.state) {
          setState(data.state as FocusStateSnapshot);
          setUsingFallback(false);
        }
      } catch {
        setUsingFallback(true);
      }
    }

    await refreshState();
    loggingRef.current = false;
    setLogging(false);
  }, [
    cycle,
    durations.focusMinutes,
    goals,
    isPro,
    refreshState,
    roomId,
    state.remainingFreeSessions,
    user,
  ]);

  useEffect(() => {
    if (!clockReady) return;
    const previous = lastPhaseRef.current;
    lastPhaseRef.current = clock.phase;
    if (!previous || previous === clock.phase) return;
    if (chimeEnabled) playFocusChime();
    if (previous === "focus" && clock.phase === "break") {
      const cycleMs =
        (durations.focusMinutes + durations.breakMinutes) * 60_000;
      const stamp = `${roomId}:${cycle}:${Math.floor(nowMs / cycleMs)}`;
      if (lastFocusStampRef.current !== stamp) {
        lastFocusStampRef.current = stamp;
        window.setTimeout(() => {
          void completeSession();
        }, 0);
      }
    }
  }, [
    clock.phase,
    clockReady,
    chimeEnabled,
    completeSession,
    cycle,
    durations.breakMinutes,
    durations.focusMinutes,
    nowMs,
    roomId,
  ]);

  useEffect(() => {
    if (!fullFocus) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullFocus(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullFocus]);

  const persistGoals = (next: FocusGoal[]) => {
    setGoals(next);
    saveLocalGoals(roomId, next);
  };

  const addGoal = () => {
    const text = goalDraft.trim();
    if (!text) return;
    persistGoals([
      ...goals,
      { id: `${Date.now()}`, text: text.slice(0, 160), done: false },
    ]);
    setGoalDraft("");
    setActivity("reading");
  };

  const saveTarget = async (minutes: number) => {
    setNotice(null);
    setLocalDailyTarget(minutes);
    if (!user) {
      setState((current) => ({ ...current, dailyTargetMinutes: minutes }));
      return;
    }
    try {
      const res = await fetch("/api/focus/target", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyTargetMinutes: minutes }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setNotice(data?.error || "Unable to save that target.");
        return;
      }
      await refreshState();
    } catch {
      setState((current) => ({ ...current, dailyTargetMinutes: minutes }));
    }
  };

  const sendPulse = async (pulse: FocusPulse) => {
    setOwnPulse(pulse);
    await presence.sendPulse(pulse);
  };

  const completedGoals = goals.filter((goal) => goal.done).length;
  const goalProgress = goals.length === 0 ? 0 : Math.round((completedGoals / goals.length) * 100);
  const targetProgress = Math.min(
    100,
    Math.round((state.todayMinutes / Math.max(state.dailyTargetMinutes, 1)) * 100),
  );

  const groupedRooms = [
    "Matric (9th & 10th)",
    "FSc Part 1 (11th)",
    "FSc Part 2 (12th)",
    "General STEM Focus",
  ].map((label) => ({
    label,
    rooms: FOCUS_ROOMS.filter((item) => item.groupLabel === label),
  }));

  const shell = (
    <div className={fullFocus ? "min-h-screen bg-[#0b1220] text-white" : ""}>
      <div className={`mx-auto max-w-7xl px-4 py-8 sm:px-6 ${fullFocus ? "py-6" : "py-10"}`}>
        {!fullFocus && (
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">
                Study With Me
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
                Focus Rooms & Daily Streaks
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                Silent shared Pomodoro halls for Matric, FSc, and STEM. See who is studying
                live, keep a session checklist, and send one-word status pulses. No video and
                no voice.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-slate-200">
                <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
                {presence.liveCount} studying now
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-slate-300">
                {user ? `${isPro ? "Pro" : "Free"} · ${displayName}` : displayName}
              </span>
            </div>
          </div>
        )}

        {notice && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            {notice}{" "}
            <Link href="/pricing" className="font-bold underline">
              View Pro from {getProStartingPriceLabel()}
            </Link>
          </div>
        )}

        {!fullFocus && (
          <div className="mb-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {groupedRooms.map((group) => (
              <div
                key={group.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#0d0d0d]"
              >
                <div className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {group.label}
                </div>
                {group.rooms.map((item) => {
                  const active = item.id === roomId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectRoom(item.id)}
                      className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                        active
                          ? "border-[#00D2B4] bg-teal-50 dark:bg-[#00D2B4]/10"
                          : "border-transparent hover:bg-slate-50 dark:hover:bg-[#161616]"
                      }`}
                    >
                      <div className="text-sm font-black text-[#0F172A] dark:text-white">
                        {item.title}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">{item.subtitle}</div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        <div className={`grid gap-6 ${fullFocus ? "" : "xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]"}`}>
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-[#0d0d0d]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {room.groupLabel}
                </div>
                <h2 className="text-2xl font-black text-[#0F172A] dark:text-white">
                  {room.title}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCycle("classic")}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    cycle === "classic"
                      ? "bg-[#0F172A] text-white"
                      : "border border-slate-200 text-slate-600 dark:border-neutral-700 dark:text-slate-300"
                  }`}
                >
                  Classic 25/5
                </button>
                <button
                  type="button"
                  onClick={() => setCycle("deep")}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    cycle === "deep"
                      ? "bg-[#0F172A] text-white"
                      : "border border-slate-200 text-slate-600 dark:border-neutral-700 dark:text-slate-300"
                  }`}
                >
                  Deep work 50/10
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center">
              <div className="text-xs font-mono uppercase tracking-[0.3em] text-[#0F766E] dark:text-[#00D2B4]">
                {!clockReady
                  ? "Syncing room clock"
                  : clock.phase === "focus"
                    ? "Focus block"
                    : "Short break"}
              </div>
              <div className="mt-3 font-mono text-7xl font-black tracking-tight text-[#0F172A] dark:text-white sm:text-8xl">
                {clockReady ? formatClock(clock.remainingMs) : "--:--"}
              </div>
              <p className="mt-3 text-center text-xs text-slate-500">
                Synced to the room clock. Everyone on {cycle === "classic" ? "25/5" : "50/10"}{" "}
                shares the same countdown.
              </p>
              <div className="mt-5 h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800">
                <div
                  className="h-full rounded-full bg-[#00D2B4] transition-[width] duration-300"
                  style={{ width: `${Math.round(clock.progress * 100)}%` }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setChimeEnabled((value) => !value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 dark:border-neutral-700 dark:text-slate-200"
              >
                Chime {chimeEnabled ? "on" : "off"}
              </button>
              <button
                type="button"
                onClick={() => setFullFocus((value) => !value)}
                className="rounded-xl bg-[#00D2B4] px-3 py-2 text-xs font-black text-[#0F172A]"
              >
                {fullFocus ? "Exit full-focus" : "Distraction-free full-focus"}
              </button>
              <button
                type="button"
                disabled={logging || !clockReady || clock.phase !== "focus"}
                title={
                  clock.phase !== "focus"
                    ? "Available during the focus block"
                    : "Log this completed focus block"
                }
                onClick={() => void completeSession()}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-60 dark:border-neutral-700 dark:text-slate-200"
              >
                {logging ? "Saving…" : "Log this block"}
              </button>
            </div>

            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                  Session goals
                </h3>
                <span className="text-xs font-bold text-slate-500">{goalProgress}% complete</span>
              </div>
              <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800">
                <div
                  className="h-full bg-[#00D2B4]"
                  style={{ width: `${goalProgress}%` }}
                />
              </div>
              <form
                className="flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  addGoal();
                }}
              >
                <input
                  value={goalDraft}
                  onChange={(event) => {
                    setGoalDraft(event.target.value);
                    setActivity(event.target.value ? "typing" : "reading");
                  }}
                  onBlur={() => setActivity("reading")}
                  placeholder='e.g. Finish Chapter 3 numericals'
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm outline-none focus:border-[#00D2B4] ${
                    fullFocus
                      ? "border-slate-300 bg-white text-[#0F172A] placeholder:text-slate-500"
                      : "border-slate-200 bg-slate-50 dark:border-neutral-700 dark:bg-[#121212] dark:text-white"
                  }`}
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white"
                >
                  Add
                </button>
              </form>
              <ul className="mt-3 space-y-2">
                {goals.length === 0 && (
                  <li className="text-xs text-slate-500">
                    Add a quiet checklist for this sitting, such as “Revise Ohm&apos;s Law derivation”.
                  </li>
                )}
                {goals.map((goal) => (
                  <li key={goal.id}>
                    <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-100 px-3 py-2 text-sm dark:border-neutral-800">
                      <input
                        type="checkbox"
                        checked={goal.done}
                        onChange={() =>
                          persistGoals(
                            goals.map((item) =>
                              item.id === goal.id ? { ...item, done: !item.done } : item,
                            ),
                          )
                        }
                        className="mt-0.5"
                      />
                      <span className={goal.done ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-200"}>
                        {goal.text}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {!fullFocus && (
            <aside className="space-y-6">
              <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                    Silent peer presence
                  </h3>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    {presence.realtimeAvailable
                      ? presence.connected
                        ? "Live"
                        : "Connecting"
                      : "Local only"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Calm avatars only. Guests appear with an anonymous badge.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {(presence.peers.length > 0
                    ? presence.peers
                    : [
                        {
                          presenceKey,
                          displayName,
                          isGuest: !user,
                          isPro,
                          activity,
                          pulse: null,
                          pulseAt: null,
                          onlineAt: new Date().toISOString(),
                        },
                      ]
                  ).map((peer) => (
                    <div key={peer.presenceKey} className="flex w-[88px] flex-col items-center text-center">
                      <div className="relative">
                        <span className="absolute inset-0 rounded-full bg-[#00D2B4]/30 animate-ping" />
                        <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#0F172A] text-sm font-black text-white">
                          {peer.displayName.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div className="mt-2 truncate text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        {peer.displayName}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {peer.isGuest ? "Guest" : peer.activity === "typing" ? "Writing" : "Reading"}
                      </div>
                      {peer.pulse && (
                        <span className="mt-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:bg-[#00D2B4]/15 dark:text-[#00D2B4]">
                          {peer.pulse}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    One-tap status pulse
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {(Object.keys(PULSE_LABELS) as FocusPulse[]).map((pulse) => (
                      <button
                        key={pulse}
                        type="button"
                        onClick={() => void sendPulse(pulse)}
                        className="rounded-xl border border-slate-200 px-2 py-2 text-[11px] font-bold capitalize text-slate-700 hover:border-[#00D2B4] dark:border-neutral-700 dark:text-slate-200"
                      >
                        {pulse}
                      </button>
                    ))}
                  </div>
                  {(ownPulse === "stuck" || presence.recentPulse?.pulse === "stuck") && (
                    <Link
                      href="/ai-tutor"
                      className="mt-3 inline-flex text-xs font-bold text-[#0F766E] underline dark:text-[#00D2B4]"
                    >
                      Stuck? Open the AI Tutor for a hint
                    </Link>
                  )}
                  <p className="mt-2 text-[11px] text-slate-500">
                    Tap stuck yourself to jump to a hint without opening chat.
                  </p>
                  <Link
                    href="/ai-tutor"
                    className="mt-2 inline-flex rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 dark:border-neutral-700 dark:text-slate-200"
                  >
                    Open AI Tutor
                  </Link>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
                <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                  Daily focus goal
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {state.todayMinutes} / {state.dailyTargetMinutes} min today · streak{" "}
                  {state.currentStreak} day{state.currentStreak === 1 ? "" : "s"}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800">
                  <div className="h-full bg-[#00D2B4]" style={{ width: `${targetProgress}%` }} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {FREE_TARGET_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => void saveTarget(preset)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        state.dailyTargetMinutes === preset
                          ? "bg-[#0F172A] text-white"
                          : "border border-slate-200 text-slate-600 dark:border-neutral-700 dark:text-slate-300"
                      }`}
                    >
                      {preset} min
                    </button>
                  ))}
                </div>
                {isPro ? (
                  <form
                    className="mt-3 flex gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void saveTarget(Number(customTarget));
                    }}
                  >
                    <input
                      type="number"
                      min={15}
                      max={240}
                      value={customTarget}
                      onChange={(event) => setCustomTarget(event.target.value)}
                      className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-[#121212] dark:text-white"
                    />
                    <button
                      type="submit"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-neutral-700"
                    >
                      Custom target
                    </button>
                  </form>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    Free rooms include 4 completed sessions per day and the 60 / 90 / 120
                    targets.{" "}
                    <Link href="/pricing" className="font-bold underline">
                      Pro from {getProStartingPriceLabel()}
                    </Link>{" "}
                    unlocks unlimited sessions, custom targets, full streak history, and
                    leaderboard badges.
                  </p>
                )}
                {!user && (
                  <p className="mt-2 text-xs text-slate-500">
                    Guests can try a session on this device.{" "}
                    <Link href="/login?redirect=/focus-rooms" className="font-bold underline">
                      Sign in
                    </Link>{" "}
                    to persist streaks.
                  </p>
                )}
                {usingFallback && user && (
                  <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                    Cloud streak tables are unavailable, so progress is saved on this device
                    until the migration is applied.
                  </p>
                )}
                {state.remainingFreeSessions !== null && (
                  <p className="mt-2 text-xs text-slate-500">
                    {state.remainingFreeSessions} free session
                    {state.remainingFreeSessions === 1 ? "" : "s"} left today.
                  </p>
                )}
                <ul className="mt-3 space-y-1">
                  {state.history.slice(0, isPro ? 14 : 7).map((row) => (
                    <li
                      key={row.studyDate}
                      className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300"
                    >
                      <span>{row.studyDate}</span>
                      <span>
                        {row.focusMinutes} min · {row.sessionsCompleted} blocks
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                    Weekly streak leaderboard
                  </h3>
                  <select
                    value={leaderboardScope}
                    onChange={(event) =>
                      setLeaderboardScope(event.target.value as FocusRoomId | "overall")
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-neutral-700 dark:bg-[#121212] dark:text-white"
                  >
                    <option value="overall">Overall</option>
                    <option value="matric">Matric</option>
                    <option value="fsc1">FSc Part 1</option>
                    <option value="fsc2">FSc Part 2</option>
                    <option value="stem">General STEM</option>
                  </select>
                </div>
                <ol className="mt-3 space-y-2">
                  {leaderboard.length === 0 && (
                    <li className="text-xs text-slate-500">
                      Complete a focus block to appear on this week&apos;s board.
                    </li>
                  )}
                  {leaderboard.map((entry) => (
                    <li
                      key={`${entry.userId}-${entry.rank}`}
                      className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 text-xs dark:border-neutral-800"
                    >
                      <div>
                        <div className="font-bold text-slate-800 dark:text-slate-100">
                          #{entry.rank} {entry.displayName}
                          {entry.isPro && (
                            <span className="ml-2 rounded-full bg-[#00D2B4]/20 px-1.5 py-0.5 text-[10px] font-black text-[#0F766E] dark:text-[#00D2B4]">
                              PRO
                            </span>
                          )}
                        </div>
                        <div className="text-slate-500">
                          {entry.currentStreak} day streak · {entry.sessionsCompleted} blocks
                        </div>
                      </div>
                      <div className="font-mono font-bold text-[#0F172A] dark:text-white">
                        {entry.focusMinutes}m
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </aside>
          )}
        </div>
      </div>
    </div>
  );

  if (fullFocus) {
    return <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#0b1220]">{shell}</div>;
  }
  return shell;
}
