import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";
import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";

let cached: SupabaseClient | null | undefined;

export function tryCreateBrowserSupabaseClient(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  if (!hasSupabasePublicConfig()) {
    cached = null;
    return cached;
  }
  try {
    cached = createBrowserSupabaseClient();
    return cached;
  } catch {
    cached = null;
    return cached;
  }
}

export type FocusChannel = RealtimeChannel;
