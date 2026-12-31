import "server-only";

import { hasSupabasePublicConfig } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_AI_TUTOR_PRO } from "@/lib/billing/plans";
import { addDays, computeStreak } from "./clock";
import { isFocusRoomId } from "./rooms";
import { isFocusStudyDate, normalizeFocusSessionId, reconcileFocusTotals, sameFocusSessionPayload, type FocusCreditTotals, type FocusSessionPayload } from "./idempotency";
import {
  DEFAULT_DAILY_TARGET,
  FOCUS_HISTORY_DAYS,
  normalizeFocusDailyTarget,
  type FocusCycleKind,
  type FocusDailyStat,
  type FocusGoal,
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
  return isFocusStudyDate(value);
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
    const fromDate = addDays(studyDate, -(FOCUS_HISTORY_DAYS - 1));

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
          .lte("study_date", studyDate)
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
        remainingFreeSessions: null,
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
  const user = await getAuthenticatedUser();
  if (!user) {
    return { ok: false, status: 401, error: "Sign in to save a daily focus target." };
  }

  const minutes = normalizeFocusDailyTarget(params.dailyTargetMinutes);
  if (minutes === null) {
    return { ok: false, status: 400, error: "Daily target must be between 15 and 240 minutes." };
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

type FocusClient = Awaited<ReturnType<typeof createServerSupabaseClient>>;

async function readFocusLedger(
  supabase: FocusClient,
  userId: string,
  studyDate: string,
): Promise<FocusCreditTotals> {
  // Count the two allowed credit values directly: no result-row limit or
  // reading arbitrary user data. Each row is counted by its unique UUID.
  const countByMinutes = (minutes: number) =>
    supabase.from("focus_sessions").select("id", { count: "exact", head: true })
      .eq("user_id", userId).eq("study_date", studyDate).eq("focus_minutes", minutes);
  const [classic, deep] = await Promise.all([countByMinutes(25), countByMinutes(50)]);
  if (classic.error) throw classic.error;
  if (deep.error) throw deep.error;
  if (classic.count === null || deep.count === null) throw new Error("Focus ledger count unavailable.");
  return {
    focusMinutes: classic.count * 25 + deep.count * 50,
    sessionsCompleted: classic.count + deep.count,
  };
}

async function readFocusDailyRow(supabase: FocusClient, userId: string, studyDate: string) {
  const { data, error } = await supabase.from("focus_daily_stats")
    .select("focus_minutes, sessions_completed, daily_target_minutes, target_met")
    .eq("user_id", userId).eq("study_date", studyDate).maybeSingle();
  if (error) throw error;
  return data;
}

function totalsFromRow(row: Awaited<ReturnType<typeof readFocusDailyRow>>): FocusCreditTotals | null {
  return row ? { focusMinutes: row.focus_minutes, sessionsCompleted: row.sessions_completed } : null;
}

/** Repair daily totals from session rows. Conditional writes never overwrite
 * a newer/larger aggregate with stale counts. */
async function reconcileDailyFocus(
  supabase: FocusClient,
  userId: string,
  studyDate: string,
  dailyTargetMinutes: number,
) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await readFocusDailyRow(supabase, userId, studyDate);
    const ledger = await readFocusLedger(supabase, userId, studyDate);
    const next = reconcileFocusTotals(totalsFromRow(current), ledger);
    const targetMet = next.focusMinutes >= dailyTargetMinutes;
    if (current &&
        current.focus_minutes === next.focusMinutes &&
        current.sessions_completed === next.sessionsCompleted &&
        current.daily_target_minutes === dailyTargetMinutes &&
        current.target_met === targetMet) return;

    const values = {
      focus_minutes: next.focusMinutes,
      sessions_completed: next.sessionsCompleted,
      daily_target_minutes: dailyTargetMinutes,
      target_met: targetMet,
      updated_at: new Date().toISOString(),
    };
    if (!current) {
      const { error } = await supabase.from("focus_daily_stats")
        .insert({ user_id: userId, study_date: studyDate, ...values });
      if (!error) return;
      if (error.code === "23505") continue;
      throw error;
    }
    // Compare-and-set, rather than an unconditional upsert that could erase a
    // concurrent aggregate. RLS and explicit ownership filters both apply.
    const { data, error } = await supabase.from("focus_daily_stats")
      .update(values)
      .eq("user_id", userId).eq("study_date", studyDate)
      .eq("focus_minutes", current.focus_minutes)
      .eq("sessions_completed", current.sessions_completed)
      .eq("daily_target_minutes", current.daily_target_minutes)
      .eq("target_met", current.target_met)
      .select("study_date");
    if (error) throw error;
    if (data?.length === 1) return;
  }
  throw new Error("Focus aggregate changed during reconciliation; retry the same session ID.");
}

async function classifyPriorSession(
  supabase: FocusClient,
  userId: string,
  sessionId: string,
  payload: FocusSessionPayload,
): Promise<"absent" | "same" | "conflict"> {
  const { data, error } = await supabase.from("focus_sessions")
    .select("room_id, cycle_kind, focus_minutes, study_date, goals")
    .eq("id", sessionId).eq("user_id", userId).maybeSingle();
  if (error) throw error;
  if (!data) return "absent";
  return sameFocusSessionPayload({
    roomId: data.room_id,
    cycleKind: data.cycle_kind,
    focusMinutes: data.focus_minutes,
    studyDate: data.study_date,
    goals: asGoals(data.goals),
  }, payload) ? "same" : "conflict";
}

export async function logFocusSession(params: {
  roomId: string;
  cycleKind: string;
  studyDate: string;
  goals: unknown;
  sessionId?: unknown;
}): Promise<
  | { ok: true; state: FocusStateSnapshot; created: boolean }
  | { ok: false; status: number; error: string; fallback?: boolean }
> {
  const user = await getAuthenticatedUser();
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
  const sessionId = params.sessionId === undefined ? undefined : normalizeFocusSessionId(params.sessionId);
  if (sessionId === null) return { ok: false, status: 400, error: "Invalid focus session ID." };

  const cycleKind = params.cycleKind as FocusCycleKind;
  const roomId = params.roomId as FocusRoomId;
  const focusMinutes = cycleKind === "deep" ? 50 : 25;
  const goals = asGoals(params.goals);
  const payload: FocusSessionPayload = { roomId, cycleKind, focusMinutes, studyDate: params.studyDate, goals };
  const conflict = {
    ok: false as const, status: 409, error: "Focus session ID conflicts with a previous session.",
  };
  // Legacy clients keep their historical fallback behavior. Idempotent clients
  // must retry the same ID, not claim local credit if server outcome is uncertain.
  const fallback = sessionId === undefined;

  if (!hasSupabasePublicConfig()) {
    return { ok: false, status: 503, error: "Focus storage is not configured.", fallback };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data: prefs, error: prefsError } = await supabase
      .from("focus_preferences")
      .select("daily_target_minutes")
      .eq("user_id", user.id)
      .maybeSingle();
    if (prefsError) throw prefsError;
    const dailyTargetMinutes = prefs?.daily_target_minutes ?? DEFAULT_DAILY_TARGET;
    const prior = sessionId ? await classifyPriorSession(supabase, user.id, sessionId, payload) : "absent";
    if (prior === "conflict") return conflict;

    let created = false;
    if (prior === "absent") {
      // The existing UUID primary key is the durable deduplication boundary.
      const { error: insertError } = await supabase.from("focus_sessions").insert({
        ...(sessionId ? { id: sessionId } : {}),
        user_id: user.id,
        room_id: roomId,
        grade_group: roomId,
        cycle_kind: cycleKind,
        focus_minutes: focusMinutes,
        study_date: params.studyDate,
        goals,
      });
      if (insertError) {
        if (sessionId && insertError.code === "23505") {
          const afterConflict = await classifyPriorSession(supabase, user.id, sessionId, payload);
          // RLS hides rows owned by other users. Do not reveal their data.
          if (afterConflict !== "same") return conflict;
        } else {
          throw insertError;
        }
      } else {
        created = true;
      }
    }

    // Never increment an aggregate on retry. Re-read durable rows so a retry
    // also repairs a prior partial failure between session insert and stats.
    await reconcileDailyFocus(supabase, user.id, params.studyDate, dailyTargetMinutes);

    // Personal sessions are private; never publish names, progress or credit to a public leaderboard.
    const loaded = await loadFocusState(params.studyDate);
    if (!loaded.ok) {
      return { ok: false, status: 503, error: "Session saved; unable to load progress. Retry the same session ID.", fallback };
    }
    return { ok: true, state: loaded.state, created };
  } catch (error) {
    console.error("logFocusSession failed", error);
    const missing = isMissingRelation(error as { code?: string; message?: string } | null);
    return {
      ok: false, status: 503,
      error: missing ? "Focus tables are not migrated yet." : "Unable to confirm this focus session. Retry the same session ID.",
      fallback,
    };
  }
}
