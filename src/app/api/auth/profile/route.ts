import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getAccountDashboardRole } from "@/lib/auth/dashboardRole";
import { readStudyScope } from "@/lib/dashboard/toolRoutes";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({error:"Expected JSON."},{status:415});
  }
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({error:"Sign in to update your settings."},{status:401});
  const input = await request.json().catch(()=>null);
  if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).some(key => !["name","grade","board"].includes(key))) return NextResponse.json({error:"Invalid profile settings."},{status:400});
  const updates: Record<string,string> = {};
  if ("name" in input) {
    if (typeof input.name !== "string" || !input.name.trim() || input.name.trim().length > 80 || /[\u0000-\u001f\u007f]/.test(input.name)) return NextResponse.json({error:"Enter a display name between 1 and 80 characters."},{status:400});
    updates.toi_display_name = input.name.trim();
  }
  if ("grade" in input || "board" in input) {
    const roleState = await getAccountDashboardRole(user.id);
    if (roleState.roleUnavailable) return NextResponse.json({error:"Account role is temporarily unavailable."},{status:503});
    if (roleState.role !== "student") return NextResponse.json({error:"Only student accounts can set a study class."},{status:403});
    if (input.board !== "punjab" && input.board !== "fbise") return NextResponse.json({error:"Choose a valid board."},{status:400});
    const scope = readStudyScope(input.grade,input.board);
    if (!scope) return NextResponse.json({error:"Choose Class 9, 10, 11 or 12."},{status:400});
    updates.toi_study_grade = scope.grade;
    updates.toi_study_board = scope.board;
  }
  if (Object.keys(updates).length === 0) return NextResponse.json({error:"No settings to update."},{status:400});
  try {
    const supabase = await createServerSupabaseClient();
    const {data,error} = await supabase.auth.updateUser({data:updates});
    if (error || !data.user || data.user.id !== user.id) return NextResponse.json({error:"Could not save account settings."},{status:502});
    const metadata = data.user.user_metadata ?? {};
    return NextResponse.json({name:metadata.toi_display_name ?? user.name,studyScope:readStudyScope(metadata.toi_study_grade,metadata.toi_study_board) ?? null},{headers:{"Cache-Control":"private, no-store"}});
  } catch {
    return NextResponse.json({error:"Could not save account settings."},{status:502});
  }
}
