import { Metadata } from "next";
import PapersVaultClient from "./PapersVaultClient";

export const metadata: Metadata = {
  title: "Literature & Research Vault | Theory of Intelligence",
  description:
    "Seminal AI & ML research papers (Attention Is All You Need, ResNet, LoRA, DDPM), foundational textbooks (Goodfellow, Bishop, Sutton & Barto), and official STEM board curricula.",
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
};

export default function PapersPage() {
  return <PapersVaultClient />;
}
