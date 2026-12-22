import "server-only";

import { createHash, randomBytes } from "crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig, hasSupabasePublicConfig } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_PARENT_REPORT } from "@/lib/billing/plans";
import { sanitizeParentSnapshot } from "./sanitize";
import type { ParentReportSnapshot } from "./types";

export class ParentReportConfigError extends Error {
  constructor(message = "Parent report storage is not configured.") {
    super(message);
    this.name = "ParentReportConfigError";
  }
}

function isMissingRelation(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const message = error.message ?? "";
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    error.code === "PGRST202" ||
    /does not exist|schema cache|could not find the (table|function)/i.test(message)
  );
}

export function hashParentReportToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function createParentReportToken(): string {
  return randomBytes(24).toString("base64url");
}

export async function userHasParentReportPro(userId: string): Promise<boolean> {
  const entitlements = await getEntitlementsForUser(userId);
  return entitlements.isPaid || entitlements.features.includes(FEATURE_PARENT_REPORT);
}

async function adminOrThrow() {
  if (!hasSupabaseAdminConfig()) {
    throw new ParentReportConfigError(
      "Supabase service role is not configured, so parent links cannot be stored yet.",
    );
  }
  return createAdminSupabaseClient();
}

export async function getOwnShare(userId: string): Promise<{
  token: string | null;
  revoked: boolean;
  configured: boolean;
}> {
  try {
    const admin = await adminOrThrow();
    const { data, error } = await admin
      .from("parent_report_shares")
      .select("token, revoked_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      if (isMissingRelation(error)) {
        return { token: null, revoked: false, configured: false };
      }
      throw error;
    }

    if (!data || data.revoked_at) {
      return { token: null, revoked: Boolean(data?.revoked_at), configured: true };
    }

    return { token: data.token as string, revoked: false, configured: true };
  } catch (error) {
    if (error instanceof ParentReportConfigError) {
      return { token: null, revoked: false, configured: false };
    }
    throw error;
  }
}

export async function upsertShareToken(userId: string): Promise<string> {
  const admin = await adminOrThrow();
  const token = createParentReportToken();
  const tokenHash = hashParentReportToken(token);
  const now = new Date().toISOString();

  const { error } = await admin.from("parent_report_shares").upsert(
    {
      user_id: userId,
      token,
      token_hash: tokenHash,
      revoked_at: null,
      updated_at: now,
    },
    { onConflict: "user_id" },
  );

  if (error) {
    if (isMissingRelation(error)) {
      throw new ParentReportConfigError(
        "Parent report tables are missing. Apply supabase/migrations/20261222120000_parent_weekly_progress_reports.sql.",
      );
    }
    throw error;
  }

  return token;
}

export async function revokeShareToken(userId: string): Promise<void> {
  const admin = await adminOrThrow();
  const { error } = await admin
    .from("parent_report_shares")
    .update({ revoked_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq("user_id", userId);

  if (error) {
    if (isMissingRelation(error)) {
      throw new ParentReportConfigError(
        "Parent report tables are missing. Apply supabase/migrations/20261222120000_parent_weekly_progress_reports.sql.",
      );
    }
    throw error;
  }
}

export async function saveSnapshot(userId: string, snapshot: ParentReportSnapshot): Promise<void> {
  const admin = await adminOrThrow();
  const clean = sanitizeParentSnapshot(snapshot);
  const { error } = await admin.from("parent_progress_snapshots").upsert(
    {
      user_id: userId,
      display_name: clean.displayName,
      grade_label: clean.gradeLabel,
      board_label: clean.boardLabel,
      week_start: clean.weekStart,
      week_end: clean.weekEnd,
      summary: clean.summary,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) {
    if (isMissingRelation(error)) {
      throw new ParentReportConfigError(
        "Parent report tables are missing. Apply supabase/migrations/20261222120000_parent_weekly_progress_reports.sql.",
      );
    }
    throw error;
  }
}

export async function getPublicParentReport(token: string): Promise<
  | { status: "ok"; snapshot: ParentReportSnapshot }
  | { status: "unavailable" | "pending" | "paused" | "unconfigured" }
> {
  if (!hasSupabaseAdminConfig() && !hasSupabasePublicConfig()) {
    return { status: "unconfigured" };
  }

  try {
    if (hasSupabasePublicConfig()) {
      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase.rpc("get_public_parent_report", { p_token: token });
      if (!error && data && typeof data === "object") {
        const payload = data as Record<string, unknown>;
        if (payload.ok === true) {
          const snapshot = sanitizeParentSnapshot({
            displayName: payload.displayName,
            gradeLabel: payload.gradeLabel,
            boardLabel: payload.boardLabel,
            weekStart: payload.weekStart,
            weekEnd: payload.weekEnd,
            summary: payload.summary,
            updatedAt: payload.updatedAt,
          });

          if (hasSupabaseAdminConfig()) {
            const admin = createAdminSupabaseClient();
            const hash = hashParentReportToken(token);
            const { data: share } = await admin
              .from("parent_report_shares")
              .select("user_id, revoked_at")
              .eq("token_hash", hash)
              .maybeSingle();
            if (!share || share.revoked_at) return { status: "unavailable" };
            const paid = await userHasParentReportPro(share.user_id as string);
            if (!paid) return { status: "paused" };
          }

          return { status: "ok", snapshot };
        }
        if (payload.reason === "pending") return { status: "pending" };
        return { status: "unavailable" };
      }
      if (error && !isMissingRelation(error)) {
        console.error("get_public_parent_report RPC failed:", error.message);
      }
    }

    if (!hasSupabaseAdminConfig()) {
      return { status: "unconfigured" };
    }

    const admin = createAdminSupabaseClient();
    const hash = hashParentReportToken(token);
    const { data: share, error: shareError } = await admin
      .from("parent_report_shares")
      .select("user_id, revoked_at")
      .eq("token_hash", hash)
      .maybeSingle();

    if (shareError) {
      if (isMissingRelation(shareError)) return { status: "unconfigured" };
      throw shareError;
    }
    if (!share || share.revoked_at) return { status: "unavailable" };

    const paid = await userHasParentReportPro(share.user_id as string);
    if (!paid) return { status: "paused" };

    const { data: snapshot, error: snapshotError } = await admin
      .from("parent_progress_snapshots")
      .select("display_name, grade_label, board_label, week_start, week_end, summary, updated_at")
      .eq("user_id", share.user_id)
      .maybeSingle();

    if (snapshotError) {
      if (isMissingRelation(snapshotError)) return { status: "unconfigured" };
      throw snapshotError;
    }
    if (!snapshot) return { status: "pending" };

    return {
      status: "ok",
      snapshot: sanitizeParentSnapshot({
        displayName: snapshot.display_name,
        gradeLabel: snapshot.grade_label,
        boardLabel: snapshot.board_label,
        weekStart: snapshot.week_start,
        weekEnd: snapshot.week_end,
        summary: snapshot.summary,
        updatedAt: snapshot.updated_at,
      }),
    };
  } catch (error) {
    if (error instanceof ParentReportConfigError) return { status: "unconfigured" };
    throw error;
  }
}
