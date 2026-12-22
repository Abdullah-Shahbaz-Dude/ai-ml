import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/siteUrl";
import PublicParentReportClient from "./PublicParentReportClient";

export const metadata: Metadata = {
  title: "Parent Weekly Progress Report",
  description: "Read-only weekly study summary for parents.",
  robots: { index: false, follow: false },
};

export default async function PublicParentReportPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <PublicParentReportClient
      token={token}
      shareUrl={`${getSiteUrl()}/parent-report/${token}`}
    />
  );
}
