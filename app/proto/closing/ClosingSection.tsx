"use client";

import { useEffect } from "react";
import { useMedia, useReducedMotion } from "../_app/hooks";
import { R5 } from "./R5";
import { FINAL_TIMING, feedCss } from "./feedTiming";
import { useArrive } from "./useArrive";
import { useAutoClosing } from "./useAutoClosing";

/* Section 09 · Closing — FINAL (user decision 2026-12-23), the ninth and last section of "/" and /proto/portfolio.
   R5-D+ Premium Hybrid (R5-D paper with R3-5's plain print slot) on white: a receipt printed top → bottom, the two
   core values first, then "Thank you for your time."; timing B Balanced 2800ms (feedTiming.ts B segments, delay 120ms).
   - Payment annotation 24 → Closing top: one 1200ms Sine Auto Complete on one independent gesture (useAutoClosing).
   - The print starts at arrival (useArrive: `cl:land` or ≥ 98% in view with no drive running), finishes without
     further input, then holds the final frame. Re-entry never replays; off screen the feed pauses and resumes.
   - Reduced Motion / ≤ 900px: the final frame, no drive, no animation.
   No comparison UI (variant / timing switches, zoom, replay, state lock): those stay on /proto/closing only.
   ?at=cl jumps here (QA / direct access), like ?at=pv for Preview. */
const FINAL_CSS = feedCss([FINAL_TIMING]);

function Stage({ still }: { still: boolean }) {
  const { ref, on, vis } = useArrive(still, true);
  useAutoClosing(ref, still ? null : 1200);
  return (
    <section ref={ref} className="cl cl--r5dp" data-in={on} data-still={still} data-vis={vis} data-timing={FINAL_TIMING} aria-label="Closing">
      <R5 kind="dp" />
    </section>
  );
}

export default function ClosingSection() {
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("at") !== "cl") return;
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(".cl-final .cl");
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    }, 1100);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="hy cl-final">
      <style>{FINAL_CSS}</style>
      <Stage key={`cl-${still}`} still={still} />
    </div>
  );
}
