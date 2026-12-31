import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import FocusRoomsClient from "./FocusRoomsClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Study With Me Focus Rooms",
  description:
    "Free private Pomodoro focus timers and daily study goals for Matric, FSc, and STEM students. Premium hosts can create invitation-only group study rooms with synchronized timers.",
  path: "/focus-rooms",
  keywords: [
    "Study With Me",
    "Focus Rooms",
    "Pomodoro Study Timer",
    "FSc Study Streak",
    "Matric Focus Timer",
    "Silent Study Room",
  ],
});

export default function FocusRoomsPage() {
  return <FocusRoomsClient />;
}
