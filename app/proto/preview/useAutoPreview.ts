"use client";

import { useEffect } from "react";

/* ── Insight (end) → Preview Auto Complete (8-section portfolio /proto/portfolio, user-approved integration 2026-12-19).
   Eighth step of the common section rule (1200ms Sine). Copy of useAutoInsight (FINAL, left untouched) with the range
   moved:
   - Range: Insight Stage 04 at rest (the last arrival of its stage drive, track top + 3·L + 2, where the stage drive
     hands downward input back to native scroll; the track's last 80svh only holds Stage 04, so the section is fully
     seen there) → Preview top (Main home head = Preview stage 0). Found in the 8-section walk: starting at the section
     bottom instead left ~880 px of scroll that changed nothing between Stage 04 and the Preview drive. Only a NEW downward
     input that starts inside the range drives there (Sine, distance-scaled, min 240ms).
   - The Insight stage drive (.isf-track) and the User Survey → Insight drive (.isf) are earlier drives: a gesture they
     consumed or touched is tainted (inertia held ≤ 4s, swallowed ≤ 3s after this drive). The Preview stage hooks list
     this hook's host as an earlier drive in turn (usePreviewStage).
   - Upward input or a scrollbar / external scroll (|scrollY − driven| > 2) cancels. Off when duration is null
     (Reduced Motion, ≤ 900px). */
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

/** `target`: selector of the Preview host (drive target = its top; QA state data-auto-* is written on it). */
export function useAutoPreview(target: string, duration: number | null) {
  useEffect(() => {
    const host = document.querySelector<HTMLElement>(target);
    const s2 = document.querySelector<HTMLElement>(".isf"); // Insight section (range start)
    if (!host || !s2 || duration == null) return;
    const others = () => [
      document.querySelector<HTMLElement>(".isf-track"), // Insight stage drive
      document.querySelector<HTMLElement>(".isf"), // useAutoInsight (US → Insight)
      document.querySelector<HTMLElement>("[data-usr]"), // useAutoSurvey (UR → US)
      document.querySelector<HTMLElement>(".usapr2"), // User Survey stage drive
      document.querySelector<HTMLElement>("[data-urs] .ur--cp"), // useAutoUser (Desk S2 → User Research)
      document.querySelector<HTMLElement>(".dsk__in"),
      document.querySelector<HTMLElement>(".dsk"),
      document.querySelector<HTMLElement>(".sc .ov"),
      document.querySelector<HTMLElement>(".sc .sc-b"),
      document.querySelector<HTMLElement>(".sc .hy-cover"),
    ];
    let raf = 0;
    let running = false;
    let guard = false;
    let guardStart = 0;
    let lastWheel = -Infinity;
    let tainted = false;
    let prevTaint = false;
    let prevTaintAt = 0;
    let startedIn = false;
    let touchY: number | null = null;
    let touchTainted = false;
    let driven = 0;
    const state = (v: "idle" | "running" | "guard") => (host.dataset.autoState = v);
    const earlierRunning = () => others().some((n) => n?.dataset.autoState === "running");
    const earlierBusy = (fresh: boolean) => earlierRunning() || (!fresh && others().some((n) => n?.dataset.autoState === "guard"));
    const geo = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const b = s2.getBoundingClientRect();
      const tr = s2.querySelector<HTMLElement>(".isf-track");
      let from = Math.max(Math.ceil(y + b.top), Math.floor(y + b.bottom) - vh);
      if (tr) {
        // same arrival rule as insight/useStageDrive.ts (4 stages; stage k ≥ 1 = ceil(top + k·L) + 2)
        const top = Math.ceil(y + tr.getBoundingClientRect().top);
        from = Math.ceil(top + 3 * ((tr.offsetHeight - vh) / 4)) + 2;
      }
      const to = Math.min(max, Math.ceil(y + host.getBoundingClientRect().top));
      return { from, to };
    };
    const inRange = () => {
      const g = geo();
      const y = window.scrollY;
      return g.to > g.from - 1 && y >= g.from - 1 && y < g.to - 1;
    };
    const cancel = () => {
      cancelAnimationFrame(raf);
      running = false;
      state("idle");
    };
    const start = () => {
      const g = geo();
      const from = window.scrollY;
      const dur = Math.max(240, duration * ((g.to - from) / Math.max(1, g.to - g.from)));
      const t0 = performance.now();
      running = true;
      tainted = true;
      driven = from;
      state("running");
      host.dataset.autoRun = JSON.stringify({ from: Math.round(from), to: g.to, dur: Math.round(dur), t0: Math.round(t0) });
      const step = (now: number) => {
        if (Math.abs(window.scrollY - driven) > 2) return cancel();
        const t = Math.min(1, (now - t0) / dur);
        window.scrollTo({ top: from + (g.to - from) * sine(t), behavior: "instant" });
        driven = window.scrollY;
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          running = false;
          guard = true;
          guardStart = now;
          state("guard");
          host.dataset.autoDone = JSON.stringify({ y: window.scrollY, ms: Math.round(now - t0), at: Math.round(now) });
        }
      };
      raf = requestAnimationFrame(step);
    };
    const releaseGuard = () => {
      guard = false;
      state("idle");
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const now = performance.now();
      const fresh = now - lastWheel >= GESTURE_GAP;
      if (fresh) {
        tainted = prevTaint = false;
        startedIn = inRange();
      }
      lastWheel = now;
      const down = e.deltaY > 0 && Math.abs(e.deltaY) >= Math.abs(e.deltaX);
      if (running) {
        if (e.deltaY < 0) cancel();
        else {
          e.preventDefault();
          tainted = true;
        }
        return;
      }
      if (guard) {
        if (down && tainted && now - guardStart < 3000) {
          e.preventDefault();
          return;
        }
        releaseGuard();
      }
      if (e.defaultPrevented || earlierBusy(fresh)) {
        if (!prevTaint) prevTaintAt = now;
        tainted = prevTaint = true;
        return;
      }
      if (!down || !inRange() || innerScroll(e.target, e.deltaY)) return;
      if ((prevTaint && now - prevTaintAt < 4000) || tainted || !startedIn) {
        e.preventDefault(); // earlier drive's inertia, or a reading gesture that reached the Insight end: hold
        return;
      }
      if (e.deltaY > 2) {
        e.preventDefault();
        start();
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null;
      touchTainted = earlierRunning() || !inRange();
      if (guard) releaseGuard();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (running) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (e.defaultPrevented || earlierRunning()) touchTainted = true;
      const y = e.touches[0]?.clientY;
      if (touchTainted || touchY == null || y == null) return;
      if (touchY - y > 10 && inRange() && !innerScroll(e.target, 1)) {
        if (e.cancelable) e.preventDefault();
        start();
      }
    };
    const onTouchEnd = () => (touchY = null);
    const onKey = (e: KeyboardEvent) => {
      // target is window / document for events dispatched there (e.g. synthetic QA input): not an Element → no closest()
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.closest("dialog"))) return;
      const isSpace = e.key === " " && !e.shiftKey;
      if (isSpace && t && /^(BUTTON|A|SUMMARY)$/.test(t.tagName)) return;
      const downKey = e.key === "ArrowDown" || e.key === "PageDown" || isSpace;
      const upKey = e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || (e.key === " " && e.shiftKey);
      if (running) {
        if (upKey) cancel();
        else if (downKey) e.preventDefault();
        return;
      }
      if (guard) releaseGuard();
      if (e.defaultPrevented || e.repeat || earlierRunning()) return;
      if (downKey && inRange()) {
        e.preventDefault();
        start();
      }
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
      delete host.dataset.autoState;
    };
  }, [target, duration]);
}
