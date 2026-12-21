"use client";

import { useLayoutEffect, useRef, type CSSProperties, type RefObject } from "react";
import { BODY, HEADING, INSIGHTS, TOASTS, type Toast } from "../insight-data";
import { useInsightStage } from "../useInsightStage";
import { Art, Index, Shell, useStep } from "./VariantsFJ";

/* ── Insight · J Hybrid (comparison; layout CONFIRMED by the user 2026-12-17, toast UI + interaction still open) ──
   Layout (fixed): Stage 01 = J+01's title-only intro (.injp-intro). Stages 02–04 = the original J (.inj geometry,
   .inj-obj hero, .inj-txt). Toast slots = the icon-safe slots of 2026-12-17 (outer margins of each icon).
   Content (user, 2026-12-17, round 4): every original quote once, no duplicates —
     Stage 02 (01 카테고리) → P3 · Stage 03 (02 탐색) → P1, P2 · Stage 04 (03 결제) → P4, P5.
   This replaces J's TOASTS.to mapping for J Hybrid only (other variants still use TOASTS.to).
   Exploration axes (URL ?opt=jh&ui=…&mo=…):
   - ui: glass (J, reference) | quote (Editorial Quote) | note (Minimal Annotation) | bubble (Speech Bubble) |
         chip (Persona Message). Same words (who + quote, verbatim), different visual weight.
   - mo: j (J timing, reference) | seq (Sequenced Scroll) | gesture (1200ms Sine stage gesture) | scrub (scroll-
         scrubbed). seq / gesture / scrub put the quotes' exit BEFORE the icon change (no quote over a moving icon).
   No navigation UI (no dots, pagination, timer). Reduced Motion / ≤ 900px: static list (StaticJH). */

export const JH_UI = ["glass", "quote", "note", "bubble", "chip"] as const;
export const JH_MO = ["j", "seq", "gesture", "scrub"] as const;
export type JhUi = (typeof JH_UI)[number];
export type JhMo = (typeof JH_MO)[number];

const byP = (p: string) => TOASTS.find((t) => t.p === p)!;

/* Slot = point (x·S + xp px, y·S from the hero centre) + anchor (ax, ay: 0 = left/top edge on the point, 1 = right /
   bottom edge). R = right edge on J's text gap (text left − 56px). Measured on a 16×16 opacity grid of each 512px
   render. --f = parallax depth (J mode only). tx = where the bubble tail / annotation leader sits along the toast's
   width, aimed at the icon (one per quote). ll = annotation leader length in S (default 28px) where the icon edge is
   farther away. row = the group's quotes sit side by side (16px gap) and the whole row is anchored, so the pair stays
   packed whatever each quote's width (fixed 442px UIs land exactly where the two separate slots did). */
type Slot = { x: number; xp?: number; y: number; ax: number; ay: number; f: number; ll?: number; ps: string[]; tx: number[]; row?: true };
const R = { x: 0.44, xp: 229, ax: 1 } as const;
const SLOTS: Slot[][] = [
  // 01 category (P3): above the icon, right (content x −.31…+.31, top folder from y −.44)
  [{ ...R, y: -0.44, ay: 1, f: 0.6, ll: 0.345, ps: ["P3"], tx: [0.1] }], // leader reaches the middle folder's top (y −.125)
  // 02 explore (P1, P2): above the window, right · under the window (window y −.34…+.28; chair card + cursor = key shape)
  [
    { ...R, y: -0.37, ay: 1, f: 0.6, ps: ["P1"], tx: [0.16] },
    { x: 0.08, y: 0.3, ax: 0.5, ay: 0, f: 0.4, ps: ["P2"], tx: [0.42] },
  ],
  // 03 checkout (P4, P5): side by side under the icon, 16px apart, row ends on R (front window to y .36, arrow to .27)
  [
    { ...R, y: 0.37, ay: 0, f: 0.4, ps: ["P4", "P5"], tx: [0.82, 0.16], row: true },
  ],
];
/** quotes per solution stage (index = solution 01–03), in reading / entry order */
const JH_MAP: Toast[][] = SLOTS.map((g) => g.flatMap((s) => s.ps.map(byP)));
const slotStyle = (s: Slot) =>
  ({ "--x": s.x, "--xp": s.xp ?? 0, "--y": s.y, "--ax": s.ax, "--ay": s.ay, "--f": s.f, ...(s.ll ? { "--llh": `calc(${s.ll} * var(--S) - 10px)` } : {}) }) as CSSProperties;

/* Persona Message: the bubble hugs its text. CSS balances the lines (text-wrap: balance, keep-all) inside a 360px
   max; a balanced paragraph still keeps the box at the max width, so after layout each bubble is narrowed to its
   widest line (measured with a Range; the transform scale of the entry motion is divided out). Re-run on resize and
   when the web font arrives. */
function useFitChips(root: RefObject<HTMLElement | null>, on: boolean) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !on) return;
    const fit = () => {
      el.querySelectorAll<HTMLElement>(".jht--chip blockquote").forEach((bq) => {
        bq.style.width = "";
        const box = bq.getBoundingClientRect();
        const k = box.width / bq.offsetWidth || 1;
        const cs = getComputedStyle(bq);
        const left = box.left + parseFloat(cs.paddingLeft) * k + parseFloat(cs.borderLeftWidth) * k;
        const r = document.createRange();
        r.selectNodeContents(bq);
        const right = Math.max(...[...r.getClientRects()].map((x) => x.right));
        if (Number.isFinite(right)) bq.style.width = `${Math.ceil((right - left) / k)}px`;
      });
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [root, on]);
}

/** one quote in the chosen UI; words verbatim (who + text) */
function Quote({ t, ui }: { t: Toast; ui: JhUi }) {
  if (ui === "chip") {
    // who = "P1 / 30대 / 여성": the number lives in the avatar, the subtitle shows age · gender only (not repeated)
    const [, ...rest] = t.who.split(" / ");
    return (
      <figure className="jht jht--chip">
        <span className="jht__av">{t.p}</span>
        <div className="jht__msg">
          <figcaption>
            <span className="jht__sr">{t.p} </span>
            {rest.join(" · ")}
          </figcaption>
          <blockquote>{t.text}</blockquote>
        </div>
      </figure>
    );
  }
  if (ui === "quote")
    return (
      <figure className="jht jht--quote">
        <blockquote>{t.text}</blockquote>
        <figcaption>{t.who}</figcaption>
      </figure>
    );
  return (
    <figure className={`jht jht--${ui}${ui === "glass" ? " inx-toast" : ""}`}>
      {ui === "note" && <span className="jht__lead" aria-hidden="true" />}
      <figcaption>{t.who}</figcaption>
      <blockquote>{t.text}</blockquote>
    </figure>
  );
}

function StaticJH({ ui }: { ui: JhUi }) {
  const ref = useRef<HTMLDivElement>(null);
  useFitChips(ref, ui === "chip");
  return (
    <Shell k="jh">
      <div className={`inx-static injh-static injh--u-${ui}`} ref={ref}>
        <header className="inx-static__head">
          <Index id="in-h-jh" />
          <h3 className="in-heading">{HEADING}</h3>
          <p className="in-body">{BODY}</p>
        </header>
        {INSIGHTS.map((it, i) => (
          <article key={it.n} className="inx-static__it">
            <Art it={it} className="inx-static__art" />
            <p className="inx-n">{it.n}</p>
            <h4 className="inx-title">{it.title}</h4>
            <p className="inx-prob">{it.problem}</p>
            <div className="inx-static__voices">
              {JH_MAP[i].map((t) => (
                <Quote key={t.p} t={t} ui={ui} />
              ))}
            </div>
          </article>
        ))}
      </div>
    </Shell>
  );
}

export function VariantJH({ still, ui = "glass", mo = "j" }: { still: boolean; ui?: JhUi; mo?: JhMo }) {
  const ref = useRef<HTMLDivElement>(null);
  // gesture: the stage switches early in the 1200ms drive (35% of a step before the boundary), not at its midpoint
  const scene = useStep(ref, 4, mo === "gesture" ? 0.35 : 0);
  useInsightStage(ref, mo === "gesture" && !still ? 1200 : null);
  useFitChips(ref, ui === "chip" && !still);
  if (still) return <StaticJH ui={ui} />;
  return (
    <Shell k="jh">
      <div className={`inj injh injh--m-${mo} injh--u-${ui}`} ref={ref} data-scene={scene}>
        {mo === "gesture" && (
          // landing points of the stage gesture: section top, then the middle of each solution stage (lp .5)
          <div className="injh-marks" aria-hidden="true">
            {[0, 1.5, 2.5, 3.5].map((m) => (
              <i key={m} data-stage style={{ top: `calc(${m} * 80svh)` }} />
            ))}
          </div>
        )}
        <div className="inj-stick">
          <header className="injp-intro" aria-hidden={scene > 0}>
            <Index id="in-h-jh" />
            <h3 className="in-heading">{HEADING}</h3>
            <p className="in-body">{BODY}</p>
          </header>
          {INSIGHTS.map((it, i) => (
            <div key={it.n} className="inj-obj" data-pos={scene === i + 1 ? "hero" : scene > i + 1 ? "past" : "next"}>
              <Art it={it} className="inj-art" />
            </div>
          ))}
          {INSIGHTS.map((it, i) => (
            <div key={it.n} className="inj-scene" data-on={scene === i + 1 || undefined} aria-hidden={scene !== i + 1}>
              <div className="injh-voices">
                {SLOTS[i].map((s, g) => {
                  const j0 = SLOTS[i].slice(0, g).reduce((n, x) => n + x.ps.length, 0); // entry order across the stage
                  return (
                    <div key={s.ps.join()} className={`injh-b${s.row ? " injh-b--row" : ""}`} data-side={s.ay === 1 ? "up" : "down"} style={slotStyle(s)}>
                      {s.ps.map((p, k) => (
                        <div key={p} className="injh-q" style={{ "--j": j0 + k, "--tx": s.tx[k] } as CSSProperties}>
                          <Quote t={byP(p)} ui={ui} />
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
              <div className="inj-txt">
                <p className="inx-n">{it.n}</p>
                <h4 className="inj-title">{it.title}</h4>
                <p className="inx-prob">{it.problem}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}
