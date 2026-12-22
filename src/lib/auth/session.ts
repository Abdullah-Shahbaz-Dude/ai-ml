import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";

export type AuthUser = {
  id: string;
  email: string | null;
  name: string;
};

export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  if (!hasSupabasePublicConfig()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;

    const metadata = data.user.user_metadata ?? {};
    const name =
      (typeof metadata.full_name === "string" && metadata.full_name.trim()) ||
      (typeof metadata.name === "string" && metadata.name.trim()) ||
      data.user.email?.split("@")[0] ||
      "Learner";

    return {
      id: data.user.id,
      email: data.user.email ?? null,
      name,
    };
  } catch {
    return null;
  }
}
