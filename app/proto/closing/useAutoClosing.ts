"use client";

import { useEffect, type RefObject } from "react";

/* ── Payment (annotation 24) → Closing Auto Complete (built 2026-12-22 on /proto/closing?flow=1; CONFIRMED 2026-12-23,
   used by the portfolio section ClosingSection.tsx and by the comparison page).
   Ninth step of the common section rule (1200ms Sine). Copy of preview/useAutoPreview.ts (FINAL, left untouched) with
   the range moved:
   - Range: Payment's last stage at rest (the last stop of its stage drive, rail top + (n − 1)·L + 2 — the same rule as
     VariantPAY's prevLast / usePreviewStage, which hands downward input there back to native scroll) → Closing top.
     Only a NEW downward input that starts inside the range drives (Sine, distance-scaled, min 240ms).
   - The Payment stage drive (.pvq, data-auto-state) is an earlier drive: a gesture it consumed or touched is tainted
     (inertia held ≤ 4s, swallowed ≤ 3s after this drive), so annotation 24 → Closing never chains with 23 → 24.
   - Upward input or a scrollbar / external scroll (|scrollY − driven| > 2) cancels. Reverse = native scroll (section
     rule); the Payment hook catches a native scroll back at annotation 24.
   - On landing (and on a cancel) the host gets a `cl:land` event: the receipt starts printing at arrival, not while
     the page is still moving (the Overview / Desk lesson: never finish before the reader is there).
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

export function useAutoClosing(hostRef: RefObject<HTMLElement | null>, duration: number | null) {
  useEffect(() => {
    const host = hostRef.current;
    const pay = document.querySelector<HTMLElement>(".pvq");
    const rail = pay?.querySelector<HTMLElement>(".pvp-railtrack");
    if (!host || !pay || !rail || duration == null) return;
    const others = () => [pay, document.querySelector<HTMLElement>("[data-pvh]")];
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
    const land = () => host.dispatchEvent(new CustomEvent("cl:land"));
    const earlierRunning = () => others().some((n) => n?.dataset.autoState === "running");
    const earlierBusy = (fresh: boolean) => earlierRunning() || (!fresh && others().some((n) => n?.dataset.autoState === "guard"));
    const geo = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const n = Number(getComputedStyle(rail).getPropertyValue("--n")) || 1;
      const top = Math.ceil(y + rail.getBoundingClientRect().top);
      const from = Math.ceil(top + (n - 1) * ((rail.offsetHeight - vh) / n)) + 2;
      const to = Math.min(max, Math.ceil(y + host.getBoundingClientRect().top));
      return { from, to };
    };
    const inRange = () => {
      const g = geo();
      const y = window.scrollY;
      return g.to > g.from - 1 && y >= g.from - 3 && y < g.to - 1;
    };
    const cancel = () => {
      cancelAnimationFrame(raf);
      running = false;
      state("idle");
      land();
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
          land();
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
        e.preventDefault(); // the Payment drive's inertia, or a gesture that did not start at annotation 24: hold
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
  }, [hostRef, duration]);
}
