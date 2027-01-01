/**
 * Temporary curriculum review gate. Keep source :::sim declarations, presets,
 * and source mappings intact. Re-enable this single flag when the embedded
 * lesson/solution experience is approved. The standalone Simulation Library
 * explicitly opts into the gallery context, irrespective of this gate.
 */
export const EMBEDDED_LESSON_SIMULATIONS_ENABLED = false;

export type SimulationRenderContext = "lesson" | "gallery";

export function canRenderSimulation(context: SimulationRenderContext): boolean {
  return context === "gallery" || EMBEDDED_LESSON_SIMULATIONS_ENABLED;
}
