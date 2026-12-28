import { Suspense } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import AccountClient from "./AccountClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Account & Subscription",
  description: "View your Theory of Intelligence account, session, and AI Tutor Pro entitlement.",
  path: "/account",
  noIndex: true,
  follow: false,
});

export default function AccountPage() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-sm text-slate-500">Loading account…</p>}>
      <AccountClient />
    </Suspense>
  );
}
