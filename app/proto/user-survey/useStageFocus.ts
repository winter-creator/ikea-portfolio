"use client";

import { useLayoutEffect, type RefObject } from "react";

/* ── User Survey A+R · Two-stage Focus (comparison page only, 2026-12-14; NOT confirmed) ──
   User picked A+ Fixed Dashboard, inactive 30%, and asked that Stage 01 → Stage 02 move like the section transitions
   (independent gesture, 1200ms Sine) with the graphs placed between A+ and A++.

   Layout (always, except ≤ 900px where CSS stacks everything):
   - Left: 100svh sticky column, head centred (same Index line as User Research / A++). Its Index top = L.
   - Right: body + both groups. Its start (padding-top) = A+ start × (1 − mix) + L × mix, where A+ start is A+'s own
     rule (padding clamp(48px, 7.4svh, 80px), content centred in 100svh when it fits). mix = 0.5 by default.
   Stage track (not under Reduced Motion / ≤ 900px):
   - The right column is sticky (top = min(0, vh − its height)); the grid is max(its height, vh) + D tall (D = vh).
   - Stage 01 point "from" = grid top + overflow (right column bottom at the viewport bottom; = grid top when it fits).
     Stage 02 point "to" = from + D. Between them nothing moves on screen: only the group focus changes.
   - Overflow (low viewports): plain reading scroll from the grid top to "from". A gesture that started above "from"
     and reaches it is held there (preventDefault); only a NEW gesture moves on. Same rule upward at "to".
   - A NEW downward gesture that starts in [from, to) drives to "to"; a NEW upward one that starts in (from, to] drives
     to "from" (1200ms Sine, distance-scaled, min 240ms). Opposite input during a drive cancels it and drives back
     (direction change returns to the stage it left); scrollbar / external scroll (|scrollY − driven| > 2) only cancels.
     The rest of the gesture that finished a drive is swallowed ≤ 3s; gestures that touched an earlier drive
     (User Research → User Survey, …) are tainted and held ≤ 4s. One gesture = one stage. Below "to" / above "from":
     plain scroll (Stage 01 upward → User Research, the section rule is untouched).
   Focus: exactly one group active. During a drive it switches when the drive progress reaches ft (default 0.5 =
   600ms of 1200 for a full drive; 360ms opacity then ends at 960ms). Otherwise by position: the midpoint of the track
   with 24px hysteresis. Never a frame with no active group.
   Listener order: this hook (child) registers before useAutoSurvey (parent), so it reads the other drives'
   data-auto-state; it marks its own wheel / key events with preventDefault, which useAutoSurvey respects.

   ── A+R2 Content Peek (opts.peek set; root .usapr2; 2026-12-14, NOT confirmed) ──
   User: "Stage 01이 보이는 화면에서 다음 차례에 02가 있다는 것을 인지할 수 있을 정도로 Stage 02가 보여야".
   - The right column is NOT sticky: the groups really move up. Title alignment: the group label top of the stage being
     read sits on the left Heading top (H, viewport px; the left column is the 100svh centred sticky).
   - Right start (--usr-pt) puts group 01's label on H at the section top (= arrival).
   - Group 02 gap G = vh − peek − (group 01 bottom at arrival), never below the normal row gap (Gmin). Peek = distance
     from group 02's top (its border line) to the viewport bottom.
   - If G hits Gmin (low viewports), the missing peek becomes a plain reading scroll: Stage 01 point "from" = the scroll
     where group 02's top is at vh − peek (last reading position); arrival = section top. Otherwise from = arrival.
   - Stage 02 point "to" = the scroll where group 02's label is on H. Drive / hold / focus rules are the A+R ones.
   - Bottom space (--usr-pb) keeps the section ≥ to + vh so the left head stays stuck at Stage 02. */
const GESTURE_GAP = 160;
/* reload restore: the browser restores the scroll on the server layout (no stage track yet → clamped), so the stage the
   reader was on is saved on pagehide and re-applied once per page load (module level: survives a dev StrictMode
   effect re-run). Only on reload / back-forward, without ?at, same viewport, until the first input or 1s. */
let restoreRead = false;
let restoring: { key: string; stage: number; until: number } | null = null;
const HYST = 24;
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
function yTo(n: Element | null | undefined, anc: HTMLElement) {
  let y = 0;
  for (let c = n instanceof HTMLElement ? n : null; c && c !== anc; c = c.offsetParent as HTMLElement | null) y += c.offsetTop;
  return y;
}

/** anchor (User Survey FINAL, user-edited Figma 79:646, 2026-12-16): group label top = left Index top + [Stage 01, Stage 02]
 *  px (Figma 1920×1080: S01 label 413.7 / S04 label 396.5 vs Index 412.4 → [+1.3, −15.9]). Without it (comparison A+R2)
 *  both stages use the Heading top, as before. With it the bottom space is exact (section end = Stage 02 point). */
type Opts = { still: boolean; duration: number; mix: number; ft: number; peek?: number; anchor?: readonly [number, number] };
const label = (g: HTMLElement) => g.querySelector<HTMLElement>(".us-group") ?? g;
/* A+R2: page-independent distance (rect difference; sub-pixel, no offsetParent chain). a.bottom when edge = "bottom" */
const dy = (a: Element, b: Element, edge: "top" | "bottom" = "top") => a.getBoundingClientRect()[edge] - b.getBoundingClientRect().top;

export function useStageFocus(root: RefObject<HTMLElement | null>, { still, duration, mix, ft, peek, anchor }: Opts) {
  const pk = peek ?? -1; // < 0: A+R fixed dashboard
  const a1 = anchor?.[0] ?? NaN;
  const a2 = anchor?.[1] ?? NaN;
  const hasA = anchor != null;
  /* layout: right column start between A+ and A++ (also under Reduced Motion) */
  useLayoutEffect(() => {
    const el = root.current;
    const left = el?.querySelector<HTMLElement>(".usapr-l");
    const idx = left?.querySelector<HTMLElement>(".us-index");
    const right = el?.querySelector<HTMLElement>(".usapr-r");
    const foot = el?.parentElement?.querySelector<HTMLElement>(".usapr-foot .us-foot");
    if (!el || !left || !idx || !right) return;
    if (pk >= 0) {
      const head = left.querySelector<HTMLElement>(".us-heading");
      const gs = [...right.querySelectorAll<HTMLElement>("[data-group]")];
      if (!head || gs.length < 2) return;
      const fitPeek = () => {
        const vh = window.innerHeight;
        const I = dy(idx, left);
        const H = hasA ? I + a1 : dy(head, left); // Stage 01 label line (left top = section top = viewport top while stuck)
        const H2 = hasA ? I + a2 : H; // Stage 02 label line
        const rs = getComputedStyle(right);
        const pt = parseFloat(rs.paddingTop) || 0;
        const gmin = parseFloat(rs.rowGap) || 0;
        const pre = dy(label(gs[0]), right) - pt; // body + group 01 border / padding above its label
        const g1Bottom = H + dy(gs[0], label(gs[0]), "bottom"); // group 01 bottom at arrival
        const want = vh - pk - g1Bottom;
        const G = Math.max(gmin, want);
        const foot = right.querySelector<HTMLElement>(".us-foot");
        const tail = dy(gs[1], label(gs[1]), "bottom") + (foot ? gmin + foot.offsetHeight : 0);
        const pad = Math.min(80, Math.max(48, 0.074 * vh));
        el.style.setProperty("--usr-pt", `${H - pre}px`);
        el.style.setProperty("--usr-gx", `${G - gmin}px`);
        el.style.setProperty("--usr-pb", `${hasA ? Math.max(0, Math.ceil(vh - H2 - tail)) : Math.max(pad, Math.ceil(vh - H - tail))}px`);
        el.setAttribute("data-qa-peek", JSON.stringify({ peek: pk, H: Math.round(H), g1Bottom: Math.round(g1Bottom), want: Math.round(want), G: Math.round(G), gmin, read: Math.round(G - want) }));
      };
      fitPeek();
      const ro = new ResizeObserver(fitPeek);
      ro.observe(left);
      window.addEventListener("resize", fitPeek);
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", fitPeek);
        ["--usr-pt", "--usr-gx", "--usr-pb"].forEach((v) => el.style.removeProperty(v));
        el.removeAttribute("data-qa-peek");
      };
    }
    const fit = () => {
      const vh = window.innerHeight;
      const L = yTo(idx, left);
      const pad = Math.min(80, Math.max(48, 0.074 * vh)); // A+ .usa padding-block
      const gap = parseFloat(getComputedStyle(right).rowGap) || 0;
      const pt = parseFloat(getComputedStyle(right).paddingTop) || 0;
      const content = right.offsetHeight - pt + gap + (foot?.offsetHeight ?? 0); // A+ right column: body → footnote
      const aStart = Math.max(pad, (vh - content) / 2); // A+: centred in 100svh when it fits, else top padding
      el.style.setProperty("--usr-pt", `${Math.round(aStart * (1 - mix) + L * mix)}px`);
      el.setAttribute("data-qa-mix", JSON.stringify({ mix, aStart: Math.round(aStart), L: Math.round(L) }));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(left);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
      el.style.removeProperty("--usr-pt");
      el.removeAttribute("data-qa-mix");
    };
  }, [root, mix, pk, hasA, a1, a2]);

  /* stage track + focus + gesture drives */
  useLayoutEffect(() => {
    const el = root.current;
    const right = el?.querySelector<HTMLElement>(".usapr-r");
    const groups = el ? [...el.querySelectorAll<HTMLElement>("[data-group]")] : [];
    if (!el || !right || still || groups.length < 2) return;
    const host = el.closest<HTMLElement>(".us");
    const others = () => [
      host, // useAutoSurvey (User Research → User Survey)
      document.querySelector<HTMLElement>("[data-urs] .ur--cp"),
      document.querySelector<HTMLElement>(".dsk__in"),
      document.querySelector<HTMLElement>(".dsk"),
      document.querySelector<HTMLElement>(".sc .ov"),
      document.querySelector<HTMLElement>(".sc .sc-b"),
      document.querySelector<HTMLElement>(".sc .hy-cover"),
    ];
    let active = -1;
    let raf = 0;
    let fraf = 0;
    let running = false;
    let dir = 0; // direction of the running drive / of the guarded one
    let origin = 0; // stage the running drive left
    let prog = 0;
    let t0 = 0;
    let guard = false;
    let guardStart = 0;
    let lastWheel = -Infinity;
    let tainted = false;
    let prevTaint = false;
    let prevTaintAt = 0;
    let startDown = false;
    let startUp = false;
    let touchY: number | null = null;
    let touchTainted = false;
    let touchDown = false;
    let touchUp = false;
    let driven = 0;
    const state = (v: "idle" | "running" | "guard") => el.setAttribute("data-auto-state", v);
    const earlierRunning = () => others().some((n) => n?.dataset.autoState === "running");
    const earlierBusy = (fresh: boolean) => earlierRunning() || (!fresh && others().some((n) => n?.dataset.autoState === "guard"));

    const measure = () => {
      if (pk >= 0) return; // A+R2: the right column scrolls with the page
      const vh = window.innerHeight;
      const ch = right.offsetHeight;
      el.style.setProperty("--ch", `${ch}px`);
      el.style.setProperty("--d", `${vh}px`);
      el.style.setProperty("--rt", `${Math.min(0, vh - ch)}px`);
    };
    const left = el.querySelector<HTMLElement>(".usapr-l");
    const head = left?.querySelector<HTMLElement>(".us-heading");
    const geo = () => {
      const vh = window.innerHeight;
      const top = Math.round(el.getBoundingClientRect().top + window.scrollY);
      if (pk >= 0 && left && head) {
        const idx = left.querySelector<HTMLElement>(".us-index");
        const I = idx ? dy(idx, left) : 0;
        const H = hasA && idx ? I + a1 : dy(head, left);
        const H2 = hasA && idx ? I + a2 : H;
        const max = document.documentElement.scrollHeight - vh;
        const arrive = dy(label(groups[0]), document.documentElement) - H; // page px (html rect top = −scrollY)
        const from = Math.round(Math.max(arrive, dy(groups[1], document.documentElement) - (vh - pk))); // last Stage 01 reading position
        const to = Math.round(Math.min(max, dy(label(groups[1]), document.documentElement) - H2));
        return { from: Math.min(from, to), to };
      }
      const from = top + Math.max(0, right.offsetHeight - vh);
      const to = Math.min(document.documentElement.scrollHeight - vh, from + vh);
      return { from, to };
    };
    const canDown = (y: number, g = geo()) => g.to > g.from && y >= g.from - 1 && y < g.to - 1;
    const canUp = (y: number, g = geo()) => g.to > g.from && y > g.from + 1 && y <= g.to + 1;

    const set = (i: number) => {
      if (i === active) return;
      groups[active]?.removeAttribute("data-active");
      active = i;
      groups[i].setAttribute("data-active", "");
      el.setAttribute("data-qa-switch", JSON.stringify({ active: i, ms: running ? Math.round(performance.now() - t0) : null, prog: running ? +prog.toFixed(3) : null }));
    };
    const focus = () => {
      fraf = 0;
      if (running) {
        set(prog >= ft ? (origin === 0 ? 1 : 0) : origin);
      } else {
        const g = geo();
        const mid = g.from + (g.to - g.from) / 2;
        const y = window.scrollY;
        let i = y >= mid ? 1 : 0;
        if (active === 1 && i === 0 && y > mid - HYST) i = 1;
        if (active === 0 && i === 1 && y < mid + HYST && y < g.to - 1) i = 0;
        set(i);
      }
      const g = geo();
      el.setAttribute("data-stage-y", JSON.stringify(g));
    };
    const onScroll = () => {
      if (!running && !fraf) fraf = requestAnimationFrame(focus);
    };

    const cancel = () => {
      cancelAnimationFrame(raf);
      running = false;
      state("idle");
      focus();
    };
    const start = (d: number) => {
      const g = geo();
      const from = window.scrollY;
      const target = d > 0 ? g.to : g.from;
      const dur = Math.max(240, duration * (Math.abs(target - from) / Math.max(1, g.to - g.from)));
      dir = d;
      origin = d > 0 ? 0 : 1;
      prog = 0;
      t0 = performance.now();
      running = true;
      tainted = true;
      driven = from;
      state("running");
      el.setAttribute("data-auto-run", JSON.stringify({ dir: d, from: Math.round(from), to: target, dur: Math.round(dur), t0: Math.round(t0) }));
      const step = (now: number) => {
        if (Math.abs(window.scrollY - driven) > 2) return cancel(); // scrollbar drag / external scroll wins
        const t = Math.min(1, (now - t0) / dur);
        window.scrollTo({ top: from + (target - from) * sine(t), behavior: "instant" });
        driven = window.scrollY;
        // progress of the whole stage move (a reverse / partial drive covers only part of it)
        const span = Math.max(1, g.to - g.from);
        prog = d > 0 ? (window.scrollY - g.from) / span : (g.to - window.scrollY) / span;
        focus();
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          running = false;
          guard = true;
          guardStart = now;
          state("guard");
          el.setAttribute("data-auto-done", JSON.stringify({ dir: d, y: window.scrollY, ms: Math.round(now - t0), at: Math.round(now) }));
          focus();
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
      const y = window.scrollY;
      if (fresh) {
        tainted = prevTaint = false;
        startDown = canDown(y);
        startUp = canUp(y);
      }
      lastWheel = now;
      const vert = Math.abs(e.deltaY) >= Math.abs(e.deltaX);
      const d = !vert || e.deltaY === 0 ? 0 : e.deltaY > 0 ? 1 : -1;
      if (running) {
        if (d === -dir) {
          // direction change: cancel and return to the stage this drive left
          cancelAnimationFrame(raf);
          running = false;
          e.preventDefault();
          tainted = true;
          start(d);
        } else {
          e.preventDefault();
          tainted = true;
        }
        return;
      }
      if (guard) {
        if (d === dir && tainted && now - guardStart < 3000) {
          e.preventDefault(); // rest of the gesture that finished the drive: no chaining
          return;
        }
        releaseGuard();
      }
      if (e.defaultPrevented || earlierBusy(fresh)) {
        if (!prevTaint) prevTaintAt = now;
        tainted = prevTaint = true;
        return;
      }
      if (d === 0 || innerScroll(e.target, e.deltaY)) return;
      const g = geo();
      const ok = d > 0 ? canDown(y, g) : canUp(y, g);
      if (!ok) {
        // a reading gesture whose next step would cross a stage point (down onto Stage 01 / up onto Stage 02) stops
        // exactly on it instead of overshooting into the track by one wheel step
        const cross = g.to > g.from && (d > 0 ? y < g.from - 1 && y + e.deltaY >= g.from : y > g.to + 1 && y + e.deltaY <= g.to);
        if (cross) {
          e.preventDefault();
          window.scrollTo({ top: d > 0 ? g.from : g.to, behavior: "instant" });
        }
        return;
      }
      // earlier drive's inertia, or a reading gesture that reached a stage point: hold
      if ((prevTaint && now - prevTaintAt < 4000) || tainted || !(d > 0 ? startDown : startUp)) {
        e.preventDefault();
        return;
      }
      if (Math.abs(e.deltaY) > 2) {
        e.preventDefault();
        start(d);
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null;
      touchTainted = earlierRunning();
      touchDown = canDown(window.scrollY);
      touchUp = canUp(window.scrollY);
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
      const d = touchY - y > 10 ? 1 : y - touchY > 10 ? -1 : 0;
      if ((d > 0 && touchDown && canDown(window.scrollY)) || (d < 0 && touchUp && canUp(window.scrollY))) {
        if (e.cancelable) e.preventDefault();
        touchTainted = true;
        start(d);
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
      const upKey = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      if (running) {
        if (e.key === "Home" || e.key === "End") return cancel();
        const d = downKey ? 1 : upKey ? -1 : 0;
        if (d === -dir) {
          cancelAnimationFrame(raf);
          running = false;
          e.preventDefault();
          start(d);
        } else if (d) e.preventDefault();
        return;
      }
      if (guard) releaseGuard();
      if (e.defaultPrevented || e.repeat || earlierRunning()) return;
      const y = window.scrollY;
      if ((downKey && canDown(y)) || (upKey && canUp(y))) {
        e.preventDefault();
        start(downKey ? 1 : -1);
      }
    };

    measure();
    set(0); // first entry: Stage 01 (상품 탐색) active without any input
    el.setAttribute("data-focus", "");
    state("idle");
    focus();
    const key = `us-stage:${location.pathname}${location.search}`;
    if (!restoreRead) {
      restoreRead = true;
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const raw = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      const rec = raw ? (JSON.parse(raw) as { stage: number; w: number; h: number }) : null;
      if (rec && (nav?.type === "reload" || nav?.type === "back_forward") && !new URLSearchParams(location.search).has("at") && rec.w === window.innerWidth && rec.h === window.innerHeight)
        restoring = { key, stage: rec.stage, until: performance.now() + 1000 };
    }
    const stopRestore = () => (restoring = null);
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    inputs.forEach((t) => window.addEventListener(t, stopRestore, { capture: true, passive: true }));
    const restore = requestAnimationFrame(() => {
      const r = restoring;
      if (!r || r.key !== key || performance.now() > r.until) return;
      const g = geo();
      window.scrollTo({ top: r.stage ? g.to : g.from, behavior: "instant" });
      el.setAttribute("data-qa-restore", String(r.stage + 1));
      focus();
    });
    // save the stage only while the reader is on the stage track (Stage 01 point … Stage 02 point)
    const onHide = () => {
      const key = `us-stage:${location.pathname}${location.search}`; // the URL may have changed (panel replaceState)
      const g = geo();
      const y = window.scrollY;
      if (y >= g.from - 1 && y <= g.to + 1) sessionStorage.setItem(key, JSON.stringify({ stage: y >= (g.from + g.to) / 2 ? 1 : 0, w: window.innerWidth, h: window.innerHeight }));
      else sessionStorage.removeItem(key);
    };
    window.addEventListener("pagehide", onHide);
    const ro = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    ro.observe(right);
    const onResize = () => {
      measure();
      onScroll();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(fraf);
      cancelAnimationFrame(restore);
      window.removeEventListener("pagehide", onHide);
      inputs.forEach((t) => window.removeEventListener(t, stopRestore, { capture: true }));
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      groups.forEach((g) => g.removeAttribute("data-active"));
      ["data-focus", "data-auto-state", "data-auto-run", "data-auto-done", "data-qa-switch", "data-stage-y"].forEach((a) => el.removeAttribute(a));
      ["--ch", "--d", "--rt"].forEach((p) => el.style.removeProperty(p));
    };
  }, [root, still, duration, ft, pk, hasA, a1, a2]);
}
