import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// Public curriculum readers are immutable build artifacts. A completely
// cookie-free request needs no session refresh. Preserve the original broad
// matcher whenever ANY cookie is supplied, including chunked auth cookies;
// protect every other route exactly as before. Hashed public reader JSON is
// an immutable asset, never a session-bearing page.
export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|academy/reader-data/[a-f0-9]{64}\\.json$|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
      has: [{ type: "header", key: "cookie" }],
    },
    "/((?!_next/static|_next/image|favicon.ico|academy/reader-data/[a-f0-9]{64}\\.json$|academy(?:/|$)|ai-ml(?:/|$)|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
