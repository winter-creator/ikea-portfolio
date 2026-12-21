"use client";

import { useEffect, type RefObject } from "react";

/* ── Insight Stage → Stage Auto Complete (comparison page /proto/insight/refinement only, 2026-12-16; NOT confirmed). Copy of the confirmed showcase/useAutoStage.ts; only the section lookup and the list of earlier drives differ ──
   Same model as useAutoOverview / useAutoDesk (common 1200ms Sine rule), applied between the stages ([data-stage])
   of ONE section. The stages stay one Desk Research section (no new index, no snap, no scroll lock).
   - Range i: from stage i's "fully seen" point (its bottom at the viewport bottom; = its top when it fits in one
     viewport) to stage i+1's top. A gesture that STARTS inside a range drives to stage i+1's top (Sine, distance-
     scaled, min 240ms). The last stage has no next stage (User Research not built): nothing happens there.
   - Tall stage (content > viewport): plain scroll inside. A gesture that started before the fully-seen point and
     reaches it is held there (preventDefault) instead of leaking into the next stage; only a NEW gesture drives on.
   - Gestures (160ms gap) that touched an earlier drive (this one, Overview → Desk, Overview, Formation, Cover) are
     tainted: their inertia is held at the complete point for up to 4s, and after a drive the rest of the gesture is
     swallowed for up to 3s. One gesture never moves more than one stage.
   - Upward input or a scrollbar / external scroll (|scrollY − driven| > 2) cancels. Off when duration is null
     (Reduced Motion, ≤900px, "일반 스크롤" flow).
   Listener order: this hook lives in DeskResearch (a child), so it registers BEFORE the parent's useAutoDesk. It
   therefore reads the other drives' data-auto-state instead of relying on defaultPrevented alone. */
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

/** `root`: element containing the [data-stage] boxes (QA state data-auto-* is written on it). */
export function useInsightStage(root: RefObject<HTMLElement | null>, duration: number | null) {
  useEffect(() => {
    const el = root.current;
    const desk = el?.closest<HTMLElement>("[data-insr]") ?? null; // Insight section (useAutoInsight writes its state here)
    if (!el || !desk || duration == null) return;
    const others = () => [desk, document.querySelector<HTMLElement>("[data-usr]"), document.querySelector<HTMLElement>(".usapr2"), document.querySelector<HTMLElement>("[data-urs] .ur--cp"), document.querySelector<HTMLElement>(".dsk__in"), document.querySelector<HTMLElement>(".dsk")];
    const stages = () => [...el.querySelectorAll<HTMLElement>("[data-stage]")];
    let raf = 0;
    let running = false;
    let guard = false;
    let guardStart = 0;
    let lastWheel = -Infinity;
    let tainted = false;
    let prevTaint = false;
    let prevTaintAt = 0;
    let startIdx = -1; // range index the current gesture started in (-1 = outside every range)
    let touchY: number | null = null;
    let touchTainted = false;
    let touchIdx = -1;
    let driven = 0;
    const state = (v: "idle" | "running" | "guard") => el.setAttribute("data-auto-state", v);
    const earlierRunning = () => others().some((n) => n?.dataset.autoState === "running");
    const earlierBusy = (fresh: boolean) => earlierRunning() || (!fresh && others().some((n) => n?.dataset.autoState === "guard"));
    const ranges = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const s = stages().map((n) => {
        const b = n.getBoundingClientRect();
        return { top: Math.ceil(y + b.top), bottom: Math.floor(y + b.bottom) };
      });
      return s.slice(0, -1).map((a, i) => ({ from: Math.max(a.top, a.bottom - vh), to: Math.min(max, s[i + 1].top), stage: i + 2 }));
    };
    const current = () => {
      const y = window.scrollY;
      return ranges().findIndex((r) => r.to > r.from - 1 && y >= r.from - 1 && y < r.to - 1);
    };
    const cancel = () => {
      cancelAnimationFrame(raf);
      running = false;
      state("idle");
    };
    const start = (i: number) => {
      const r = ranges()[i];
      if (!r) return;
      const from = window.scrollY;
      const full = Math.max(1, r.to - r.from);
      const dur = Math.max(240, duration * ((r.to - from) / full));
      const t0 = performance.now();
      running = true;
      tainted = true;
      driven = from;
      state("running");
      el.setAttribute("data-auto-run", JSON.stringify({ stage: r.stage, from: Math.round(from), to: r.to, dur: Math.round(dur), t0: Math.round(t0) }));
      const step = (now: number) => {
        if (Math.abs(window.scrollY - driven) > 2) return cancel(); // scrollbar drag / external scroll wins
        const t = Math.min(1, (now - t0) / dur);
        window.scrollTo({ top: from + (r.to - from) * sine(t), behavior: "instant" });
        driven = window.scrollY;
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          running = false;
          guard = true;
          guardStart = now;
          state("guard");
          el.setAttribute("data-auto-done", JSON.stringify({ stage: r.stage, y: window.scrollY, ms: Math.round(now - t0), at: Math.round(now) }));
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
        startIdx = current();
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
          e.preventDefault(); // rest of the gesture that finished the drive: no overshoot past the stage top
          return;
        }
        releaseGuard();
      }
      if (e.defaultPrevented || earlierBusy(fresh)) {
        if (!prevTaint) prevTaintAt = now;
        tainted = prevTaint = true; // belongs to an earlier drive (Overview → Desk, …)
        return;
      }
      const idx = current();
      if (!down || idx < 0 || innerScroll(e.target, e.deltaY)) return;
      // earlier drive's inertia outlasting its guard, or a reading gesture that reached a tall stage's end: hold here
      if ((prevTaint && now - prevTaintAt < 4000) || tainted || startIdx !== idx) {
        e.preventDefault();
        return;
      }
      if (e.deltaY > 2) {
        e.preventDefault();
        start(idx);
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null;
      touchTainted = earlierRunning();
      touchIdx = current();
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
      const idx = current();
      if (touchY - y > 10 && idx >= 0 && idx === touchIdx && !innerScroll(e.target, 1)) {
        if (e.cancelable) e.preventDefault();
        start(idx);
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
      const idx = current();
      if (downKey && idx >= 0) {
        e.preventDefault();
        start(idx);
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
      el.removeAttribute("data-auto-state");
    };
  }, [root, duration]);
}
