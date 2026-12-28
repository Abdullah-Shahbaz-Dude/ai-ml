import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import PricingClient from "./PricingClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Pricing & AI Tutor Pro",
  description:
    "Compare Free and Pro plans for Matric and FSc. Pakistan checkout uses Safepay for JazzCash, Easypaisa, and local cards. Overseas checkout uses Paddle.",
  path: "/pricing",
});

export default function PricingPage() {
  return <PricingClient />;
}
