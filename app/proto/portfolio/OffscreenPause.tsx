"use client";

import { useEffect } from "react";

/* Off-screen pause for the integrated portfolio (performance pass 2026-12-21). Three infinite CSS loops kept running for
   the whole visit, whatever section the visitor was in (measured: Cover `hy-breathe` ×4 + its home app's
   `ika-marquee`, Insight `isf-float` ×3). Each section root that holds one gets `data-pf-off` while it is more than half
   a viewport away from the screen, and portfolio.css pauses those loops there. On screen nothing changes: same
   animation, same timing; a loop resumes where it stopped. (Preview parts already pause through `data-off`.) */
const ROOTS = [".hy-cover", ".isf"];

export default function OffscreenPause() {
  useEffect(() => {
    const els = ROOTS.flatMap((q) => [...document.querySelectorAll<HTMLElement>(q)]);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) (e.target as HTMLElement).toggleAttribute("data-pf-off", !e.isIntersecting);
      },
      { rootMargin: "50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      els.forEach((el) => el.removeAttribute("data-pf-off"));
    };
  }, []);
  return null;
}
