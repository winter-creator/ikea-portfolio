"use client";

import { useLayoutEffect, type RefObject } from "react";

/* User Survey A+ / A++ — group-level focus (comparison only, 2026-12-14; NOT confirmed). The two groups (01 상품 탐색 =
   Q1·Q2, 02 구매 과정 = Q3·Q4) are the two stages: exactly one is active (opacity 1), the other at --dim (CSS). There is
   never a frame with no active group: the active index only moves 0 ↔ 1. No timers, no animation of position / size.

   fixed (A+ Fixed Dashboard): the A layout sits in a sticky box. The section is the box height + SPAN (one viewport)
     of extra scroll, so the box stays put while the reader scrolls SPAN. If the box is taller than the viewport, its
     sticky top is negative (bottom-aligned), so every row stays reachable. Switch 0 → 1 when the scroll inside the
     section passes overflow + SPAN / 2; back 1 → 0 once it is HYST px above that point.
   index (A++ Scroll Focus): left head sticky and centred (User Research rule); group 01 stays active until its bottom
     passes above the stuck left Index top (down: at the line; up: back once HYST px below it). The right column starts
     at the Index top (--usf-pt) and its bottom space (--usf-need) lets group 02's bottom reach the same line at the
     section end, so group 02 is held for its whole height + gap.
   still (Reduced Motion / ≤ 900px): nothing is set: both groups 100%, no extra scroll space, no sticky stage. */
const HYST = 24;

function yTo(n: Element | null | undefined, anc: HTMLElement) {
  let y = 0;
  for (let c = n instanceof HTMLElement ? n : null; c && c !== anc; c = c.offsetParent as HTMLElement | null) y += c.offsetTop;
  return y;
}

export function useGroupFocus(root: RefObject<HTMLElement | null>, mode: "fixed" | "index", still: boolean) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || still) return;
    const groups = [...el.querySelectorAll<HTMLElement>("[data-group]")];
    if (groups.length < 2) return;
    const box = el.querySelector<HTMLElement>(mode === "fixed" ? ".usap-box" : ".uspp-l");
    const idx = el.querySelector<HTMLElement>(".uspp-l .us-index");
    const right = el.querySelector<HTMLElement>(".uspp-r");
    let active = -1;
    let raf = 0;
    let L = 0;
    const set = (i: number) => {
      if (i === active) return;
      groups[active]?.removeAttribute("data-active");
      active = i;
      groups[i].setAttribute("data-active", "");
      el.setAttribute("data-at", String(Math.round(performance.now()))); // QA: last switch time
    };
    const measure = () => {
      if (mode === "fixed" && box) {
        el.style.setProperty("--ch", `${box.offsetHeight}px`);
      } else if (box && idx && right) {
        L = yTo(idx, box);
        el.style.setProperty("--usf-pt", `${Math.round(L)}px`);
        const last = groups[groups.length - 1];
        // footnote + gaps below the last group (rect difference: no transforms here; the right column is not an offsetParent)
        const tail = right.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom - parseFloat(getComputedStyle(right).paddingBottom);
        el.style.setProperty("--usf-need", `${Math.max(0, Math.ceil(box.offsetHeight - L - tail))}px`);
      }
    };
    const check = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      let qa: Record<string, number>;
      if (mode === "fixed" && box) {
        const ch = box.offsetHeight;
        const span = el.offsetHeight - ch;
        const over = Math.max(0, ch - vh);
        const at = over + span / 2; // scroll inside the section where 02 takes over
        const y = -r.top;
        let i = y >= at ? 1 : 0;
        if (active === 1 && i === 0 && y > at - HYST) i = 1;
        set(i);
        qa = { at: Math.round(at), span: Math.round(span), over: Math.round(over), y: Math.round(y) };
      } else {
        const b = groups[0].getBoundingClientRect().bottom; // group 01 bottom in the viewport
        let i = b <= L ? 1 : 0;
        if (active === 1 && i === 0 && b < L + HYST) i = 1;
        set(i);
        qa = { L: Math.round(L), g1Bottom: Math.round(b), y: Math.round(-r.top) };
      }
      el.setAttribute("data-qa-focus", JSON.stringify({ active, ...qa })); // QA
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const invalidate = () => {
      measure();
      on();
    };
    measure();
    set(0); // first entry: group 01 active without any input
    el.setAttribute("data-focus", "");
    check();
    const ro = new ResizeObserver(invalidate);
    [box, right, ...groups].forEach((n) => n && ro.observe(n));
    let live = true;
    document.fonts?.ready.then(() => live && invalidate());
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", invalidate);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", invalidate);
      groups.forEach((g) => g.removeAttribute("data-active"));
      ["data-focus", "data-at", "data-qa-focus"].forEach((a) => el.removeAttribute(a));
      ["--ch", "--usf-pt", "--usf-need"].forEach((p) => el.style.removeProperty(p));
    };
  }, [root, mode, still]);
}
