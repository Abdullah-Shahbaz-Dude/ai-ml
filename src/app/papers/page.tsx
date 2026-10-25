import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import PapersVaultClient from "./PapersVaultClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Literature & Research Vault (Seminal Papers & Textbooks)",
  description:
    "Seminal AI & ML research papers (Attention Is All You Need, ResNet, LoRA, DDPM), foundational textbooks (Goodfellow, Bishop, Sutton & Barto), and official STEM board curricula.",
  path: "/papers",
  keywords: [
    "AI papers",
    "Transformer paper",
    "Deep Learning book",
    "PRML Bishop",
    "LoRA paper",
    "DDPM",
    "STEM textbooks",
    "FBISE physics",
    "PCTB mathematics",
  ],
});

export default function PapersPage() {
  return <PapersVaultClient />;
}
