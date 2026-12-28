/**
 * Optional Supabase sync helper for the Mistake Bank.
 * The product works fully on localStorage. Call these helpers only when a
 * signed-in browser client is already available; they never throw into UI flows.
 */

import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { MistakeRecord } from "@/lib/mistakeBank";

export const MISTAKE_BANK_TABLE = "mistake_bank_entries";

export async function syncMistakesToSupabase(
  userId: string,
  mistakes: MistakeRecord[],
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  if (!userId) return { ok: false, skipped: true, error: "Sign in to sync." };
  try {
    const supabase = createBrowserSupabaseClient();
    const rows = mistakes
      .filter((item) => !item.isDemo)
      .map((item) => ({
        id: item.id,
        user_id: userId,
        question: item.question,
        topic: item.topic,
        subject: item.subject,
        class_level: item.classLevel,
        board: item.board,
        wrong_answer: item.wrongAnswer,
        correct_answer: item.correctAnswer,
        explanation: item.explanation,
        error_type: item.errorType,
        status: item.status,
        review_count: item.reviewCount,
        correct_streak: item.correctStreak,
        next_review_at: item.nextReviewAt,
        last_reviewed_at: item.lastReviewedAt,
        source: item.source,
        source_id: item.sourceId ?? null,
        updated_at: new Date().toISOString(),
      }));

    if (rows.length === 0) return { ok: true };
    const { error } = await supabase.from(MISTAKE_BANK_TABLE).upsert(rows, { onConflict: "id" });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      skipped: true,
      error: error instanceof Error ? error.message : "Supabase sync is not configured.",
    };
  }
}

export async function loadMistakesFromSupabase(
  userId: string,
): Promise<{ ok: boolean; mistakes: MistakeRecord[]; skipped?: boolean; error?: string }> {
  if (!userId) return { ok: false, mistakes: [], skipped: true };
  try {
    const supabase = createBrowserSupabaseClient();
    const { data, error } = await supabase
      .from(MISTAKE_BANK_TABLE)
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });
    if (error) return { ok: false, mistakes: [], error: error.message };
    const mistakes = (data ?? []).map((row) => ({
      id: String(row.id),
      question: String(row.question ?? ""),
      topic: String(row.topic ?? "General"),
      subject: String(row.subject ?? "Mathematics"),
      classLevel: String(row.class_level ?? "9th"),
      board: String(row.board ?? "FBISE"),
      wrongAnswer: String(row.wrong_answer ?? ""),
      correctAnswer: String(row.correct_answer ?? ""),
      explanation: String(row.explanation ?? ""),
      errorType: row.error_type,
      status: row.status,
      reviewCount: Number(row.review_count ?? 0),
      correctStreak: Number(row.correct_streak ?? 0),
      nextReviewAt: String(row.next_review_at ?? new Date().toISOString()),
      lastReviewedAt: row.last_reviewed_at ? String(row.last_reviewed_at) : null,
      createdAt: String(row.created_at ?? new Date().toISOString()),
      source: row.source ?? "manual",
      sourceId: row.source_id ? String(row.source_id) : undefined,
      isDemo: false,
    })) as MistakeRecord[];
    return { ok: true, mistakes };
  } catch (error) {
    return {
      ok: false,
      mistakes: [],
      skipped: true,
      error: error instanceof Error ? error.message : "Supabase sync is not configured.",
    };
  }
}
