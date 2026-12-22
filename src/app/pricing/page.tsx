import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import PricingClient from "./PricingClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Pricing & AI Tutor Pro",
  description:
    "Subscribe to AI Tutor Pro with Paddle for international cards or Safepay for JazzCash, Easypaisa, and Pakistani cards.",
  path: "/pricing",
});

export default function PricingPage() {
  return <PricingClient />;
}
