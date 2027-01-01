import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { getSimulationCatalog } from "./catalog";
import { SimulationLibrary } from "./SimulationLibrary";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata: Metadata = buildPageMetadata({
  title: "Mathematics Simulation Library",
  description: "Explore interactive simulations from TOI mathematics lessons and worked solutions, with class, chapter and topic filters.",
  path: "/simulations",
});

export default function Page() {
  const catalog = getSimulationCatalog();
  return <SimulationLibrary {...catalog} />;
}
