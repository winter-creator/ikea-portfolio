"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMedia, useReducedMotion } from "../_app/hooks";
import { cover, routeStops } from "../_app/data";
import { PDP_COPY } from "../preview/preview-data";
import { VariantPAY } from "../preview/pay/VariantPAY";
import { Assembly, FinalStop, Flatpack, LightsOut, Receipt } from "./R3";
import { PHASE_MS, R4A, R4B, R4C } from "./R4";
import { R5A, R5B, R5C, R5D, R5DP } from "./R5";
import { DEFAULT_TIMING, FEED_CSS, TIMINGS, phaseOf, type Timing } from "./feedTiming";
import { useAutoClosing } from "./useAutoClosing";

/* Section 09 · Closing — design exploration (2026-12-21, not yet approved; not part of "/" or /proto/portfolio).
   Six variants on one 100svh stage. Each plays one reveal when the stage is ≥ 60% in view and then holds still
   (no loop). Reduced Motion / ≤ 900px: the final frame, no motion. Copy uses only the portfolio's own wording
   (Preview part titles and quotes, Cover title and timeline) plus one new closing line per variant: no figures. */

type V = "a" | "b" | "c" | "d" | "e" | "h" | "t1" | "t2" | "t3" | "r3f" | "r3l" | "r3s" | "r3k" | "r3r" | "r4a" | "r4b" | "r4c" | "r5a" | "r5b" | "r5c" | "r5d" | "r5dp";
type BodyProps = { narrow?: boolean; on?: boolean; still?: boolean };
// r: exploration round (R1 first pass, R2 thanks-led route endings, R3 graphic concepts on white), kept for comparison
const VARIANTS: { id: V; label: string; r: 1 | 2 | 3 | 4 | 5 }[] = [
  { id: "a", label: "A Narrative", r: 1 },
  { id: "b", label: "B Editorial", r: 1 },
  { id: "c", label: "C Full Circle", r: 1 },
  { id: "d", label: "D Product-led", r: 1 },
  { id: "e", label: "E Conceptual", r: 1 },
  { id: "h", label: "C+A Hybrid", r: 1 },
  // feedback round 2 (2026-12-21): the end must read as the end. Thanks = primary, core value = secondary or earlier.
  { id: "t1", label: "H1 감사", r: 2 },
  { id: "t2", label: "H2 계층", r: 2 },
  { id: "t3", label: "H3 순차", r: 2 },
  // R3 (2026-12-21): user-confirmed "Thank you for your time.", white ground, no project name / period
  { id: "r3f", label: "Flatpack", r: 3 },
  { id: "r3l", label: "Lights Out", r: 3 },
  { id: "r3s", label: "Final Stop", r: 3 },
  { id: "r3k", label: "Assembly", r: 3 },
  { id: "r3r", label: "Receipt 기준", r: 3 },
  // R4 (2026-12-21): user chose Receipt; detail refinement inside that concept only
  { id: "r4a", label: "Photoreal", r: 4 },
  { id: "r4b", label: "Editorial", r: 4 },
  { id: "r4c", label: "Sculptural", r: 4 },
  // R5 (2026-12-21): user kept R4-B (top → bottom); polish round
  { id: "r5a", label: "A Refined Editorial", r: 5 },
  { id: "r5b", label: "B Photoreal Paper", r: 5 },
  { id: "r5c", label: "C Brand Editorial", r: 5 },
  { id: "r5d", label: "D Premium Hybrid", r: 5 },
  { id: "r5dp", label: "D+ 단순 슬롯", r: 5 },
];

// the five Preview parts in app order, with the quote each part opens with in the confirmed section (PDP = copy A)
const PARTS = routeStops.map((s) => ({ ...s, quote: s.id === "pdp" ? PDP_COPY.a.quote : s.quote }));
const SHORT: Record<string, string> = { home: "Main home", category: "Category", plp: "PLP", pdp: "PDP", pay: "Payment" };

const DUR = 1200;
// time (ms) at which a 1200ms Sine draw reaches fraction f of its length
const sineAt = (f: number) => (Math.acos(1 - 2 * f) / Math.PI) * DUR;
const d = (ms: number) => ({ "--d": `${Math.round(ms)}ms` }) as CSSProperties;

/* The route is drawn in the stage's own pixel space (viewBox = stage size), so pathLength-normalised dashes stay exact
   at any aspect ratio (a stretched viewBox + non-scaling-stroke scales the dashes and cuts the line short). */
function Route({ path, className }: { path: (w: number, h: number) => string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<[number, number] | null>(null);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <svg ref={ref} className={`cl-route ${className ?? ""}`} viewBox={box ? `0 0 ${box[0]} ${box[1]}` : "0 0 1 1"} aria-hidden="true">
      {box && <path d={path(box[0], box[1])} pathLength={1} />}
    </svg>
  );
}

/* arrival. R1–R4: 60% of the section in view. R5 (sync, 2026-12-22): the receipt starts printing only once the
   section has landed — fully in view (≥ 98%) while no Payment → Closing drive is running, or the drive's `cl:land`
   — so the print never runs (or ends) while the page is still moving. Once in, it stays in: a re-entry never replays.
   `vis` pauses the feed while the section is off screen (no animation runs out of view). */
function useArrive(still: boolean, sync: boolean) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setIn] = useState(false);
  const [vis, setVis] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const full = () => {
      const r = el.getBoundingClientRect();
      return (Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0)) / Math.max(1, r.height) >= 0.98;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        setVis(e.isIntersecting);
        if (!sync) return e.intersectionRatio >= 0.6 && setIn(true);
        if (e.intersectionRatio >= 0.98 && el.dataset.autoState !== "running") setIn(true);
      },
      { threshold: sync ? [0, 0.98] : [0, 0.6] },
    );
    const onLand = () => full() && setIn(true);
    io.observe(el);
    el.addEventListener("cl:land", onLand);
    return () => {
      io.disconnect();
      el.removeEventListener("cl:land", onLand);
    };
  }, [still, sync]);
  return { ref, on: still || inView, vis };
}

type StageProps = { v: V; still: boolean; narrow: boolean; Body: (p: BodyProps) => ReactNode; at?: At; zoom?: Zoom; timing: Timing; flow: boolean };
function Stage({ v, still, narrow, Body, at, zoom, timing, flow }: StageProps) {
  const r5 = v.startsWith("r5");
  const { ref, on, vis } = useArrive(still, r5);
  useAutoClosing(ref, flow && !still ? 1200 : null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !on || !at || still || !PHASE_MS[v]) return;
    const t = atMs(v, at, r5 ? timing : "base");
    el.getAnimations({ subtree: true }).forEach((a) => {
      a.pause();
      a.currentTime = t;
    });
  }, [on, at, still, v, ref, timing, r5]);
  useEffect(() => {
    const root = ref.current?.querySelector<HTMLElement>(".r5");
    if (!root || !on) return;
    root.style.transform = "";
    const t = zoom && root.querySelector<HTMLElement>(`[data-focus="${zoom}"]`);
    if (!t) return;
    const R = root.getBoundingClientRect();
    const b = t.getBoundingClientRect();
    const cx = b.left + b.width / 2 - R.left;
    const cy = b.top + b.height / 2 - R.top;
    root.style.transform = `translate(${R.width / 2 - cx * ZOOM_SCALE}px, ${R.height / 2 - cy * ZOOM_SCALE}px) scale(${ZOOM_SCALE})`;
  }, [on, zoom, at, ref]);
  return (
    <section
      ref={ref}
      className={`cl cl--${v}`}
      data-in={on}
      data-still={still}
      data-vis={vis}
      data-timing={r5 && timing !== "base" ? timing : undefined}
      aria-label="Closing"
    >
      <Body narrow={narrow} on={on} still={still} />
    </section>
  );
}

/* A · Narrative: the five questions the Preview parts opened with, one after another, then one answer. */
function A() {
  return (
    <div className="cl-a">
      <ol className="cl-a__q">
        {PARTS.map((p, i) => (
          <li key={p.id} style={d(i * 160)}>
            {p.quote}
          </li>
        ))}
      </ol>
      <h2 className="cl__kr cl-rise" style={d(1150)}>
        찾는 길은 짧게,
        <br />
        고르는 시간은 온전히.
      </h2>
      <p className="cl__en cl-rise" style={d(1400)}>
        Less time finding, more time choosing.
      </p>
      <p className="cl__foot cl-rise" style={d(1600)}>
        이케아 모바일 커머스 앱 리디자인 <span>2025.04 – 2025.05</span>
      </p>
    </div>
  );
}

/* B · Editorial: the Cover's photograph returns as a catalogue spread that opens like a box. */
function B() {
  return (
    <div className="cl-b">
      <figure className="cl-b__fig">
        <Image src={cover.photo} alt="소파 위에 놓인, 리디자인한 이케아 앱 홈 화면의 휴대폰" fill sizes="(max-width: 900px) 92vw, 64vw" />
      </figure>
      <div className="cl-b__copy">
        <h2 className="cl__kr cl-rise" style={d(900)}>
          이제, 집으로.
        </h2>
        <p className="cl__en cl-rise" style={d(1100)}>
          Now, take it home.
        </p>
      </div>
      <p className="cl-b__credit cl-rise" style={d(1250)}>
        이케아 모바일 커머스 앱 리디자인, 2025
      </p>
    </div>
  );
}

// C: enters at the height the Cover's route left the screen (166 / 1080), bends down and turns into the ring at the
// centre; the vertical run keeps 110px clear of the ring (ring = clamp(200px, 16vw, 288px)).
const cPath = (w: number, h: number) => {
  const r = Math.min(288, Math.max(200, 0.16 * w)) / 2;
  const x = w / 2 - r - 110;
  const y0 = (166 / 1080) * h;
  const y1 = h / 2;
  const k = 60;
  return `M0 ${y0} H${x - k} Q${x} ${y0} ${x} ${y0 + k} V${y1 - k} Q${x} ${y1} ${x + k} ${y1} H${w / 2}`;
};
/* C · Full Circle: the Cover's blue route comes back and ends at the sign it started from. */
function C() {
  return (
    <>
      <Route path={cPath} />
      <div className="cl-c__end cl-pop" style={d(DUR - 80)}>
        <Image src={cover.logo} alt="IKEA" width={268} height={109} unoptimized />
      </div>
      <div className="cl-c__copy">
        <h2 className="cl__kr cl__kr--m cl-rise" style={d(DUR + 200)}>
          여정의 끝, 처음의 자리.
        </h2>
        <p className="cl__en cl-rise" style={d(DUR + 380)}>
          Full circle.
        </p>
      </div>
    </>
  );
}

/* D · Product-led: the five confirmed screens, lined up in app order like finished pieces on a shelf. */
function D() {
  return (
    <div className="cl-d">
      <h2 className="cl__kr cl__kr--m cl-rise" style={d(0)}>
        다섯 개의 화면,
        <br />
        하나의 구매 여정.
      </h2>
      <ul className="cl-d__shelf">
        {PARTS.map((p, i) => (
          <li key={p.id} className="cl-d__item" style={d(380 + i * 110)}>
            <span className="cl-d__dev">
              <Image src={p.screen} alt={`${p.title} 화면`} fill sizes="(max-width: 900px) 30vw, 14vw" />
            </span>
            <span className="cl-d__name">
              <span className="cl-wide">{p.title}</span>
              <span className="cl-narrow">{SHORT[p.id]}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="cl__en cl-rise" style={d(1200)}>
        From the first tap to checkout.
      </p>
    </div>
  );
}

/* E · Conceptual: the last page of an assembly manual. The Cover assembled the phone; here the build is signed off. */
function E() {
  return (
    <div className="cl-e">
      <div className="cl-e__fig">
        <span className="cl-e__step cl-rise" style={d(0)} aria-hidden="true">
          5
        </span>
        <svg className="cl-e__phone" viewBox="0 0 220 440" aria-hidden="true">
          <rect x="8" y="8" width="204" height="424" rx="38" pathLength={1} />
          <rect x="22" y="22" width="176" height="396" rx="26" pathLength={1} />
          <rect x="84" y="34" width="52" height="14" rx="7" pathLength={1} />
          <path d="M22 358 H198" pathLength={1} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={46 + i * 32} cy="388" r="7" pathLength={1} />
          ))}
        </svg>
      </div>
      <div className="cl-e__copy">
        <h2 className="cl__kr cl-rise" style={d(DUR)}>
          조립 완료.
        </h2>
        <p className="cl__en cl-rise" style={d(DUR + 150)}>
          All five parts in place.
        </p>
        <ul className="cl-e__parts">
          {PARTS.map((p, i) => (
            <li key={p.id} className="cl-rise" style={d(DUR + 300 + i * 120)}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10.5 8.2 14.5 16 6" pathLength={1} style={d(DUR + 420 + i * 120)} />
              </svg>
              {p.title}
              <span aria-label="1개">×1</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* C + A · Hybrid: the narrative line sits where the Cover title sat; the Cover route passes the five parts and
   stops under it. Stops are placed on the 1360 × 1080 route grid (same mapping as the line). */
const H_STOPS = [136, 272, 408, 544, 680];
// narrow (≤ 900px, still frame): the route runs across 90% of the width so the five stops keep room for their names
// stops = false: only the terminal ring (no part names) for the thanks-only ending
function RouteStops({ narrow, stops = true }: { narrow?: boolean; stops?: boolean }) {
  const end = narrow ? 0.9 : 0.5;
  return (
    <>
      <Route className="cl-route--h" path={(w, h) => `M0 ${(820 / 1080) * h} H${w * end}`} />
      <ol className="cl-h__stops">
        {PARTS.map((p, i) =>
          !stops && i < 4 ? null : (
            <li
              key={p.id}
              className={i === 4 ? "cl-h__end" : undefined}
              style={{ ...d(300 + sineAt(H_STOPS[i] / 680)), left: `${(H_STOPS[i] / 680) * end * 100}%` }}
            >
              <span className="cl-h__dot" />
              {stops && <span className="cl-h__name">{SHORT[p.id]}</span>}
            </li>
          ),
        )}
      </ol>
    </>
  );
}

function H({ narrow }: BodyProps) {
  return (
    <>
      <RouteStops narrow={narrow} />
      <div className="cl-h__copy">
        <h2 className="cl__kr cl-rise" style={d(0)}>
          찾는 길은 짧게,
          <br />
          고르는 시간은 온전히.
        </h2>
        <p className="cl__en cl-rise" style={d(220)}>
          Less time finding, more time choosing.
        </p>
      </div>
    </>
  );
}

/* ── Feedback round 2: thanks as the end message ──
   Shared: the route ENDS at a filled terminal ring (nothing continues past it), the stage is the page's last screen,
   and an end credit (project + period) closes the frame like the back page of a catalogue. */
const THANKS = (
  <>
    끝까지 봐 주셔서
    <br />
    감사합니다.
  </>
);
const VALUE = (
  <>
    찾는 길은 짧게,
    <br />
    고르는 시간은 온전히.
  </>
);
function Credit({ at }: { at: number }) {
  return (
    <p className="cl-t__credit cl-rise" style={d(at)}>
      이케아 모바일 커머스 앱 리디자인<span>2025.04 – 2025.05</span>
    </p>
  );
}

/* H1 · thanks only: the line arrives first, then the thanks. No part names, no value line. */
function T1({ narrow }: BodyProps) {
  return (
    <>
      <RouteStops narrow={narrow} stops={false} />
      <div className="cl-h__copy">
        <h2 className="cl__kr cl-rise" style={d(DUR + 300)}>
          {THANKS}
        </h2>
        <p className="cl__en cl-rise" style={d(DUR + 480)}>
          Thank you for coming all the way.
        </p>
      </div>
      <Credit at={DUR + 800} />
    </>
  );
}

/* H2 · hierarchy: thanks = primary (centre, ink, 80px Black); the core value = secondary, set as the sign of the
   route's last stop (blue, 22px, beside the terminal ring): what the route was, read after the thanks. */
function T2({ narrow }: BodyProps) {
  return (
    <>
      <RouteStops narrow={narrow} />
      <div className="cl-h__copy">
        <h2 className="cl__kr cl-rise" style={d(0)}>
          {THANKS}
        </h2>
        <p className="cl__en cl-rise" style={d(220)}>
          Thank you for coming all the way.
        </p>
      </div>
      <div className="cl-t2__sign">
        <p className="cl-rise" style={d(300 + DUR + 150)}>
          {VALUE}
        </p>
      </div>
      <Credit at={300 + DUR + 400} />
    </>
  );
}

/* H3 · sequence, one entry, no extra scroll (≈ 3.7s): the core value enters at the primary size and place while the
   route draws through the five stops (0–1.5s); when the line reaches the terminal ring the value shrinks into the
   secondary line above (1.8–3.0s, 1200ms Sine, ink → blue) and the thanks rises into the primary place once the value has cleared it (from 2.7s; ends ≈ 3.7s).
   FLIP: the final layout is the static one (Reduced Motion / ≤ 900px); the motion only inverts the value's box. */
function T3({ narrow, on, still }: BodyProps) {
  const val = useRef<HTMLParagraphElement>(null);
  const thx = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const v = val.current;
    const t = thx.current;
    if (!on || still || !v || !t) return;
    const a = v.getBoundingClientRect();
    const b = t.getBoundingClientRect();
    const s = Math.min(3.2, (b.width * 0.96) / a.width);
    const dy = b.top - 18 + b.height / 2 - (a.top + a.height / 2); // − 18: the thanks is still at its rise offset
    const big = `translateY(${dy}px) scale(${s})`;
    const anim = v.animate(
      [
        { offset: 0, opacity: 0, transform: `translateY(${dy + 18}px) scale(${s})`, color: "#111111", easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
        { offset: 0.2, opacity: 1, transform: big, color: "#111111", easing: "linear" },
        { offset: 0.6, opacity: 1, transform: big, color: "#111111", easing: "cubic-bezier(0.37, 0, 0.63, 1)" },
        { offset: 1, opacity: 1, transform: "none", color: "#0058a3" },
      ],
      { duration: 3000, fill: "both" },
    );
    return () => anim.cancel();
  }, [on, still]);
  return (
    <>
      <RouteStops narrow={narrow} />
      <div className="cl-h__copy cl-t3">
        <p ref={val} className="cl-t3__value">
          {VALUE}
        </p>
        <h2 ref={thx} className="cl__kr cl-rise" style={d(2700)}>
          {THANKS}
        </h2>
        <p className="cl__en cl-rise" style={d(2900)}>
          Thank you for coming all the way.
        </p>
      </div>
      <Credit at={3200} />
    </>
  );
}

const BODY: Record<V, (p: BodyProps) => ReactNode> = { a: A, b: B, c: C, d: D, e: E, h: H, t1: T1, t2: T2, t3: T3, r3f: Flatpack, r3l: LightsOut, r3s: FinalStop, r3k: Assembly, r3r: Receipt, r4a: R4A, r4b: R4B, r4c: R4C, r5a: R5A, r5b: R5B, r5c: R5C, r5d: R5D, r5dp: R5DP };

/* R5 detail zoom: the stage is scaled around a data-focus target (final frame only) */
type Zoom = "type" | "edge" | "slot";
const ZOOM: { id: Zoom; label: string }[] = [
  { id: "type", label: "타이포" },
  { id: "edge", label: "가장자리" },
  { id: "slot", label: "슬롯" },
];
const ZOOM_SCALE = 2.4;

/* review states of the Receipt variants: every animation in the stage is paused at that time after arrival */
type At = "before" | "value" | "thanks" | "end";
const AT: { id: At; label: string }[] = [
  { id: "before", label: "출력 전" },
  { id: "value", label: "가치" },
  { id: "thanks", label: "감사" },
  { id: "end", label: "정지" },
];
const atMs = (v: string, at: At, t: Timing) => (at === "before" ? 0 : at === "end" ? 1e6 : (phaseOf(t) ?? PHASE_MS[v])[at]);

export default function ClosingClient() {
  const q = useSearchParams();
  const router = useRouter();
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  const raw = q.get("v") ?? "r5dp";
  const all = raw === "all";
  const v = (VARIANTS.some((x) => x.id === raw) ? raw : "r5dp") as V;
  const flow = q.get("flow") === "1";
  const atRaw = q.get("at");
  const zRaw = q.get("zoom");
  const zoom = ZOOM.some((x) => x.id === zRaw) && v.startsWith("r5") && !all ? (zRaw as Zoom) : undefined;
  // zoom views are always the final frame
  const at = zoom ? "end" : AT.some((x) => x.id === atRaw) && PHASE_MS[v] && !all ? (atRaw as At) : undefined;
  const tRaw = q.get("t");
  const timing = (TIMINGS.some((x) => x.id === tRaw) ? tRaw : DEFAULT_TIMING) as Timing;
  const [old, setOld] = useState(false);
  const [replay, setReplay] = useState(0);

  const go = (next: string, nextFlow = flow, nextAt?: At, nextZoom?: Zoom, nextT: Timing = timing) => {
    const p = new URLSearchParams({ v: next });
    if (nextT !== DEFAULT_TIMING) p.set("t", nextT);
    if (nextFlow) p.set("flow", "1");
    if (nextAt) p.set("at", nextAt);
    if (nextZoom) p.set("zoom", nextZoom);
    router.replace(`?${p}`, { scroll: false });
    setReplay((n) => n + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement)?.closest?.("input,textarea")) return;
      const i = Number(e.key) - 1;
      if (i >= 0 && i < VARIANTS.length) go(VARIANTS[i].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // the bar scrolls sideways (one line at every width): keep the pressed variant in view (scrollLeft only, never the page)
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = bar.current;
    const on = nav?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (nav && on) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
  }, [v, all]);

  const list = all ? VARIANTS.map((x) => x.id) : [v];
  return (
    <div className="hy cl-root">
      <style>{FEED_CSS}</style>
      {flow && !all && (
        <div className="hy pv-final" data-pvr data-pvh>
          <VariantPAY grp="five" dm="guide" />
        </div>
      )}
      {list.map((id) => {
        const Body = BODY[id];
        return (
          <Stage key={`${id}-${replay}-${still}-${timing}`} v={id} still={still} narrow={narrow} Body={Body} at={at} zoom={zoom} timing={timing} flow={flow && !all} />
        );
      })}
      <nav ref={bar} className="cl-bar" aria-label="Closing 시안 비교">
        <button type="button" aria-pressed={old} onClick={() => setOld((o) => !o)} title="R1–R3 시안 보기">
          R1–R3
        </button>
        {/* R3-5 Receipt stays in the bar as the slot reference for R5-D+ */}
        {VARIANTS.map((x, i) => (old || x.r >= 4 || x.id === v || x.id === "r3r" ? (
          <Fragment key={x.id}>
            {(i === 0 || VARIANTS[i - 1].r !== x.r || (!old && x.id === "r3r")) && <span className="cl-bar__round">R{x.r}</span>}
            <button type="button" aria-pressed={!all && v === x.id} onClick={() => go(x.id)} title={i < 9 ? `키 ${i + 1}` : undefined}>
              {x.label}
            </button>
          </Fragment>
        ) : null))}
        <button type="button" aria-pressed={all} onClick={() => go("all", false)}>
          전체
        </button>
        <span className="cl-bar__sep" />
        <button type="button" aria-pressed={flow} disabled={all} onClick={() => go(v, !flow)}>
          Payment에서 이어 보기
        </button>
        {PHASE_MS[v] && !all && (
          <>
            <span className="cl-bar__sep" />
            {AT.map((x) => (
              <button key={x.id} type="button" aria-pressed={at === x.id && !zoom} disabled={still} onClick={() => go(v, flow, x.id)}>
                {x.label}
              </button>
            ))}
          </>
        )}
        {v.startsWith("r5") && !all && (
          <>
            <span className="cl-bar__sep" />
            {TIMINGS.map((x) => (
              <button key={x.id} type="button" aria-pressed={timing === x.id} onClick={() => go(v, flow, at, zoom, x.id)}>
                {x.label}
              </button>
            ))}
          </>
        )}
        {v.startsWith("r5") && !all && (
          <>
            <span className="cl-bar__sep" />
            {ZOOM.map((x) => (
              <button key={x.id} type="button" aria-pressed={zoom === x.id} onClick={() => go(v, false, undefined, zoom === x.id ? undefined : x.id)}>
                {x.label} 확대
              </button>
            ))}
          </>
        )}
        <button type="button" onClick={() => (at ? go(v, flow) : setReplay((n) => n + 1))}>
          다시 재생
        </button>
      </nav>
    </div>
  );
}
