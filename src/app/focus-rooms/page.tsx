import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import FocusRoomsClient from "./FocusRoomsClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Study With Me Focus Rooms",
  description:
    "Silent Pomodoro focus rooms for Matric, FSc, and STEM students. Shared timers, live peer presence, daily streaks, and a weekly focus leaderboard.",
  path: "/focus-rooms",
  keywords: [
    "Study With Me",
    "Focus Rooms",
    "Pomodoro Study Timer",
    "FSc Study Streak",
    "Matric Focus Hall",
    "Silent Study Room",
  ],
});

export default function FocusRoomsPage() {
  return <FocusRoomsClient />;
}
