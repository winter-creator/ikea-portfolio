"use client";

import { useEffect, useRef, type RefObject } from "react";

/* ── Preview stage drive (comparison page /proto/preview/refinement only, 2026-12-17; NOT confirmed).
   Copy of the FINAL Insight useStageDrive (insight/useStageDrive.ts, left untouched) with the stage count as a
   parameter: a NEW gesture that starts in stage k drives exactly one stage (k ± 1), 1200ms Sine in-out; arrival =
   track top (stage 0) or stage boundary + 2px; the stage switches at the drive start (onStage); inertia swallowed
   ≤ 3s, tainted gestures held; input against the drive or a scrollbar scroll cancels; section edges native.
   Off when duration is null (Reduced Motion, ≤ 900px). */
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


/** `track`: the sticky track (4 equal stages of its scroll span; QA state data-auto-* is written on it).
 *  `onStage`: called with the target stage when a drive starts, and with null when it ends or is cancelled. */
export function usePreviewStage(
  track: RefObject<HTMLElement | null>,
  N: number,
  duration: number | null,
  onStage: (s: number | null) => void,
  /** optional absolute scrollY of each stage (length N), for stages of unequal length (A+ rail: part head + steps).
   *  Omitted = N equal stages of the track (B). */
  stops?: () => number[],
  /** called right after each drive scrollTo (same frame): scroll-linked visuals measure after the scroll (A+ rail lines) */
  onDrive?: () => void,
) {
  const stopsRef = useRef(stops);
  const driveRef = useRef(onDrive);
  useEffect(() => {
    stopsRef.current = stops;
    driveRef.current = onDrive;
  });
  const cb = useRef(onStage);
  useEffect(() => {
    cb.current = onStage;
  });
  useEffect(() => {
    const el = track.current;
    if (!el || duration == null) return;
    const others = () => [
      document.querySelector<HTMLElement>("[data-pvh]"), // useAutoPreview (Insight → Preview, 8-section page)
      document.querySelector<HTMLElement>(".isf-track"), // Insight stage drive
      document.querySelector<HTMLElement>(".isf"), // useAutoInsight (User Survey → Insight)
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
      const st = stopsRef.current?.();
      if (st) return { top: st[0], L: 0, at: (k: number) => st[k], st };
      const top = Math.ceil(window.scrollY + el.getBoundingClientRect().top);
      const L = (el.offsetHeight - window.innerHeight) / N; // one stage of scroll
      return { top, L, at: (k: number) => (k === 0 ? top : Math.ceil(top + k * L) + 2), st: null };
    };
    /** stage the scroll position is in (−1 = outside the track) */
    const zone = () => {
      const g = geo();
      const y = window.scrollY;
      if (g.st) {
        if (y < g.st[0] - 1 || y > g.st[N - 1] + 1) return -1;
        let k = 0;
        // stops are rail stage starts rounded up + 2 (ceil(top + k·L) + 2) while the parts show the stage by
        // floor((y − top) / L): a 3 px tolerance keeps the two in step. Without it, a native scroll back into the track
        // from below the section could stop 1–2 px above the last stop: the part showed the last stage, this hook read
        // the one before and the next gesture skipped a stage (Payment 24 → 22, found in the integrated walk 2026-12-19)
        for (let i = 1; i < N; i++) if (y >= g.st[i] - 3) k = i;
        return k;
      }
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
      const full = g.st ? Math.abs(g.at(target) - g.at(k)) : g.L; // one stage of scroll
      const dur = Math.max(240, duration * Math.min(1, Math.abs(to - from) / Math.max(1, full)));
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
        driveRef.current?.();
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
      if (z < 0 && d < 0 && !innerScroll(e.target, e.deltaY)) {
        // native scroll back into the track from below the section: stop at the last stage's rest instead of passing
        // it by part of a wheel step (8-section walk 2026-12-19: 1440 × 900 overshot Payment 24 by 14 px)
        const last = geo().at(N - 1);
        const y = window.scrollY;
        if (y > last + 1 && y + e.deltaY < last) {
          e.preventDefault();
          window.scrollTo({ top: last, behavior: "instant" });
          return;
        }
      }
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
  }, [track, N, duration]);
}
