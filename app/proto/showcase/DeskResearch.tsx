"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { useMedia, useReducedMotion } from "../_app/hooks";
import { BODY_SENTENCES, COMPARE, CROSS, HEADING, INDEX, TITLE_FIXED, app, type AppKey, type Seg } from "./desk-data";
import { useAutoDesk } from "./useAutoDesk";
import { useAutoStage } from "./useAutoStage";
import "./desk-research.css";

/* ── Section 04 · Desk Research — CONFIRMED 2026-12-12 (C++ Two-stage, "c3" on the comparison page) ──
   One implementation shared by /proto/showcase and the comparison page (`?opt=c3`), like OverviewPendant.
   Structure (finding → comparison), one section, no extra index:
   - Stage 01 · finding: index + heading (axis − 56, right-aligned) | sentence 1 + 100-cell unit chart (42 filled,
     5 + 5 columns) + 42.0% (count-up 0.0 → 42.0% from the same n as the cells; confirmed page passes `count`, component default static) + legend 「1칸 = 1%」 (axis + 28).
   - Stage 02 · comparison: title, sentence 2, IKEA | label spine | 오늘의집 (A Refined Spine: 160px, #f3f3f3,
     radius 0, white 1px row rules inside, side hairlines, header outside the spine), 4 original emphases in yellow.
   - The cross-use matrix stage was removed by the user (data stays in desk-data.ts, comparison variants keep it).
   Every stage is ≥ 100svh with its content centred; taller content grows the stage (never clipped, plain scroll).
   Motion (Data Narrative, Transition-linked by default):
   - unit fill linked to the Overview → Desk approach: section progress p = (vh − top) / vh, cells 0 → 42 between
     p 0.30 and 0.92 (opacity per cell = clamp(0, n − i, 1)); complete (42) on arrival. No timer.
   - Stage 02 title + header: once the title's top passes 85% of the viewport (480ms). Rows: after the stage's focus
     (stage top ≤ 30% vh, "arrival": ≤ 2%) or a 450ms rest, each row once its own top passes 85% (420ms, 70ms
     between rows exposed together); a row's two sides + label are one element (always together); highlight
     320ms after its row. Only what is below that line at mount is armed: direct access / reload never hides.
     Nothing is hidden again (reverse scroll keeps everything).
   - Stage → Stage: useAutoStage (1200ms Sine, one gesture = one stage). Reduced Motion / ≤ 900px: everything final,
     no Auto Complete. */
export type Tm = "transition" | "arrival";
const FILL_START = 0.3;
const FILL_END = 0.92;
const EXPOSE = 0.85;
const ROW_GAP = 70;
/** comparison page only (unapproved, 2026-12-12): timed unit fill. Start once 50% of the chart is in the viewport,
 *  then 0 → 42 cells over `fillMs` with Sine in-out (no scroll link, so it continues after the Stage 01 arrival). */
export const CHART_MS = [800, 1100, 1400] as const;
export type ChartMs = (typeof CHART_MS)[number];
const CHART_START = 0.5;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function Logo({ k, size, name }: { k: AppKey; size: number; name?: boolean }) {
  const a = app(k);
  return (
    <span className="dsk-logo" style={{ "--ls": `${size}px` } as CSSProperties}>
      <Image className="dsk-logo__img" src={a.logo} alt={name ? "" : a.name} width={a.w} height={a.h} />
      {name && <span className="dsk-logo__name">{a.name}</span>}
    </span>
  );
}
function Segs({ s }: { s: Seg[] }) {
  return (
    <>
      {s.map(([t, strong], i) =>
        strong ? (
          <strong key={i} className="dsk-strong">
            {t}
          </strong>
        ) : (
          <span key={i}>{t}</span>
        ),
      )}
    </>
  );
}
/** 100 cells, the first 42 fillable (42.0% = 42 cells, one cell = 1%) */
function Units({ fill }: { fill: RefObject<HTMLDivElement | null> }) {
  const n = Math.round(CROSS["ikea>ohou"].v);
  return (
    <div className="dsk-units" ref={fill} role="img" aria-label={`100칸 중 ${n}칸: ${CROSS["ikea>ohou"].text}`}>
      {Array.from({ length: 100 }, (_, i) => (
        <span key={i} className={i < n ? "is-on" : undefined} style={{ "--i": i } as CSSProperties} />
      ))}
    </div>
  );
}

/** Timed unit fill (comparison only). States: wait → play → done; done is kept for the life of the component (returning
 *  to a seen chart never replays; "Overview부터 다시 보기" remounts it). Guards:
 *  - the chart appears whole in one step (direct access / panel jump / restored reload) → 42 at once, no playback;
 *  - it leaves through the top while playing (e.g. on to Stage 02) → 42 at once (off-screen, never left unfinished);
 *  - it leaves through the bottom while playing (back up to Overview) → back to 0 and waits again (one rAF loop only). */
function timedFill(u: HTMLElement, ms: number, set: (n: number) => void) {
  let state: "wait" | "play" | "done" = "wait";
  let t0 = 0;
  let loop = 0;
  let raf = 0;
  let prev = 0;
  const finish = () => {
    state = "done";
    cancelAnimationFrame(loop);
    set(42);
  };
  const tick = (now: number) => {
    const x = clamp01((now - t0) / ms);
    set(42 * (0.5 - Math.cos(Math.PI * x) / 2));
    if (x >= 1) state = "done";
    else loop = requestAnimationFrame(tick);
  };
  const check = () => {
    raf = 0;
    if (state === "done") return;
    const r = u.getBoundingClientRect();
    const vis = clamp01((window.innerHeight - r.top) / r.height);
    const gone = r.bottom <= 0;
    if (state === "play") {
      if (gone) finish();
      else if (vis <= 0) {
        state = "wait";
        cancelAnimationFrame(loop);
        set(0);
      }
    } else if (gone || (vis >= 1 && prev <= 0)) finish();
    else if (vis >= CHART_START) {
      state = "play";
      t0 = performance.now();
      loop = requestAnimationFrame(tick);
    }
    prev = vis;
  };
  const on = () => {
    if (!raf) raf = requestAnimationFrame(check);
  };
  set(0);
  check();
  window.addEventListener("scroll", on, { passive: true });
  window.addEventListener("resize", on);
  return () => {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(loop);
    window.removeEventListener("scroll", on);
    window.removeEventListener("resize", on);
  };
}

/** `fix`: typo-fix preview (comparison page only; unapproved). `still`: force the final state (QA). `className`: extra
 *  class for the comparison page's Overview → Desk hook target. */
export function DeskResearch({ fix = false, tm = "transition", still: force = false, className, fillMs, count = false }: { fix?: boolean; tm?: Tm; still?: boolean; className?: string; fillMs?: ChartMs; count?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const units = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || force;
  useAutoStage(root, !reduced && !narrow ? 1200 : null);

  // Stage 01: unit fill linked to the Overview → Desk approach
  useEffect(() => {
    const u = units.current;
    const sec = root.current?.closest<HTMLElement>("[data-drr]");
    if (!u || !sec) return;
    // count-up (comparison only): the number is written in the same call as the cells, from the same n (no own timer)
    const c = count ? num.current : null;
    const set = (n: number) => {
      u.style.setProperty("--n", n.toFixed(2));
      if (c) c.textContent = `${n.toFixed(1)}%`;
    };
    if (still) {
      set(42);
      return;
    }
    if (fillMs) return timedFill(u, fillMs, set);
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const k = clamp01((clamp01((vh - sec.getBoundingClientRect().top) / vh) - FILL_START) / (FILL_END - FILL_START));
      set(42 * k);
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
  }, [still, fillMs, count]);

  // Stage 02: exposure + focus (scroll position; the 450ms rest check is the only timer)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const s2 = el.querySelector<HTMLElement>(".dsk__s2")!;
    const head = s2.querySelector<HTMLElement>(".dsk-group")!;
    const rows = [...s2.querySelectorAll<HTMLElement>(".dsk-vs__row")];
    const all = [s2, ...rows];
    const mark = (n: HTMLElement, k: "in" | "focus") => {
      if (n.dataset[k]) return;
      n.dataset[k] = String(Math.round(performance.now()));
    };
    if (still) {
      all.forEach((n) => (n.dataset.in = n.dataset.focus = "0"));
      return;
    }
    const vh0 = window.innerHeight;
    if (head.getBoundingClientRect().top > vh0 * EXPOSE) s2.dataset.armed = "1";
    else s2.dataset.in = s2.dataset.focus = "0";
    rows.forEach((r) => {
      if (r.getBoundingClientRect().top > vh0 * EXPOSE) r.dataset.armed = "1";
      else r.dataset.in = "0";
    });
    const focusAt = tm === "arrival" ? 0.02 : 0.3;
    let raf = 0;
    let rest = 0;
    const check = (resting: boolean) => {
      raf = 0;
      const vh = window.innerHeight;
      const line = vh * EXPOSE;
      const driving = el.dataset.autoState === "running" || el.closest<HTMLElement>("[data-drr]")?.dataset.autoState === "running";
      if (head.getBoundingClientRect().top < line) mark(s2, "in");
      if (s2.dataset.in && (s2.getBoundingClientRect().top <= vh * focusAt || (resting && !driving))) mark(s2, "focus");
      if (s2.dataset.focus) {
        let batch = 0;
        for (const r of rows) {
          if (r.dataset.in || r.getBoundingClientRect().top >= line) continue;
          r.style.setProperty("--d", `${batch++ * ROW_GAP}ms`);
          mark(r, "in");
        }
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(() => check(false));
      window.clearTimeout(rest);
      rest = window.setTimeout(() => check(true), 450);
    };
    check(false);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(rest);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      all.forEach((n) => {
        delete n.dataset.armed;
        delete n.dataset.in;
        delete n.dataset.focus;
      });
    };
  }, [still, tm]);

  const [a, b] = HEADING.split("42%는");
  return (
    <section className={className ? `dsk ${className}` : "dsk"} aria-labelledby="dsk-h" data-drr>
      <div className="dsk__in" ref={root} data-still={still || undefined}>
        <div className="dsk__s1" data-stage="1">
          <header className="dsk__head">
            <h2 className="dsk-index" id="dsk-h">
              <span>{INDEX.number}</span>
              <span className="dsk-index__t">{fix ? TITLE_FIXED : INDEX.title}</span>
            </h2>
            <h3 className="dsk-heading">
              {a}
              <span className="dsk-nw">42%는</span>
              {b}
            </h3>
          </header>
          <div className="dsk__lead">
            <p className="dsk-body">{BODY_SENTENCES[0]}</p>
            <figure className="dsk-hero">
              <Units fill={units} />
              <figcaption>
                <span className="dsk-pair">
                  <Logo k="ikea" size={28} name />
                  <span aria-hidden="true">→</span>
                  <Logo k="ohou" size={28} name />
                </span>
                {count ? (
                  /* count-up: a hidden "42.0%" sizes the box (final size/position unchanged, no shift while the digits
                     grow); the live value is right-aligned in it and hidden from screen readers, which get 42.0% once */
                  <span className="dsk-num" data-count>
                    <span className="dsk-num__fit" aria-hidden="true">
                      {CROSS["ikea>ohou"].text}
                    </span>
                    <span className="dsk-num__live" aria-hidden="true" ref={num}>
                      {CROSS["ikea>ohou"].text}
                    </span>
                    <span className="dsk-sr">{CROSS["ikea>ohou"].text}</span>
                  </span>
                ) : (
                  <span className="dsk-num">{CROSS["ikea>ohou"].text}</span>
                )}
              </figcaption>
              <p className="dsk-note dsk-hero__key" aria-hidden="true">
                <span className="dsk-key" /> 1칸 = 1%
              </p>
            </figure>
          </div>
        </div>
        <div className="dsk__s2" data-stage="2">
          <p className="dsk-group">IKEA · 오늘의집은 무엇이 다를까요?</p>
          <p className="dsk-body dsk__lead2">{BODY_SENTENCES[1]}</p>
          <div className="dsk-vs">
            <div className="dsk-vs__head">
              <Logo k="ikea" size={52} name />
              <span />
              <Logo k="ohou" size={52} name />
            </div>
            {COMPARE.map((r) => (
              <div key={r.label} className="dsk-vs__row">
                <p className="dsk-vs__l">
                  <span>
                    <Segs s={r.ikea} />
                  </span>
                </p>
                <p className="dsk-vs__label">{r.label}</p>
                <p className="dsk-vs__r">
                  <span>
                    <Segs s={r.ohou} />
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* FINAL interaction, user-selected 2026-12-12 (comparison URL ?opt=c3&chart=800&tm=arrival&count=animated): unit fill timed 800ms
   (Sine in-out, starts at 50% chart exposure) + 0.0 → 42.0% count-up from the same n, Stage 02 Arrival-focused. Passed explicitly here, so the component
   defaults (scroll-linked fill, transition-linked) keep the comparison variants unchanged. */
const FINAL = { fillMs: 800, tm: "arrival", count: true } as const satisfies { fillMs: ChartMs; tm: Tm; count: boolean };

/* /proto/showcase: the confirmed section + Overview → Desk Auto Complete (same hook and settings as the comparison
   page) + direct access ?at=overview | s1 | s2 (after the Cover / Formation layout settles, like the comparison page). */
export default function DeskResearchSection() {
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  useAutoDesk(".dsk", reduced || narrow ? null : 1200);
  useEffect(() => {
    const at = new URLSearchParams(window.location.search).get("at");
    const sel = at === "overview" ? ".sc .ov" : at === "s1" || at === "s2" ? `[data-drr] [data-stage="${at[1]}"]` : null;
    if (!sel) return;
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(sel);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    }, 700);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="hy">
      <DeskResearch fillMs={FINAL.fillMs} tm={FINAL.tm} count={FINAL.count} />
    </div>
  );
}
