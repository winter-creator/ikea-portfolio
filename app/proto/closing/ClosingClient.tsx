"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMedia, useReducedMotion } from "../_app/hooks";
import { cover, routeStops } from "../_app/data";
import { PDP_COPY } from "../preview/preview-data";
import { VariantPAY } from "../preview/pay/VariantPAY";

/* Section 09 · Closing — design exploration (2026-12-21, not yet approved; not part of "/" or /proto/portfolio).
   Six variants on one 100svh stage. Each plays one reveal when the stage is ≥ 60% in view and then holds still
   (no loop). Reduced Motion / ≤ 900px: the final frame, no motion. Copy uses only the portfolio's own wording
   (Preview part titles and quotes, Cover title and timeline) plus one new closing line per variant: no figures. */

type V = "a" | "b" | "c" | "d" | "e" | "h";
const VARIANTS: { id: V; label: string }[] = [
  { id: "a", label: "A Narrative" },
  { id: "b", label: "B Editorial" },
  { id: "c", label: "C Full Circle" },
  { id: "d", label: "D Product-led" },
  { id: "e", label: "E Conceptual" },
  { id: "h", label: "C+A Hybrid" },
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

function useArrive(still: boolean) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const io = new IntersectionObserver(([e]) => e.intersectionRatio >= 0.6 && setIn(true), { threshold: [0, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, [still]);
  return { ref, on: still || inView };
}

function Stage({ v, still, children }: { v: V; still: boolean; children: ReactNode }) {
  const { ref, on } = useArrive(still);
  return (
    <section ref={ref} className={`cl cl--${v}`} data-in={on} data-still={still} aria-label="Closing">
      {children}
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
function H({ narrow }: { narrow?: boolean }) {
  const end = narrow ? 0.9 : 0.5;
  return (
    <>
      <Route className="cl-route--h" path={(w, h) => `M0 ${(820 / 1080) * h} H${w * end}`} />
      <ol className="cl-h__stops">
        {PARTS.map((p, i) => (
          <li
            key={p.id}
            className={i === 4 ? "cl-h__end" : undefined}
            style={{ ...d(300 + sineAt(H_STOPS[i] / 680)), left: `${(H_STOPS[i] / 680) * end * 100}%` }}
          >
            <span className="cl-h__dot" />
            <span className="cl-h__name">{SHORT[p.id]}</span>
          </li>
        ))}
      </ol>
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

const BODY: Record<V, (p: { narrow?: boolean }) => ReactNode> = { a: A, b: B, c: C, d: D, e: E, h: H };

export default function ClosingClient() {
  const q = useSearchParams();
  const router = useRouter();
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  const raw = q.get("v") ?? "h";
  const all = raw === "all";
  const v = (VARIANTS.some((x) => x.id === raw) ? raw : "h") as V;
  const flow = q.get("flow") === "1";
  const [replay, setReplay] = useState(0);

  const go = (next: string, nextFlow = flow) => {
    const p = new URLSearchParams({ v: next });
    if (nextFlow) p.set("flow", "1");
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

  const list = all ? VARIANTS.map((x) => x.id) : [v];
  return (
    <div className="hy cl-root">
      {flow && !all && (
        <div className="hy pv-final" data-pvr data-pvh>
          <VariantPAY grp="five" dm="guide" />
        </div>
      )}
      {list.map((id) => {
        const Body = BODY[id];
        return (
          <Stage key={`${id}-${replay}-${still}`} v={id} still={still}>
            <Body narrow={narrow} />
          </Stage>
        );
      })}
      <nav className="cl-bar" aria-label="Closing 시안 비교">
        {VARIANTS.map((x, i) => (
          <button key={x.id} type="button" aria-pressed={!all && v === x.id} onClick={() => go(x.id)} title={`키 ${i + 1}`}>
            {x.label}
          </button>
        ))}
        <button type="button" aria-pressed={all} onClick={() => go("all", false)}>
          전체
        </button>
        <span className="cl-bar__sep" />
        <button type="button" aria-pressed={flow} disabled={all} onClick={() => go(v, !flow)}>
          Payment에서 이어 보기
        </button>
        <button type="button" onClick={() => setReplay((n) => n + 1)}>
          다시 재생
        </button>
      </nav>
    </div>
  );
}
