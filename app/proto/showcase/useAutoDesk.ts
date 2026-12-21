"use client";

import { useEffect } from "react";

/* ── Overview → Desk Research Auto Complete (confirmed 2026-12-12: /proto/showcase + Desk Research comparison page) ──
   Fourth step of the common rule (section-transition rule, 1200ms Sine). Same model as useAutoOverview, one step on:
   - Range: Overview complete (confirmed .sc .ov top at viewport top) → Desk Research top. One new, independent
     downward input inside that range is consumed and window scroll is driven to the Desk Research top.
   - Gestures that touched the Overview drive (or Formation / Cover) are tainted; their inertia is held at Overview
     complete for up to 4s, and after this drive the rest of the gesture is swallowed for up to 3s. One gesture never
     moves more than one section.
   - Inside Desk Research nothing here acts below its top (stages: useAutoStage; long-form variants: plain scroll).
   - Upward input, scrollbar drag or an open Viewer cancels. Off when duration is null (Reduced Motion, ≤900px).
   Listener order: the confirmed hooks live in ShowcaseClient (child effects) and register first, so inputs they
   consumed arrive here defaultPrevented. */
const GESTURE_GAP = 160;
const sine = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

/* would the browser scroll something other than the page for this wheel? (copy of ShowcaseClient's check) */
function innerScroll(t: EventTarget | null, dy: number) {
  for (let n = t instanceof Element ? t : null; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (!/(auto|scroll)/.test(cs.overflowY) || n.scrollHeight <= n.clientHeight + 1) continue;
    const room = dy > 0 ? n.scrollHeight - n.clientHeight - n.scrollTop > 1 : n.scrollTop > 1;
    if (room || cs.overscrollBehaviorY !== "auto") return true;
  }
  return false;
}

/** `target`: selector of the Desk Research section (drive target = its top); QA state (data-auto-*) is written on it. */
export function useAutoDesk(target: string, duration: number | null) {
  useEffect(() => {
    const hostEl = document.querySelector<HTMLElement>(target);
    const show = document.querySelector<HTMLElement>(".sc .sc-b");
    const ov = document.querySelector<HTMLElement>(".sc .ov"); // confirmed Overview: range start + previous drive
    const cover = document.querySelector<HTMLElement>(".sc .hy-cover");
    if (!hostEl || !show || !ov || duration == null) return;
    let raf = 0;
    let running = false;
    let guard = false;
    let guardStart = 0;
    let lastWheel = -Infinity;
    let tainted = false; // current wheel gesture touched an earlier drive (Cover / Formation / Overview) or this one
    let prevTaint = false; // …and that drive was an earlier one
    let prevTaintAt = 0;
    let touchY: number | null = null;
    let touchTainted = false;
    let driven = 0;
    const state = (v: "idle" | "running" | "guard") => (hostEl.dataset.autoState = v);
    const earlierRunning = () =>
      ov.dataset.autoState === "running" || show.dataset.autoState === "running" || cover?.dataset.autoState === "running";
    const earlierBusy = (fresh: boolean) => earlierRunning() || (!fresh && ov.dataset.autoState === "guard");
    const viewerOpen = () => !!document.querySelector(".sc-viewer[open]");
    const geo = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const from = Math.ceil(y + ov.getBoundingClientRect().top); // Overview complete (useAutoOverview's own target)
      const to = Math.min(max, Math.ceil(y + hostEl.getBoundingClientRect().top)); // Desk Research top
      return { from, to };
    };
    const pending = () => {
      const g = geo();
      const y = window.scrollY;
      return g.to > g.from && y >= g.from - 1 && y < g.to - 1 && !viewerOpen();
    };
    const cancel = () => {
      cancelAnimationFrame(raf);
      running = false;
      state("idle");
    };
    const start = () => {
      const g = geo();
      const from = window.scrollY;
      const dur = Math.max(240, duration * ((g.to - from) / (g.to - g.from)));
      const t0 = performance.now();
      running = true;
      tainted = true;
      driven = from;
      state("running");
      hostEl.dataset.autoRun = JSON.stringify({ from: Math.round(from), to: g.to, dur: Math.round(dur), t0: Math.round(t0) });
      const step = (now: number) => {
        if (viewerOpen() || Math.abs(window.scrollY - driven) > 2) return cancel(); // Viewer / scrollbar drag wins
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
          hostEl.dataset.autoDone = JSON.stringify({ y: window.scrollY, ms: Math.round(now - t0), at: Math.round(now) });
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
      if (fresh) tainted = prevTaint = false;
      lastWheel = now;
      if (viewerOpen()) {
        if (running) cancel();
        if (guard) releaseGuard();
        tainted = true;
        return;
      }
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
        // rest of the gesture that finished the drive (trackpad inertia): swallow so it can't run past the Desk Research top
        if (down && tainted && now - guardStart < 3000) {
          e.preventDefault();
          return;
        }
        releaseGuard();
      }
      if (e.defaultPrevented || earlierBusy(fresh)) {
        if (!prevTaint) prevTaintAt = now;
        tainted = prevTaint = true; // this gesture belongs to an earlier drive (Overview / Formation / Cover)
        return;
      }
      // Overview-drive inertia outlasting its own 3s guard: hold it at Overview complete instead of leaking into Desk Research
      if (prevTaint && down && now - prevTaintAt < 4000 && pending()) {
        e.preventDefault();
        return;
      }
      if (down && e.deltaY > 2 && !tainted && pending() && !innerScroll(e.target, e.deltaY)) {
        e.preventDefault();
        start();
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null;
      touchTainted = earlierRunning() || viewerOpen();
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
      if (touchY - y > 10 && pending() && !innerScroll(e.target, 1)) {
        if (e.cancelable) e.preventDefault();
        start();
      }
    };
    const onTouchEnd = () => (touchY = null);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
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
      if (downKey && pending()) {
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
      delete hostEl.dataset.autoState;
    };
  }, [target, duration]);
}
