import { Suspense } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import AuthClient from "./AuthClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign In & Create Account",
  description:
    "Sign in to access your lesson progress, interactive 3D simulations, and AI Tutor on Theory of Intelligence.",
  path: "/login",
  noIndex: true,
  follow: true,
});

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f7f9fb]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" />
        </div>
      }
    >
      <AuthClient />
    </Suspense>
  );
}
