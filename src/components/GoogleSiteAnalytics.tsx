"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const MEASUREMENT_ID = "G-11FZ1L3YQS";
const CONSENT_KEY = "toi-google-analytics-v1";
type Preference = "unknown" | "allowed" | "declined";
type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  "ga-disable-G-11FZ1L3YQS"?: boolean;
};

// Nothing from account, dashboard, tutor, form or assessment routes is measured.
const PUBLIC_ROOTS = new Set([
  "academy", "ai-ml", "ai-lab", "blog", "concepts", "derivations",
  "practicals", "papers", "projects", "roadmap", "videos", "study-packs",
  "pricing", "about", "now", "uses", "privacy", "terms",
]);
function isPublic(path: string) {
  return path === "/" || PUBLIC_ROOTS.has(path.split("/")[1]);
}

export default function GoogleSiteAnalytics() {
  const pathname = usePathname() || "/";
  const [preference, setPreference] = useState<Preference>("unknown");
  const [ready, setReady] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const initialized = useRef(false);
  const lastPage = useRef("");

  useEffect(() => {
    try {
      const value = localStorage.getItem(CONSENT_KEY);
      if (value === "allowed" || value === "declined") setPreference(value);
    } catch {}
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === CONSENT_KEY) {
        setPreference(event.newValue === "allowed" ? "allowed" : event.newValue === "declined" ? "declined" : "unknown");
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const choose = (value: Preference) => {
    setPreference(value);
    setShowSettings(false);
    try { localStorage.setItem(CONSENT_KEY, value); } catch {}
    if (value !== "allowed") {
      const w = window as GoogleWindow;
      w[`ga-disable-${MEASUREMENT_ID}`] = true;
      w.gtag?.("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      for (const name of ["_ga", "_ga_11FZ1L3YQS"]) {
        document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
        document.cookie = `${name}=; Max-Age=0; path=/; domain=theoryofintelligence.com; SameSite=Lax`;
      }
    }
  };

  useEffect(() => {
    const w = window as GoogleWindow;
    const productionHost = process.env.NODE_ENV === "production" &&
      ["theoryofintelligence.com", "www.theoryofintelligence.com"].includes(window.location.hostname);
    const enabled = ready && preference === "allowed" && isPublic(pathname) && productionHost;
    w[`ga-disable-${MEASUREMENT_ID}`] = !enabled;
    if (!enabled) {
      lastPage.current = "";
      return;
    }

    // Explicitly send a safe public path, never query strings, account identities or form contents.
    const pageLocation = `${window.location.origin}${pathname}`;
    let referrer = "";
    try { if (document.referrer) referrer = new URL(document.referrer).origin + "/"; } catch {}
    if (!initialized.current) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer!.push(arguments); };
      w.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      w.gtag("js", new Date());
      w.gtag("config", MEASUREMENT_ID, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: pageLocation,
        page_referrer: referrer,
      });
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
      document.head.appendChild(script);
      initialized.current = true;
    } else {
      w.gtag?.("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    }
    if (lastPage.current !== pathname) {
      w.gtag?.("event", "page_view", { page_location: pageLocation, page_referrer: referrer, page_title: document.title, send_to: MEASUREMENT_ID });
      lastPage.current = pathname;
    }
  }, [pathname, preference, ready]);

  if (!ready || !isPublic(pathname)) return null;
  const showNotice = preference === "unknown" || showSettings;
  if (!showNotice) {
    return pathname === "/privacy" ? (
      <button type="button" onClick={() => setShowSettings(true)} className="fixed bottom-4 left-4 z-40 rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm font-medium text-teal-800 shadow-sm">
        Cookie preferences
      </button>
    ) : null;
  }
  return (
    <aside aria-label="Cookie preferences" className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl rounded-xl border border-teal-200 bg-white p-4 text-slate-800 shadow-lg dark:border-teal-800 dark:bg-slate-900 dark:text-slate-100">
      <p className="text-sm font-semibold">Cookie preferences</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">We use optional cookies to understand site usage and improve your learning experience. Accept only if you are 18 or older. You can decline and continue learning. <Link href="/privacy" className="underline">Privacy policy</Link>.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => choose("declined")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium">Decline</button>
        <button type="button" onClick={() => choose("allowed")} className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-medium text-white">Accept</button>
      </div>
    </aside>
  );
}
