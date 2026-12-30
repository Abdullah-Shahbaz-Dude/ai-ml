"use client";

/**
 * Keep navigation synchronous. Only the local content CSS and control states
 * animate; never capture or fade the whole viewport (which can visibly flash).
 */
export function chapter5Transition(update: () => void) {
  update();
}
