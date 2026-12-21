"use client";

import { useMedia, useReducedMotion } from "../_app/hooks";

/* Preview still policy (user decision 2026-12-19): Reduced Motion or a screen ≤ 900 px → every part is still (no stage
   drive, no auto demo, no line animation, no push). `flat` (≤ 900 px only): the part is also laid out as one static
   column (head, device, all notes; preview.css `.pvp[data-flat]`), with no stage state at all: no guide, no device
   scroll per step. Reduced Motion on a wide screen keeps the rail layout and its per-step static state (unchanged). */
export function usePreviewStill() {
  const reduced = useReducedMotion();
  const flat = useMedia("(max-width: 900px)");
  return { still: reduced || flat, flat };
}
