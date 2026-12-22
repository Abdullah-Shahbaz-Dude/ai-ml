import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getSiteUrl } from "@/lib/siteUrl";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";
import { sanitizeParentSnapshot } from "@/lib/parent-report/sanitize";
import {
  ParentReportConfigError,
  getOwnShare,
  revokeShareToken,
  saveSnapshot,
  upsertShareToken,
  userHasParentReportPro,
} from "@/lib/parent-report/store";

export const runtime = "nodejs";

function shareUrl(token: string): string {
  return `${getSiteUrl()}/parent-report/${token}`;
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to manage a parent report." }, { status: 401 });
  }

  const [share, isPro] = await Promise.all([getOwnShare(user.id), userHasParentReportPro(user.id)]);

  return NextResponse.json({
    configured: share.configured,
    isPro,
    displayName: user.name,
    token: isPro ? share.token : null,
    shareUrl: isPro && share.token ? shareUrl(share.token) : null,
    revoked: share.revoked,
  });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to manage a parent report." }, { status: 401 });
  }

  if (!checkRateLimit(`parent-report:${user.id}:${clientIp(request)}`, 30, 60_000)) {
    return NextResponse.json({ error: "Please wait a moment and try again." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as
    | { action?: string; snapshot?: unknown }
    | null;
  const action = body?.action;
  const isPro = await userHasParentReportPro(user.id);

  try {
    if (action === "sync") {
      const snapshot = sanitizeParentSnapshot(body?.snapshot);
      if (!snapshot.weekStart || !snapshot.weekEnd) {
        return NextResponse.json({ error: "A weekly snapshot is required." }, { status: 400 });
      }
      await saveSnapshot(user.id, snapshot);
      const share = await getOwnShare(user.id);
      return NextResponse.json({
        ok: true,
        configured: share.configured,
        isPro,
        shareUrl: isPro && share.token ? shareUrl(share.token) : null,
      });
    }

    if (!isPro) {
      return NextResponse.json(
        {
          error: "A live parent accountability link is included with AI Tutor Pro.",
          upgradeUrl: "/pricing",
        },
        { status: 402 },
      );
    }

    if (action === "generate" || action === "regenerate") {
      if (body?.snapshot) {
        await saveSnapshot(user.id, sanitizeParentSnapshot(body.snapshot));
      }
      const token = await upsertShareToken(user.id);
      return NextResponse.json({
        ok: true,
        token,
        shareUrl: shareUrl(token),
      });
    }

    if (action === "revoke") {
      await revokeShareToken(user.id);
      return NextResponse.json({ ok: true, token: null, shareUrl: null });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    if (error instanceof ParentReportConfigError) {
      return NextResponse.json({ error: error.message, configured: false }, { status: 503 });
    }
    console.error("POST /api/parent-report failed:", error);
    return NextResponse.json({ error: "Unable to update the parent report." }, { status: 500 });
  }
}
