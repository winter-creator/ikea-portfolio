"use client";

import { useEffect, useRef, useState } from "react";

/* Closing arrival (shared by the final section, ClosingSection.tsx, and the comparison page).
   R1–R4: 60% of the section in view. R5 (sync, 2026-12-22): the receipt starts printing only once the section has
   landed — fully in view (≥ 98%) while no Payment → Closing drive is running, or the drive's `cl:land` — so the print
   never runs (or ends) while the page is still moving. Once in, it stays in: a re-entry never replays.
   `vis` pauses the feed while the section is off screen (no animation runs out of view). */
export function useArrive(still: boolean, sync: boolean) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setIn] = useState(false);
  const [vis, setVis] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const full = () => {
      const r = el.getBoundingClientRect();
      return (Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0)) / Math.max(1, r.height) >= 0.98;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        setVis(e.isIntersecting);
        if (!sync) return e.intersectionRatio >= 0.6 && setIn(true);
        if (e.intersectionRatio >= 0.98 && el.dataset.autoState !== "running") setIn(true);
      },
      { threshold: sync ? [0, 0.98] : [0, 0.6] },
    );
    const onLand = () => full() && setIn(true);
    io.observe(el);
    el.addEventListener("cl:land", onLand);
    return () => {
      io.disconnect();
      el.removeEventListener("cl:land", onLand);
    };
  }, [still, sync]);
  return { ref, on: still || inView, vis };
}
