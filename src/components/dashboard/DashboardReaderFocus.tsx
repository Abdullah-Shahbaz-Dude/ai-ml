"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useState, type RefObject } from "react";

export type ReaderFocusMode = "focused" | "visible";
export const DASHBOARD_READER_FOCUS_EVENT = "toi:dashboard-reader-focus";
const defaultFocus = { enabled:false, active:false, mode:"visible" as ReaderFocusMode, setMode:(_mode:ReaderFocusMode)=>{} };
export const DashboardReaderFocusContext = createContext(defaultFocus);
export const useDashboardReaderFocus = () => useContext(DashboardReaderFocusContext);

/** Reading focus changes only by an explicit click or Escape, never by scrolling. */
export function useDashboardReaderFocusController(enabled: boolean, container: RefObject<HTMLDivElement | null>) {
  const [mode,setModeState] = useState<ReaderFocusMode>(() => enabled ? "focused" : "visible");
  const active = enabled && mode === "focused";
  const setMode = (next:ReaderFocusMode) => { if (enabled) setModeState(next); };
  useLayoutEffect(() => { setModeState(enabled ? "focused" : "visible"); },[enabled]);

  useLayoutEffect(() => {
    if (!enabled) return;
    // Keep keyboard focus in the reading surface before making navigation inert.
    if (active && document.activeElement instanceof HTMLElement && document.activeElement.closest("[data-dashboard-chrome]")) {
      container.current?.querySelector<HTMLElement>("[data-dashboard-reader-focus-toggle]")?.focus({preventScroll:true});
    }
    window.dispatchEvent(new CustomEvent(DASHBOARD_READER_FOCUS_EVENT,{detail:{active}}));
  },[active,enabled,container]);

  useEffect(() => {
    if (!enabled) return;
    return () => { window.dispatchEvent(new CustomEvent(DASHBOARD_READER_FOCUS_EVENT,{detail:{active:false}})); };
  },[enabled]);

  useEffect(() => {
    if (!active) return;
    const escape = (event:KeyboardEvent) => {
      if (event.key !== "Escape" || document.querySelector('[data-dashboard-reader-lessons-drawer][data-open="true"]')) return;
      setModeState("visible");
      container.current?.querySelector<HTMLElement>("[data-dashboard-reader-focus-toggle]")?.focus({preventScroll:true});
    };
    // Capture runs before the local drawer Escape handler can close its drawer.
    window.addEventListener("keydown",escape,true);
    return () => window.removeEventListener("keydown",escape,true);
  },[active,container]);

  return {enabled,active,mode,setMode};
}
