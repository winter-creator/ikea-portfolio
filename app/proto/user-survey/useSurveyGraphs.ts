"use client";

import { useEffect, type RefObject } from "react";

/* Section 04 · User Survey — graph interactions (user request 2026-12-19; A+R2 layout, Two-stage drive, 30 % focus,
   peek and sticky head unchanged). Data and printed values are untouched: every bar ends at its original geometry,
   every count-up ends on the printed string.

   Per graph, chosen from what the graph says:
   - Q1 (5-point distribution, peak in the middle 「보통이다 35%」): all bars grow TOGETHER — the reader sees the shape
     of the answers at once (no direction to follow); the printed 35% counts up with its bar.
   - Q2 / Q4 (ranked reasons, every row has a %): rows grow in RANK order (top first, 120 ms apart), each % counts up
     with its own bar — the ranking is read as it builds.
   - Q3 (4-point scale skewed to 「조금 복잡함 45%」): bars rise in SEQUENCE along the scale (간단하다 → 매우 복잡함,
     150 ms apart) — the build itself climbs toward the complex side; the printed 45% counts up with its bar.
   The right-hand graph of a group starts 250 ms after the left one (one group ≈ 1.1–1.4 s).

   Timing (the Desk Research lesson: never finish before the reader is there): a group plays when its stage has been
   REACHED — it is the active group (data-active), no stage / section drive is running (data-auto-state ≠ running on
   the stage track and on the section), and at least half of its plots is inside the viewport. It is reset to the
   start state only once the whole group has left the viewport, so going back to a still-visible group never flashes;
   coming back after it left replays it (re-entry). Reduced Motion / ≤ 900 px: the hook does nothing (complete
   graphs, as before). No timer or frame loop runs outside a play (≈ 1.4 s). */

type Bar = { li: HTMLElement; val: HTMLElement | null; to: number; text: string; delay: number; dur: number; ease: (t: number) => number };
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const sineIO = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

function barsOf(fig: HTMLElement, start: number): Bar[] {
  const out: Bar[] = [];
  if (fig.classList.contains("us-v")) {
    const lis = [...fig.querySelectorAll<HTMLElement>(".us-v__bars li")];
    // Q1 = together (more than 4 options: the 5-point scale), Q3 = in sequence along the scale
    const together = lis.length > 4;
    lis.forEach((li, i) => {
      const val = li.querySelector<HTMLElement>(".us-v__val");
      out.push({ li, val, to: val ? parseFloat(val.textContent ?? "0") : 0, text: val?.textContent ?? "", delay: start + (together ? 0 : i * 150), dur: together ? 900 : 600, ease: together ? sineIO : outCubic });
    });
  } else {
    [...fig.querySelectorAll<HTMLElement>(".us-h__rows li")].forEach((li, i) => {
      const val = li.querySelector<HTMLElement>(".us-h__v");
      out.push({ li, val, to: val ? parseFloat(val.textContent ?? "0") : 0, text: val?.textContent ?? "", delay: start + i * 120, dur: 700, ease: outCubic });
    });
  }
  return out;
}

export function useSurveyGraphs(ref: RefObject<HTMLElement | null>, still: boolean) {
  useEffect(() => {
    const el = ref.current;
    const host = el?.closest<HTMLElement>("[data-usr]");
    if (!el || still) return;
    const groups = [...el.querySelectorAll<HTMLElement>(".usf-g")];
    const plan = groups.map((g) => [...g.querySelectorAll<HTMLElement>("figure")].flatMap((f, j) => barsOf(f, j * 250)));
    // a value's box keeps its final width during the count-up (no row reflow): measured once, then fixed
    plan.flat().forEach((b) => {
      if (b.val) b.val.style.minWidth = `${Math.ceil(b.val.getBoundingClientRect().width)}px`;
    });
    const state: ("ready" | "play" | "done")[] = groups.map(() => "done");
    const rafs: number[] = groups.map(() => 0);
    const set = (b: Bar, k: number) => {
      b.li.style.setProperty("--k", k.toFixed(4));
      if (!b.val) return;
      b.val.style.opacity = k > 0 ? "1" : "0";
      b.val.textContent = k >= 1 ? b.text : `${Math.round(b.to * k)}%`;
    };
    const reset = (i: number) => {
      cancelAnimationFrame(rafs[i]);
      state[i] = "ready";
      groups[i].setAttribute("data-gfx", "ready");
      plan[i].forEach((b) => set(b, 0));
    };
    const play = (i: number) => {
      state[i] = "play";
      groups[i].setAttribute("data-gfx", "play");
      const t0 = performance.now();
      const end = Math.max(...plan[i].map((b) => b.delay + b.dur));
      const step = (now: number) => {
        const t = now - t0;
        plan[i].forEach((b) => set(b, b.ease(Math.min(1, Math.max(0, (t - b.delay) / b.dur)))));
        if (t < end) rafs[i] = requestAnimationFrame(step);
        else {
          state[i] = "done";
          groups[i].setAttribute("data-gfx", "done");
        }
      };
      rafs[i] = requestAnimationFrame(step);
    };
    const running = () => el.getAttribute("data-auto-state") === "running" || host?.getAttribute("data-auto-state") === "running";
    let pend = 0;
    const check = () => {
      pend = 0;
      const vh = window.innerHeight;
      groups.forEach((g, i) => {
        const r = g.getBoundingClientRect();
        if (r.bottom <= 0 || r.top >= vh) {
          if (state[i] !== "ready") reset(i); // left the viewport: the next arrival plays it again
          return;
        }
        if (state[i] !== "ready" || running() || !g.hasAttribute("data-active")) return;
        let seen = 0;
        let all = 0;
        g.querySelectorAll<HTMLElement>(".us-v__plot, .us-h__rows").forEach((p) => {
          const q = p.getBoundingClientRect();
          all += q.height;
          seen += Math.max(0, Math.min(q.bottom, vh) - Math.max(q.top, 0));
        });
        if (all > 0 && seen / all >= 0.5) play(i);
      });
    };
    const soon = () => {
      if (!pend) pend = requestAnimationFrame(check);
    };
    // start state: a group already on screen at mount (reload / ?at=) stays complete; the others wait for arrival
    el.setAttribute("data-gfx", "");
    groups.forEach((g, i) => {
      const r = g.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight) reset(i);
      else g.setAttribute("data-gfx", "done");
    });
    const mo = new MutationObserver(soon);
    mo.observe(el, { attributes: true, subtree: true, attributeFilter: ["data-auto-state", "data-active"] });
    if (host) mo.observe(host, { attributes: true, attributeFilter: ["data-auto-state"] });
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      mo.disconnect();
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      cancelAnimationFrame(pend);
      rafs.forEach((r) => cancelAnimationFrame(r));
      el.removeAttribute("data-gfx");
      groups.forEach((g) => g.removeAttribute("data-gfx"));
      plan.flat().forEach((b) => {
        b.li.style.removeProperty("--k");
        if (b.val) {
          b.val.textContent = b.text;
          b.val.style.removeProperty("opacity");
          b.val.style.removeProperty("min-width");
        }
      });
    };
  }, [ref, still]);
}
