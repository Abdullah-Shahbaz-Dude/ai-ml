"use client";

import PageSkeleton from "@/components/ui/PageSkeleton";
import { useEffect, useState } from "react";
import ParentReportCard from "@/components/parent-report/ParentReportCard";
import ParentReportActions from "@/components/parent-report/ParentReportActions";
import type { ParentReportSnapshot } from "@/lib/parent-report/types";
import "@/components/parent-report/parent-report.css";

export default function PublicParentReportClient({
  token,
  shareUrl,
}: {
  token: string;
  shareUrl: string;
}) {
  const [snapshot, setSnapshot] = useState<ParentReportSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/parent-report/public/${encodeURIComponent(token)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "This parent link is invalid or has expired.");
        setSnapshot(json.snapshot);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load this report."));
  }, [token]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="text-2xl font-black text-[#0F172A]">Parent report unavailable</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{error}</p>
      </div>
    );
  }

  if (!snapshot) {
    return <PageSkeleton variant="report" label="Loading weekly parent report" />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <ParentReportActions snapshot={snapshot} shareUrl={shareUrl} />
      <div className="mt-4">
        <ParentReportCard snapshot={snapshot} />
      </div>
    </div>
  );
}
