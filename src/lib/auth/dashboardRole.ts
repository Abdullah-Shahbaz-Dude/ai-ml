import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isDashboardRole, type DashboardRole } from "@/lib/dashboard/roles";

export async function getAccountDashboardRole(userId: string): Promise<{ role: DashboardRole | null; roleUnavailable: boolean }> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.from("dashboard_account_roles").select("role").eq("user_id", userId).maybeSingle();
    if (error) return { role: null, roleUnavailable: true };
    return { role: isDashboardRole(data?.role) ? data.role : null, roleUnavailable: false };
  } catch {
    return { role: null, roleUnavailable: true };
  }
}
