"use client";

import { useEffect } from "react";

/* ── Showcase → Overview Auto Complete (confirmed 2026-12-11: 1200ms Sine) ──
   Used by the confirmed Overview (ShowcaseClient). The Overview comparison page (/proto/overview/refinement) reuses
   ShowcaseClient and switches this on/off through its `overviewAuto` prop, so exactly one instance drives this range.
   Third step after the Cover's useAutoAssemble and the Showcase's useAutoFormation (ShowcaseClient), same model:
   - Range: Showcase complete (Showcase top at viewport top, q = 1) → Overview top at viewport top. One new, independent
     downward input inside that range is consumed and window scroll is driven to the Overview top over `duration` ms
     (Sine ease-in-out, scaled by the remaining distance). Nothing else is time-based: the Showcase→Overview colour
     crossfade (--r, 60svh, sRGB) and the Spotlight fade keep reading the real scroll position every frame.
   - Gestures: wheel events are grouped into gestures (new gesture after a 160ms pause). A gesture that touched the
     Formation drive or its guard is "tainted" for its whole length and its leftover downward inertia is held at
     Showcase complete for up to 4s, so one gesture never chains Showcase → Overview.
   - After completion the rest of the same gesture is swallowed for up to 3s (no overshoot past the Overview top);
     the next gesture scrolls normally (Overview content, then whatever follows).
   - Upward input, a scrollbar drag (scroll position moved by someone else) or an opened Viewer cancels the drive.
   - Off when `duration` is null (Reduced Motion, ≤900px, QA "일반 스크롤"). No sticky, no scroll lock, no snap.
   Listener order: ShowcaseClient's hooks are child effects, so their listeners are registered (and run) first; an
   input they consumed arrives here already defaultPrevented. */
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

/** `target`: selector of the Overview section (drive target = its top); QA state (data-auto-*) is written on it.
 *  On the comparison page the confirmed .ov is a zero-height box at the variant's top, so the target is the same. */
export function useAutoOverview(target: string, duration: number | null) {
  useEffect(() => {
    const hostEl = document.querySelector<HTMLElement>(target);
    const show = document.querySelector<HTMLElement>(".sc .sc-b");
    const cover = document.querySelector<HTMLElement>(".sc .hy-cover");
    if (!hostEl || !show || duration == null) return;
    let raf = 0;
    let running = false;
    let guard = false;
    let guardStart = 0;
    let lastWheel = -Infinity;
    let tainted = false; // current wheel gesture touched an earlier drive (Cover / Formation) or this one
    let prevTaint = false; // …and that drive was an earlier one
    let prevTaintAt = 0;
    let touchY: number | null = null;
    let touchTainted = false;
    let driven = 0;
    const state = (v: "idle" | "running" | "guard") => (hostEl.dataset.autoState = v);
    const earlierRunning = () => show.dataset.autoState === "running" || cover?.dataset.autoState === "running";
    const earlierBusy = (fresh: boolean) => earlierRunning() || (!fresh && show.dataset.autoState === "guard");
    const viewerOpen = () => !!document.querySelector(".sc-viewer[open]");
    const geo = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const from = Math.ceil(y + show.getBoundingClientRect().top); // Showcase complete (Formation's own target)
      const to = Math.min(max, Math.ceil(y + hostEl.getBoundingClientRect().top)); // Overview top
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
        // rest of the gesture that finished the drive (trackpad inertia): swallow so it can't run past the Overview top
        if (down && tainted && now - guardStart < 3000) {
          e.preventDefault();
          return;
        }
        releaseGuard();
      }
      if (e.defaultPrevented || earlierBusy(fresh)) {
        if (!prevTaint) prevTaintAt = now;
        tainted = prevTaint = true; // this gesture belongs to the Cover / Formation drive
        return;
      }
      // Formation inertia outlasting its own 3s guard: hold it at Showcase complete instead of leaking into the Overview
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
