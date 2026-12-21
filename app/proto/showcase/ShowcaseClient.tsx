"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { screens } from "../_app/data";
import { useMedia, useReducedMotion } from "../_app/hooks";
import { Cover } from "../hybrid/HybridClient";
import DeskResearchSection from "./DeskResearch";
import OverviewPendant from "./OverviewPendant";
import { useAutoOverview } from "./useAutoOverview";
import UserResearchSection from "../user-research/UserResearch";
import UserSurveySection from "../user-survey/UserSurvey";
import InsightSection from "../insight/Insight";

/* Section 02 · App UI Showcase (confirmed: Option B · Screen Formation + 04+ Soft Spotlight art direction).
   Screens: Figma section 17 (69:1897) flattened 390×768 screens (device frame included), Figma order.
   Row captions removed (04+); page titles (latest Figma, Design Refinement 19:666) remain in the Viewer and aria-labels. */
const SHOTS = [
  { ...screens[0], role: "Category Page" },
  { ...screens[1], role: "Sub Category Page" },
  { ...screens[2], role: "Category Page" },
  { ...screens[3], role: "Main home" },
  { ...screens[4], role: "Product Listing Page" },
  { ...screens[5], role: "Product Detail Page" },
  { ...screens[6], role: "Payment Page" },
];
type Shot = (typeof SHOTS)[number];
const HOME = 3;
const RATIO = 768 / 390; // Figma screen frame
const alt = (s: Shot, k: number) => `${s.role}${k === 0 || k === 2 ? ` ${k === 0 ? 1 : 2}` : ""} 화면`;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function Caption({ s }: { s: Shot }) {
  return (
    <figcaption className="sc-cap">
      <span>{s.role}</span>
    </figcaption>
  );
}

function Shot({ s, k, sizes, onOpen, priority = false }: { s: Shot; k: number; sizes: string; onOpen: (k: number) => void; priority?: boolean }) {
  return (
    <button type="button" className="sc-shot" onClick={() => onOpen(k)} aria-label={`${alt(s, k)} 크게 보기`}>
      <Image src={s.src} alt="" width={1419} height={2796} sizes={sizes} priority={priority} draggable={false} />
    </button>
  );
}

/* ── Option B · Screen Formation ─────────────────────────────────────────
   No pinning: while the section scrolls in over one viewport (its top: viewport bottom → viewport top),
   the Home screen glides from the Cover device's x/size to the centre and the six other screens fan out
   from behind it into the Figma row order. Formation completes exactly when the section reaches the top. */
const FACTOR = [0.52, 0.64, 0.78, 1, 0.78, 0.64, 0.52]; // size hierarchy by distance from Home
const GAP = 20; // Figma gap (pitch 410 − 390)

/* ── Showcase Auto Complete (second step after the Cover's useAutoAssemble) ──
   Same model as the Cover: the Formation stays scroll-linked (q formula untouched); one new downward input in the
   formation range [Cover sticky end → Showcase top at viewport top] is consumed and window scroll is driven to the
   point where q = 1, over `duration` ms. Never runs from the gesture that drove the Cover: wheel events are grouped
   into gestures (a new gesture starts after a 160ms pause, the Cover's own inertia threshold) and a gesture that
   touched the Cover drive/guard is "tainted" for its whole length, even after the Cover's 2s guard expires (its
   remaining downward inertia is held at Live for up to 4s instead of leaking into the formation).
   After completion the rest of the same gesture (trackpad inertia) is swallowed, so it cannot run on into the
   Overview; the next gesture scrolls normally. Upward input or a scrollbar drag cancels the drive.
   Off under Reduced Motion, ≤900px and while the Viewer is open (an open Viewer also stops a running drive, and a
   gesture that started inside the Viewer stays tainted after it closes; its leftover inertia is held for up to 3s so
   the page does not jump). No sticky, no scroll lock (the Viewer's own modal lock is CSS, showcase.css). */
export type DriveEase = "sine" | "linear";
const GESTURE_GAP = 160;
const EASE: Record<DriveEase, (t: number) => number> = {
  linear: (t) => t,
  // ease-in-out drive: the page itself translates by one viewport here (the Cover drive happens inside a sticky
  // stage), so a linear drive would stop the whole page at full speed
  sine: (t) => 0.5 - Math.cos(Math.PI * t) / 2,
};

/* would the browser scroll something other than the page for this wheel? (inner scroller, or contained chain) */
function innerScroll(t: EventTarget | null, dy: number) {
  for (let n = t instanceof Element ? t : null; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (!/(auto|scroll)/.test(cs.overflowY) || n.scrollHeight <= n.clientHeight + 1) continue;
    const room = dy > 0 ? n.scrollHeight - n.clientHeight - n.scrollTop > 1 : n.scrollTop > 1;
    if (room || cs.overscrollBehaviorY !== "auto") return true;
  }
  return false;
}

function useAutoFormation(ref: RefObject<HTMLElement | null>, duration: number | null, ease: DriveEase) {
  useEffect(() => {
    const el = ref.current;
    const cover = document.querySelector<HTMLElement>(".sc .hy-cover");
    if (!el || !cover || duration == null) return;
    let raf = 0;
    let running = false;
    let guard = false;
    let guardStart = 0;
    let lastWheel = -Infinity;
    let tainted = false; // current wheel gesture touched an auto drive (Cover or this one)
    let coverTaint = false; // …and that drive was the Cover's
    let coverTaintAt = 0;
    let viewerTaint = false; // …or began while the Viewer was open
    let viewerTaintAt = 0;
    let touchY: number | null = null;
    let touchTainted = false;
    let driven = 0; // last scrollTop we set (detects scrollbar/external scroll during the drive)
    const state = (v: "idle" | "running" | "guard") => (el.dataset.autoState = v);
    // listener order between the two hooks is not guaranteed, so a Cover guard counts only within its own gesture
    const coverRunning = () => cover.dataset.autoState === "running";
    const coverBusy = (fresh: boolean) => coverRunning() || (!fresh && cover.dataset.autoState === "guard");
    const viewerOpen = () => !!document.querySelector(".sc-viewer[open]");
    const geo = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const from = y + cover.getBoundingClientRect().top + cover.offsetHeight - vh; // Cover sticky end = Live, q 0
      const to = Math.ceil(y + el.getBoundingClientRect().top); // Showcase top at viewport top = q 1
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
      const fn = EASE[ease];
      running = true;
      tainted = true;
      driven = from;
      state("running");
      el.dataset.autoRun = JSON.stringify({ from: Math.round(from), to: g.to, dur: Math.round(dur) });
      const step = (now: number) => {
        if (viewerOpen() || Math.abs(window.scrollY - driven) > 2) return cancel(); // Viewer / scrollbar drag wins
        const t = Math.min(1, (now - t0) / dur);
        window.scrollTo({ top: from + (g.to - from) * fn(t), behavior: "instant" });
        driven = window.scrollY;
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          running = false;
          guard = true;
          guardStart = now;
          state("guard");
          el.dataset.autoDone = JSON.stringify({ y: window.scrollY, ms: Math.round(now - t0) });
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
      const fresh = now - lastWheel >= GESTURE_GAP; // a pause = new gesture
      if (fresh) tainted = coverTaint = viewerTaint = false;
      lastWheel = now;
      if (viewerOpen()) {
        // the root is locked by CSS while the Viewer is open; just make sure this gesture can't start a drive
        if (running) cancel();
        if (guard) releaseGuard();
        tainted = viewerTaint = true;
        viewerTaintAt = now;
        return;
      }
      // same gesture continuing right after the Viewer closed (root unlocked again): hold it instead of jumping
      if (viewerTaint && now - viewerTaintAt < 3000) {
        e.preventDefault();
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
        // rest of the gesture that finished the drive (trackpad inertia): swallow so it can't reach the Overview
        if (down && tainted && now - guardStart < 3000) {
          e.preventDefault();
          return;
        }
        releaseGuard();
      }
      if (e.defaultPrevented || coverBusy(fresh)) {
        if (!coverTaint) coverTaintAt = now;
        tainted = coverTaint = true; // this gesture belongs to the Cover drive
        return;
      }
      // Cover inertia outlasting the Cover's own 2s guard: hold it at Live instead of leaking into the formation
      if (coverTaint && down && now - coverTaintAt < 4000 && pending()) {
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
      touchTainted = coverRunning() || viewerOpen();
      if (guard) releaseGuard();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (running) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (e.defaultPrevented || coverRunning()) touchTainted = true;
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
      // the key that started the Cover drive is already consumed (defaultPrevented); held keys don't chain
      if (e.defaultPrevented || e.repeat || coverRunning()) return;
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
      delete el.dataset.autoState;
    };
  }, [ref, duration, ease]);
}

function Formation({ onOpen, auto = null, ease = "sine" }: { onOpen: (k: number) => void; auto?: number | null; ease?: DriveEase }) {
  const ref = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  useAutoFormation(ref, still ? null : auto, ease);

  useEffect(() => {
    const el = ref.current;
    const r = row.current;
    if (!el || !r) return;
    let raf = 0;
    const layout = () => {
      const items = [...r.querySelectorAll<HTMLElement>(".sc-f")];
      const dev = document.querySelector<HTMLElement>(".hy-cover__live .ika-device")?.getBoundingClientRect();
      const sum = FACTOR.reduce((a, b) => a + b, 0);
      const byW = (r.clientWidth - GAP * 6) / sum;
      const byVh = (window.innerHeight * 0.7) / RATIO;
      const byDev = dev ? dev.height / RATIO : byVh;
      const hw = Math.floor(Math.min(byW, byVh, byDev));
      el.style.setProperty("--hw", `${hw}px`);
      const home = items[HOME];
      // untransformed Home image centre (offsetParent = section) → spotlight anchor
      el.style.setProperty("--hcy", `${(home.offsetTop + (hw * RATIO) / 2).toFixed(1)}px`);
      if (still) return;
      const hc = home.offsetLeft + home.offsetWidth / 2;
      items.forEach((it) => it.style.setProperty("--ox", `${(hc - (it.offsetLeft + it.offsetWidth / 2)).toFixed(1)}px`));
      const base = el.getBoundingClientRect().left; // .sc-f offsetParent is the section
      el.style.setProperty("--dx", dev ? `${(dev.left + dev.width / 2 - (base + hc)).toFixed(1)}px` : "0px");
      el.style.setProperty("--hs0", dev ? (dev.height / (hw * RATIO)).toFixed(4) : "1");
    };
    const read = () => {
      raf = 0;
      const raw = clamp01((window.innerHeight - el.getBoundingClientRect().top) / window.innerHeight);
      el.style.setProperty("--q", (still ? 1 : raw).toFixed(4));
      // colour-only progress (also under Reduced Motion), on <main> so Cover and Showcase share one stage colour
      el.parentElement?.style.setProperty("--qc", raw.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    const onResize = () => {
      layout();
      onScroll();
    };
    layout();
    read();
    const late = window.setTimeout(onResize, 400); // Cover device scale settles after first paint
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [still]);

  // narrow: horizontal strip, start on Home
  useEffect(() => {
    const r = row.current;
    if (!narrow || !r) return;
    const home = r.querySelectorAll<HTMLElement>(".sc-f")[HOME];
    r.scrollLeft = home.offsetLeft + home.offsetWidth / 2 - r.clientWidth / 2;
  }, [narrow]);

  return (
    <section ref={ref} className="sc-b" aria-labelledby="sc-b-h" data-still={still || undefined}>
      <h2 id="sc-b-h" className="sc-h">
        탐색부터 구매까지.
      </h2>
      <div ref={row} className="sc-b__row">
        {SHOTS.map((s, k) => (
          <figure key={s.id} className="sc-f" data-home={k === HOME || undefined} style={{ "--f": FACTOR[k], "--ad": Math.abs(k - HOME) } as CSSProperties}>
            <Shot s={s} k={k} onOpen={onOpen} sizes={k === HOME ? "(max-width: 900px) 62vw, 360px" : "(max-width: 900px) 46vw, 280px"} priority={k === HOME} />
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ── Overview + Showcase→Overview Color Crossfade (adopted) ──
   Content: 08-A+ Photorealistic pendant (FINAL 2026-12-12, OverviewPendant.tsx). The original Figma section 02 (30:2624)
   content lives on as "Original" in /proto/overview/refinement. The section, its crossfade and Auto Complete are
   unchanged. Crossfade note:
   Showcase + Overview backgrounds go #F5F5F5 → #FFFFFF together while the Overview's top edge travels from the
   viewport bottom to 40% (0.6 viewport of scroll). --r is written on both sections and both evaluate the same CSS
   sRGB mix (showcase.css), so their pixels match. Scroll-linked, no sticky, no layout change; colour only, so it
   also runs under Reduced Motion. */
const SPAN = 0.6; // crossfade length in viewports of scroll

/* Showcase → Overview Auto Complete (1200ms Sine, confirmed 2026-12-11): third one-input step after Cover and Formation.
   The crossfade below stays scroll-linked; only the scroll itself is driven (useAutoOverview). */
function Overview({ auto = null }: { auto?: number | null }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  useAutoOverview(".sc .ov", reduced || narrow ? null : auto);
  useEffect(() => {
    const el = ref.current;
    const show = document.querySelector<HTMLElement>(".sc-b");
    if (!el || !show) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = clamp01((vh - el.getBoundingClientRect().top) / (vh * SPAN));
      el.style.setProperty("--r", r.toFixed(4));
      show.style.setProperty("--r", r.toFixed(4));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return (
    <section ref={ref} className="ov ov--pendant" aria-labelledby="ov-h">
      <OverviewPendant headingId="ov-h" />
    </section>
  );
}

/* ── Shared viewer: full-height single screen for reading the UI (both options) ── */
function Viewer({ open, onClose, onStep }: { open: number | null; onClose: () => void; onStep: (d: number) => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open != null && !d.open) d.showModal();
    if (open == null && d.open) d.close();
  }, [open]);
  // unmount / route change (cacheComponents keeps the page as a hidden Activity, DOM included): close the dialog so
  // the page-scroll lock in showcase.css (html:has(.sc-viewer[open])) can never outlive the Viewer
  useEffect(() => {
    const d = dlg.current;
    return () => {
      if (d?.open) d.close();
    };
  }, []);
  const s = open != null ? SHOTS[open] : null;
  return (
    <dialog
      ref={dlg}
      className="sc-viewer"
      aria-label={s && open != null ? alt(s, open) : "화면 보기"}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") onStep(1);
        if (e.key === "ArrowLeft") onStep(-1);
      }}
    >
      {s && (
        <div className="sc-viewer__body">
          <button type="button" className="sc-viewer__nav" onClick={() => onStep(-1)} aria-label="이전 화면">
            ‹
          </button>
          <figure className="sc-viewer__fig">
            <Image key={s.id} src={s.src} alt={alt(s, open!)} width={1419} height={2796} sizes="(max-height: 1100px) 46svh, 520px" />
            <Caption s={s} />
          </figure>
          <button type="button" className="sc-viewer__nav" onClick={() => onStep(1)} aria-label="다음 화면">
            ›
          </button>
          <button type="button" className="sc-viewer__close" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </div>
      )}
    </dialog>
  );
}

/* ── QA panel: development/QA only, rendered only with ?qa in the URL (never on the portfolio view) ── */
type M = { vw: number; vh: number; qc: string; q: string; r: string; bg: string; docH: number; y: number; st: string; run: string; done: string };
const DURS = [1000, 1200, 1400, 1600];

function QaPanel({ dur, setDur, ease, setEase }: { dur: number; setDur: (v: number) => void; ease: DriveEase; setEase: (v: DriveEase) => void }) {
  const [panel, setPanel] = useState(true);
  const [m, setM] = useState<M | null>(null);
  useEffect(() => {
    const read = () => {
      const show = document.querySelector<HTMLElement>(".sc-b");
      if (!show) return;
      setM({
        vw: window.innerWidth,
        vh: window.innerHeight,
        qc: show.parentElement?.style.getPropertyValue("--qc") || "—",
        q: show.style.getPropertyValue("--q") || "—",
        r: show.style.getPropertyValue("--r") || "—",
        bg: getComputedStyle(show).backgroundColor,
        docH: document.documentElement.scrollHeight,
        y: Math.round(window.scrollY),
        st: show.dataset.autoState ?? "off",
        run: show.dataset.autoRun ?? "—",
        done: show.dataset.autoDone ?? "—",
      });
    };
    read();
    const id = window.setInterval(read, 150);
    return () => window.clearInterval(id);
  }, []);
  if (!panel)
    return (
      <button type="button" className="sc-panel__show" onClick={() => setPanel(true)}>
        QA 패널 열기
      </button>
    );
  return (
    <aside className="sc-panel" aria-label="Showcase QA 패널">
      <div className="sc-panel__head">
        <p className="sc-panel__title">Cover → Showcase → Overview (QA)</p>
        <button type="button" className="sc-panel__btn" onClick={() => setPanel(false)}>
          숨기기
        </button>
      </div>
      <p className="sc-panel__desc">확정: Formation + 04+ Soft Spotlight · Stage #FFDB00→#F5F5F5 (qc 0.1→0.85) · Overview #F5F5F5→#FFF (0.6뷰포트).</p>
      <p className="sc-panel__desc">Showcase Auto Complete 시간 (Cover는 1200ms 고정)</p>
      <div className="sc-panel__seg sc-panel__seg--4">
        {DURS.map((d) => (
          <button key={d} type="button" aria-pressed={dur === d} onClick={() => setDur(d)}>
            {d}
          </button>
        ))}
      </div>
      <div className="sc-panel__seg">
        {(["sine", "linear"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={ease === v} onClick={() => setEase(v)}>
            {v === "sine" ? "ease-in-out" : "linear (Cover 동일)"}
          </button>
        ))}
      </div>
      {m && (
        <dl className="sc-panel__m">
          <dt>Viewport</dt>
          <dd>
            {m.vw} × {m.vh}
          </dd>
          <dt>scrollY</dt>
          <dd>{m.y}</dd>
          <dt>Formation q</dt>
          <dd>{m.q}</dd>
          <dt>Auto 상태</dt>
          <dd>{m.st}</dd>
          <dt>마지막 실행</dt>
          <dd>{m.run}</dd>
          <dt>완료</dt>
          <dd>{m.done}</dd>
          <dt>Stage 진행도 qc</dt>
          <dd>{m.qc}</dd>
          <dt>Crossfade r</dt>
          <dd>{m.r}</dd>
          <dt>Showcase 배경</dt>
          <dd>{m.bg}</dd>
          <dt>문서 높이</dt>
          <dd>{m.docH}px</dd>
        </dl>
      )}
    </aside>
  );
}

/** `overviewAuto`: Showcase → Overview Auto Complete (on by default; the Overview comparison page can turn it off).
 *  `desk`: append the confirmed Desk Research section (/proto/showcase only; comparison pages render their own).
 *  `ur`: append the confirmed User Research section after it (/proto/showcase only, user-approved 2026-12-14).
 *  `us`: append the FINAL User Survey section after it (A+R2 Content Peek, user-approved 2026-12-16; also used by the
 *  Insight comparison page).
 *  `ins`: append the FINAL Insight section after it (J Hybrid + Persona Message + Sequenced Scroll, user-approved
 *  2026-12-17; /proto/showcase only). */
export default function ShowcaseClient({ overviewAuto = true, desk = false, ur = false, us = false, ins = false }: { overviewAuto?: boolean; desk?: boolean; ur?: boolean; us?: boolean; ins?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const [qa, setQa] = useState(false);
  const [dur, setDur] = useState(1200); // Showcase Auto Complete (QA can compare 1000–1600)
  const [ease, setEase] = useState<DriveEase>("sine");
  const onOpen = useCallback((k: number) => setOpen(k), []);
  const onStep = useCallback((d: number) => setOpen((k) => (k == null ? k : (k + d + SHOTS.length) % SHOTS.length)), []);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    if (!u.has("qa")) return;
    const d = Number(u.get("dur"));
    const e = u.get("ease");
    const id = requestAnimationFrame(() => {
      // after hydration; fixed overlay, no layout impact. ?dur / ?ease are QA-only overrides
      setQa(true);
      if (DURS.includes(d)) setDur(d);
      if (e === "linear" || e === "sine") setEase(e);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <>
      <main className="hy sc">
        <Cover auto={1200} />
        <Formation onOpen={onOpen} auto={dur} ease={ease} />
        <Overview auto={overviewAuto ? 1200 : null} />
      </main>
      {desk && <DeskResearchSection />}
      {ur && <UserResearchSection />}
      {us && <UserSurveySection />}
      {ins && <InsightSection />}
      <Viewer open={open} onClose={() => setOpen(null)} onStep={onStep} />
      {qa && <QaPanel dur={dur} setDur={setDur} ease={ease} setEase={setEase} />}
    </>
  );
}
