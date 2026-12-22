import "server-only";

import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig, hasSupabasePublicConfig } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_AI_TUTOR_PRO } from "@/lib/billing/plans";
import { addDays, computeStreak, weekStartMonday } from "./clock";
import { isFocusRoomId } from "./rooms";
import {
  DEFAULT_DAILY_TARGET,
  FREE_DAILY_SESSION_LIMIT,
  FREE_HISTORY_DAYS,
  FREE_TARGET_PRESETS,
  PRO_HISTORY_DAYS,
  type FocusCycleKind,
  type FocusDailyStat,
  type FocusGoal,
  type FocusLeaderboardEntry,
  type FocusRoomId,
  type FocusStateSnapshot,
} from "./types";

function isMissingRelation(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const message = error.message ?? "";
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    error.code === "PGRST204" ||
    message.includes("does not exist") ||
    message.includes("schema cache") ||
    message.includes("Could not find the table")
  );
}

function asGoals(value: unknown): FocusGoal[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, index) => {
      if (!item || typeof item !== "object") return null;
      const row = item as { id?: unknown; text?: unknown; done?: unknown };
      const text = typeof row.text === "string" ? row.text.trim().slice(0, 160) : "";
      if (!text) return null;
      return {
        id: typeof row.id === "string" ? row.id : `goal-${index}`,
        text,
        done: Boolean(row.done),
      };
    })
    .filter((item): item is FocusGoal => Boolean(item))
    .slice(0, 12);
}

export function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

async function getFocusActor() {
  const user = await getAuthenticatedUser();
  const entitlements = await getEntitlementsForUser(user?.id);
  const isPro = entitlements.features.includes(FEATURE_AI_TUTOR_PRO) || entitlements.isPaid;
  return { user, isPro };
}

export async function loadFocusState(studyDate: string): Promise<
  | { ok: true; state: FocusStateSnapshot }
  | { ok: false; fallback: true }
> {
  const { user, isPro } = await getFocusActor();
  if (!user || !hasSupabasePublicConfig()) {
    return { ok: false, fallback: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const historyDays = isPro ? PRO_HISTORY_DAYS : FREE_HISTORY_DAYS;
    const fromDate = addDays(studyDate, -(historyDays - 1));

    const [{ data: prefs, error: prefsError }, { data: stats, error: statsError }] =
      await Promise.all([
        supabase
          .from("focus_preferences")
          .select("daily_target_minutes")
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase
          .from("focus_daily_stats")
          .select(
            "study_date, focus_minutes, sessions_completed, daily_target_minutes, target_met",
          )
          .eq("user_id", user.id)
          .gte("study_date", fromDate)
          .order("study_date", { ascending: false }),
      ]);

    if (isMissingRelation(prefsError) || isMissingRelation(statsError)) {
      return { ok: false, fallback: true };
    }
    if (prefsError) throw prefsError;
    if (statsError) throw statsError;

    const dailyTargetMinutes = prefs?.daily_target_minutes ?? DEFAULT_DAILY_TARGET;
    const history: FocusDailyStat[] = (stats ?? []).map((row) => ({
      studyDate: row.study_date,
      focusMinutes: row.focus_minutes,
      sessionsCompleted: row.sessions_completed,
      dailyTargetMinutes: row.daily_target_minutes,
      targetMet: row.target_met,
    }));
    const today = history.find((row) => row.studyDate === studyDate);
    const todaySessions = today?.sessionsCompleted ?? 0;

    const { data: streakRows } = await supabase
      .from("focus_daily_stats")
      .select("study_date")
      .eq("user_id", user.id)
      .gt("sessions_completed", 0)
      .order("study_date", { ascending: false })
      .limit(120);

    return {
      ok: true,
      state: {
        persisted: true,
        isAuthenticated: true,
        isPro,
        displayName: user.name,
        dailyTargetMinutes,
        todayMinutes: today?.focusMinutes ?? 0,
        todaySessions,
        currentStreak: computeStreak(
          (streakRows ?? []).map((row) => row.study_date as string),
          studyDate,
        ),
        remainingFreeSessions: isPro
          ? null
          : Math.max(0, FREE_DAILY_SESSION_LIMIT - todaySessions),
        history,
      },
    };
  } catch (error) {
    console.error("loadFocusState failed", error);
    return { ok: false, fallback: true };
  }
}

export async function saveDailyTarget(params: {
  dailyTargetMinutes: number;
  isCustom: boolean;
}): Promise<{ ok: true } | { ok: false; status: number; error: string; fallback?: boolean }> {
  const { user, isPro } = await getFocusActor();
  if (!user) {
    return { ok: false, status: 401, error: "Sign in to save a daily focus target." };
  }

  const minutes = Math.round(params.dailyTargetMinutes);
  if (!Number.isFinite(minutes) || minutes < 15 || minutes > 240) {
    return { ok: false, status: 400, error: "Daily target must be between 15 and 240 minutes." };
  }
  if (!isPro && !FREE_TARGET_PRESETS.includes(minutes as (typeof FREE_TARGET_PRESETS)[number])) {
    return {
      ok: false,
      status: 403,
      error: "Custom daily targets are included with AI Tutor Pro. Free accounts can choose 60, 90, or 120 minutes.",
    };
  }

  if (!hasSupabasePublicConfig()) {
    return { ok: false, status: 503, error: "Focus storage is not configured.", fallback: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("focus_preferences").upsert(
      {
        user_id: user.id,
        daily_target_minutes: minutes,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
    if (isMissingRelation(error)) {
      return { ok: false, status: 503, error: "Focus tables are not migrated yet.", fallback: true };
    }
    if (error) throw error;
    return { ok: true };
  } catch (error) {
    console.error("saveDailyTarget failed", error);
    return { ok: false, status: 503, error: "Unable to save daily target.", fallback: true };
  }
}

export async function logFocusSession(params: {
  roomId: string;
  cycleKind: string;
  studyDate: string;
  goals: unknown;
}): Promise<
  | { ok: true; state: FocusStateSnapshot }
  | { ok: false; status: number; error: string; fallback?: boolean }
> {
  const { user, isPro } = await getFocusActor();
  if (!user) {
    return { ok: false, status: 401, error: "Sign in to save streaks to your account." };
  }
  if (!isFocusRoomId(params.roomId)) {
    return { ok: false, status: 400, error: "Unknown focus room." };
  }
  if (params.cycleKind !== "classic" && params.cycleKind !== "deep") {
    return { ok: false, status: 400, error: "Unknown Pomodoro cycle." };
  }
  if (!isIsoDate(params.studyDate)) {
    return { ok: false, status: 400, error: "studyDate must be YYYY-MM-DD." };
  }

  const cycleKind = params.cycleKind as FocusCycleKind;
  const roomId = params.roomId as FocusRoomId;
  const focusMinutes = cycleKind === "deep" ? 50 : 25;
  const goals = asGoals(params.goals);

  if (!hasSupabasePublicConfig()) {
    return { ok: false, status: 503, error: "Focus storage is not configured.", fallback: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data: prefs } = await supabase
      .from("focus_preferences")
      .select("daily_target_minutes")
      .eq("user_id", user.id)
      .maybeSingle();
    const dailyTargetMinutes = prefs?.daily_target_minutes ?? DEFAULT_DAILY_TARGET;

    const { data: todayRow, error: todayError } = await supabase
      .from("focus_daily_stats")
      .select("focus_minutes, sessions_completed")
      .eq("user_id", user.id)
      .eq("study_date", params.studyDate)
      .maybeSingle();

    if (isMissingRelation(todayError)) {
      return { ok: false, status: 503, error: "Focus tables are not migrated yet.", fallback: true };
    }
    if (todayError) throw todayError;

    const todaySessions = todayRow?.sessions_completed ?? 0;
    if (!isPro && todaySessions >= FREE_DAILY_SESSION_LIMIT) {
      return {
        ok: false,
        status: 429,
        error: `Free focus rooms include ${FREE_DAILY_SESSION_LIMIT} completed sessions per day. Upgrade to AI Tutor Pro from /pricing for unlimited sessions.`,
      };
    }

    const { error: insertError } = await supabase.from("focus_sessions").insert({
      user_id: user.id,
      room_id: roomId,
      grade_group: roomId,
      cycle_kind: cycleKind,
      focus_minutes: focusMinutes,
      study_date: params.studyDate,
      goals,
    });
    if (isMissingRelation(insertError)) {
      return { ok: false, status: 503, error: "Focus tables are not migrated yet.", fallback: true };
    }
    if (insertError) throw insertError;

    const nextMinutes = (todayRow?.focus_minutes ?? 0) + focusMinutes;
    const nextSessions = todaySessions + 1;
    const { error: statsError } = await supabase.from("focus_daily_stats").upsert(
      {
        user_id: user.id,
        study_date: params.studyDate,
        focus_minutes: nextMinutes,
        sessions_completed: nextSessions,
        daily_target_minutes: dailyTargetMinutes,
        target_met: nextMinutes >= dailyTargetMinutes,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,study_date" },
    );
    if (statsError) throw statsError;

    await refreshLeaderboard({
      userId: user.id,
      displayName: user.name,
      isPro,
      roomId,
      studyDate: params.studyDate,
    });

    const loaded = await loadFocusState(params.studyDate);
    if (!loaded.ok) {
      return { ok: false, status: 503, error: "Session saved locally only.", fallback: true };
    }
    return { ok: true, state: loaded.state };
  } catch (error) {
    console.error("logFocusSession failed", error);
    return { ok: false, status: 503, error: "Unable to save this focus session.", fallback: true };
  }
}

async function refreshLeaderboard(params: {
  userId: string;
  displayName: string;
  isPro: boolean;
  roomId: FocusRoomId;
  studyDate: string;
}) {
  if (!hasSupabaseAdminConfig()) return;
  const admin = createAdminSupabaseClient();
  const weekStart = weekStartMonday(params.studyDate);
  const weekEnd = addDays(weekStart, 6);

  const { data: weekSessions, error } = await admin
    .from("focus_sessions")
    .select("room_id, focus_minutes")
    .eq("user_id", params.userId)
    .gte("study_date", weekStart)
    .lte("study_date", weekEnd);
  if (error || !weekSessions) return;

  const { data: streakRows } = await admin
    .from("focus_daily_stats")
    .select("study_date")
    .eq("user_id", params.userId)
    .gt("sessions_completed", 0)
    .order("study_date", { ascending: false })
    .limit(120);

  const currentStreak = computeStreak(
    (streakRows ?? []).map((row) => row.study_date as string),
    params.studyDate,
  );

  const groups: Array<FocusRoomId | "overall"> = [params.roomId, "overall"];
  for (const gradeGroup of groups) {
    const scoped =
      gradeGroup === "overall"
        ? weekSessions
        : weekSessions.filter((row) => row.room_id === gradeGroup);
    const focusMinutes = scoped.reduce((sum, row) => sum + (row.focus_minutes as number), 0);
    await admin.from("focus_weekly_leaderboard").upsert(
      {
        user_id: params.userId,
        week_start: weekStart,
        grade_group: gradeGroup,
        display_name: params.displayName.slice(0, 80),
        focus_minutes: focusMinutes,
        sessions_completed: scoped.length,
        current_streak: currentStreak,
        is_pro: params.isPro,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,week_start,grade_group" },
    );
  }
}

export async function loadLeaderboard(params: {
  gradeGroup: string;
  studyDate: string;
}): Promise<{ persisted: boolean; entries: FocusLeaderboardEntry[] }> {
  const gradeGroup =
    params.gradeGroup === "overall" || isFocusRoomId(params.gradeGroup)
      ? params.gradeGroup
      : "overall";
  const weekStart = weekStartMonday(params.studyDate);

  if (!hasSupabasePublicConfig()) {
    return { persisted: false, entries: [] };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("focus_weekly_leaderboard")
      .select(
        "user_id, display_name, focus_minutes, sessions_completed, current_streak, is_pro",
      )
      .eq("week_start", weekStart)
      .eq("grade_group", gradeGroup)
      .order("focus_minutes", { ascending: false })
      .order("current_streak", { ascending: false })
      .limit(20);

    if (isMissingRelation(error) || error) {
      return { persisted: false, entries: [] };
    }

    return {
      persisted: true,
      entries: (data ?? []).map((row, index) => ({
        userId: row.user_id,
        displayName: row.display_name,
        focusMinutes: row.focus_minutes,
        sessionsCompleted: row.sessions_completed,
        currentStreak: row.current_streak,
        isPro: row.is_pro,
        rank: index + 1,
      })),
    };
  } catch {
    return { persisted: false, entries: [] };
  }
}
