"use client";

import { useEffect, useRef, type RefObject } from "react";

/* ── Insight stage drive: every stage, both directions (FINAL Insight, user-requested 2026-12-17; replaces the
   Stage 01 ⇄ 02-only hook of the same day). ONE hook for the whole track, so drives never overlap.
   - Track = 4 equal stages of its scroll span (L = 80svh). Arrival (content-aligned) position of stage k:
     k = 0 → track top, k ≥ 1 → stage boundary + 2px (rounding never drops back to the previous stage).
   - A NEW downward gesture that starts in stage k (0–2) drives to stage k + 1; a NEW upward gesture that starts in
     stage k (1–3) drives to stage k − 1. Common 1200ms Sine (shorter only when the start is already closer than one
     stage, min 240ms). One gesture = exactly one stage.
   - Timing: the stage switches when the drive STARTS (onStage), so the unchanged Sequenced Scroll timeline runs
     during the drive (the stage is sticky, the drive itself is invisible): quotes out 0–160 → icon 160–920 → text
     600–1160 → drive end 1200 → quotes settle 1400 + 140·j.
   - Inertia / repeats: the rest of the driving gesture is swallowed for up to 3s after the drive; after that a
     tainted gesture (or one that did not start in the current stage) is still held, never moving the page. A
     gesture that touched an earlier drive (User Survey → Insight, …) is tainted as well.
   - Section edges follow the section rule: upward in stage 01 = native (to User Survey); downward in stage 04 =
     native (Insight is the last section, nothing to drive to).
   - Input against the drive or a scrollbar / external scroll (|scrollY − driven| > 2) cancels; the stage then
     follows the scroll position again. Off when duration is null (Reduced Motion, ≤ 900px: static list).
   Listener order: the hook lives in the Track (child), so it registers BEFORE the section's useAutoInsight; it reads
   the other drives' data-auto-state instead of relying on defaultPrevented alone (same as useInsightStage). */
const GESTURE_GAP = 160;
const sine = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

function innerScroll(t: EventTarget | null, dy: number) {
  for (let n = t instanceof Element ? t : null; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (!/(auto|scroll)/.test(cs.overflowY) || n.scrollHeight <= n.clientHeight + 1) continue;
    const room = dy > 0 ? n.scrollHeight - n.clientHeight - n.scrollTop > 1 : n.scrollTop > 1;
    if (room || cs.overscrollBehaviorY !== "auto") return true;
  }
  return false;
}

const N = 4; // stages

/** `track`: the sticky track (4 equal stages of its scroll span; QA state data-auto-* is written on it).
 *  `onStage`: called with the target stage when a drive starts, and with null when it ends or is cancelled. */
export function useStageDrive(track: RefObject<HTMLElement | null>, duration: number | null, onStage: (s: number | null) => void) {
  const cb = useRef(onStage);
  useEffect(() => {
    cb.current = onStage;
  });
  useEffect(() => {
    const el = track.current;
    if (!el || duration == null) return;
    const others = () => [
      el.closest<HTMLElement>(".isf"), // useAutoInsight (User Survey → Insight)
      document.querySelector<HTMLElement>("[data-usr]"),
      document.querySelector<HTMLElement>(".usapr2"),
      document.querySelector<HTMLElement>("[data-urs] .ur--cp"),
      document.querySelector<HTMLElement>(".dsk__in"),
      document.querySelector<HTMLElement>(".dsk"),
    ];
    let raf = 0;
    let running = false;
    let dir = 0; // +1 forward, −1 reverse (running drive, or the last one while guarded)
    let guard = false;
    let guardStart = 0;
    let lastWheel = -Infinity;
    let tainted = false;
    let prevTaint = false;
    let prevTaintAt = 0;
    let startZone = -1;
    let touchY: number | null = null;
    let touchTainted = false;
    let touchZone = -1;
    let driven = 0;
    const state = (v: "idle" | "running" | "guard") => el.setAttribute("data-auto-state", v);
    const earlierRunning = () => others().some((n) => n?.dataset.autoState === "running");
    const earlierBusy = (fresh: boolean) => earlierRunning() || (!fresh && others().some((n) => n?.dataset.autoState === "guard"));
    const geo = () => {
      const top = Math.ceil(window.scrollY + el.getBoundingClientRect().top);
      const L = (el.offsetHeight - window.innerHeight) / N; // one stage of scroll
      return { top, L, at: (k: number) => (k === 0 ? top : Math.ceil(top + k * L) + 2) };
    };
    /** stage the scroll position is in (−1 = outside the track) */
    const zone = () => {
      const g = geo();
      const y = window.scrollY;
      if (y < g.top - 1 || y > g.top + N * g.L + 1) return -1;
      return Math.min(N - 1, Math.max(0, Math.floor((y - g.top) / g.L)));
    };
    const cancel = () => {
      cancelAnimationFrame(raf);
      running = false;
      state("idle");
      cb.current(null);
    };
    const start = (k: number, d: 1 | -1) => {
      const g = geo();
      const from = window.scrollY;
      const target = k + d;
      const to = g.at(target);
      const dur = Math.max(240, duration * Math.min(1, Math.abs(to - from) / Math.max(1, g.L)));
      const t0 = performance.now();
      running = true;
      dir = d;
      tainted = true;
      driven = from;
      state("running");
      cb.current(target); // switch the stage now: the Sequenced Scroll timeline runs during the drive
      el.setAttribute("data-auto-run", JSON.stringify({ stage: target, from: Math.round(from), to, dur: Math.round(dur), t0: Math.round(t0) }));
      const step = (now: number) => {
        if (Math.abs(window.scrollY - driven) > 2) return cancel();
        const t = Math.min(1, (now - t0) / dur);
        window.scrollTo({ top: from + (to - from) * sine(t), behavior: "instant" });
        driven = window.scrollY;
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          running = false;
          guard = true;
          guardStart = now;
          state("guard");
          cb.current(null);
          el.setAttribute("data-auto-done", JSON.stringify({ stage: target, y: window.scrollY, ms: Math.round(now - t0), at: Math.round(now) }));
        }
      };
      raf = requestAnimationFrame(step);
    };
    const releaseGuard = () => {
      guard = false;
      state("idle");
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      const fresh = now - lastWheel >= GESTURE_GAP;
      if (fresh) {
        tainted = prevTaint = false;
        startZone = zone();
      }
      lastWheel = now;
      const d = Math.sign(e.deltaY);
      if (running) {
        if (d === -dir) cancel(); // against the drive: the user takes over
        else {
          e.preventDefault();
          tainted = true;
        }
        return;
      }
      if (guard) {
        if (d === dir && tainted && now - guardStart < 3000) {
          e.preventDefault(); // rest of the gesture that drove: never a second stage
          return;
        }
        releaseGuard();
      }
      if (e.defaultPrevented || earlierBusy(fresh)) {
        if (!prevTaint) prevTaintAt = now;
        tainted = prevTaint = true; // belongs to an earlier drive (User Survey → Insight, …)
        return;
      }
      const z = zone();
      if (z < 0 || innerScroll(e.target, e.deltaY)) return;
      const t = z + d;
      if (d === 0 || t < 0 || t >= N) return; // section edges: native (section rule)
      // inertia of a drive (this one after its guard, or an earlier one) or a gesture that did not start in this stage:
      // hold, so it never skips a stage
      if ((prevTaint && now - prevTaintAt < 4000) || tainted || startZone !== z) {
        e.preventDefault();
        return;
      }
      if (Math.abs(e.deltaY) > 2) {
        e.preventDefault();
        start(z, d as 1 | -1);
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null;
      touchTainted = earlierRunning();
      touchZone = zone();
      if (guard) releaseGuard();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (running) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (e.defaultPrevented || earlierRunning()) touchTainted = true;
      const y = e.touches[0]?.clientY;
      if (touchTainted || touchY == null || y == null || innerScroll(e.target, touchY - y)) return;
      const z = zone();
      if (z < 0 || z !== touchZone || Math.abs(touchY - y) <= 10) return;
      const d = touchY - y > 0 ? 1 : -1;
      if (z + d < 0 || z + d >= N) return;
      if (e.cancelable) e.preventDefault();
      start(z, d);
    };
    const onTouchEnd = () => (touchY = null);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.closest("dialog"))) return;
      const isSpace = e.key === " " && !e.shiftKey;
      if (isSpace && t && /^(BUTTON|A|SUMMARY)$/.test(t.tagName)) return;
      const downKey = e.key === "ArrowDown" || e.key === "PageDown" || isSpace;
      const upKey = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      if (running) {
        if ((upKey && dir > 0) || (downKey && dir < 0)) cancel();
        else if (downKey || upKey) e.preventDefault();
        return;
      }
      if (guard) releaseGuard();
      if (e.defaultPrevented || e.repeat || earlierRunning()) return;
      const z = zone();
      const d = downKey ? 1 : upKey ? -1 : 0;
      if (z < 0 || d === 0 || z + d < 0 || z + d >= N) return;
      e.preventDefault();
      start(z, d);
    };
    state("idle");
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      el.removeAttribute("data-auto-state");
      cb.current(null);
    };
  }, [track, duration]);
}
