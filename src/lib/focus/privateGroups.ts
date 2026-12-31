import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";
import { privateGroupDisplayName } from "./privateGroupIdentity";
import { validPrivateGroupOrigin, readPrivateGroupBody } from "./privateGroupRequestSecurity";

type Action = "create" | "join" | "get" | "presence" | "rotate" | "revoke" | "close";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {status, headers:{"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer"}});
}
function fail(message: string, status: number) { return json({error:message},status); }

const messages: Record<string,[string,number]> = {
  GROUP_UNAUTHORIZED:["Sign in to use a private focus group.",401],
  GROUP_INVALID:["Invalid private group request.",400],
  GROUP_NOT_FOUND:["This private group or invite is unavailable.",404],
  GROUP_FORBIDDEN:["Only the host can manage this group.",403],
  GROUP_HOST_LIMIT:["Close an existing group before creating another.",409],
  GROUP_FULL:["This private group is full.",409],
};

/** All actor IDs and paid status originate in server-side authentication. */
export async function privateGroupRequest(request: Request, action: Action, roomId?: string) {
  if (!validPrivateGroupOrigin(request)) return fail("Invalid request origin.",403);
  if (roomId && !UUID.test(roomId)) return fail("This private group is unavailable.",404);
  const user = await getAuthenticatedUser();
  if (!user) return fail("Sign in to use a private focus group.",401);
  if (!hasSupabaseAdminConfig()) return fail("Private groups are not configured yet.",503);
  let body: Record<string,unknown> = {};
  if (["create","join","presence"].includes(action)) {
    const parsed = await readPrivateGroupBody(request);
    if (!parsed.ok) return fail(parsed.error,parsed.status);
    body = parsed.body;
  }
  let cycle: string | null = null;
  let inviteToken: string | undefined;
  let inviteHash: string | null = null;
  let pulse: string | null = null;
  if (action === "create") {
    if (body.cycle !== "classic" && body.cycle !== "deep") return fail("Choose a valid focus duration.",400);
    cycle = body.cycle;
  }
  try {
    if (action === "create" || action === "rotate") {
      const entitlement = await getEntitlementsForUser(user.id);
      if (!entitlement.isPaid) return fail("Private group hosting requires Pro.",403);
      inviteToken = randomBytes(32).toString("base64url");
      inviteHash = hash(inviteToken);
    } else if (action === "join") {
      if (typeof body.inviteToken !== "string" || !tokenPattern.test(body.inviteToken)) return fail("This private group or invite is unavailable.",404);
      inviteHash = hash(body.inviteToken);
    } else if (action === "presence" && body.pulse !== null && body.pulse !== undefined) {
      if (typeof body.pulse !== "string" || !["focused","stuck","break","done"].includes(body.pulse)) return fail("Invalid room status.",400);
      pulse = body.pulse;
    }
    const admin = createAdminSupabaseClient();
    const { data,error } = await admin.rpc("focus_private_group_action",{
      p_action:action, p_actor:user.id, p_room:roomId ?? null, p_cycle:cycle, p_hash:inviteHash, p_name:privateGroupDisplayName(user.name,user.email), p_pulse:pulse,
    });
    if (error) {
      const mapped = messages[error.message];
      if (mapped) return fail(...mapped);
      // Do not log token/hash or raw Supabase error detail.
      return fail("Private groups are temporarily unavailable.",503);
    }
    if (!data || typeof data !== "object") return fail("Private groups are temporarily unavailable.",503);
    return json(inviteToken ? {...data,inviteToken} : data, action==="create" ? 201 : 200);
  } catch {
    return fail("Private groups are temporarily unavailable.",503);
  }
}
