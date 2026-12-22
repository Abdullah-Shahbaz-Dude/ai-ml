import "server-only";

import { createClient } from "@supabase/supabase-js";
import {
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
  hasSupabaseAdminConfig,
} from "./env";

export function createAdminSupabaseClient() {
  if (!hasSupabaseAdminConfig()) {
    throw new Error("Supabase service role environment variables are not configured.");
  }

  return createClient(getSupabaseUrl(), getSupabaseServiceRoleKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
