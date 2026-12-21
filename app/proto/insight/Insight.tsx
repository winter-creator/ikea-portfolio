"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { useMedia, useReducedMotion, useSectionProgress } from "../_app/hooks";
import { ART, BODY, HEADING, INDEX, INSIGHTS, TOASTS, type Insight, type Toast } from "./insight-data";
import { useAutoInsight } from "./useAutoInsight";
import { useStageDrive } from "./useStageDrive";
import "./insight-final.css";

/* Section 05 · Insight — FINAL (user-approved 2026-12-17). Comparison history: /proto/insight/refinement ?opt=jh.
   - Design: J Hybrid. Stage 01 = title only (Index · Heading · Body, J+01 intro). Stages 02–04 = one solution each
     (J: 3D render as hero at 34vw / 54svh, size clamp(320px, 56svh, 600px); number · title · problem on the right).
   - Quotes (Persona Message): every original quote once — 01 → P3 · 02 → P1, P2 · 03 → P4, P5. Avatar = participant
     no., subtitle = age · gender (the no. is not repeated; it stays in the caption for screen readers), the bubble hugs
     its text (useFitChips). Placed in each icon's outer margins (icon-safe slots), never over its centre.
   - Interaction (Sequenced Scroll): sticky track, 80svh per stage, the stage changes at each boundary (or at the start
     of a stage drive) and runs one timeline (insight-final.css): quotes out 0–160 → icon 160–920 → text in from 600 → quotes in from 880 + 140·j.
   - User Survey → Insight = useAutoInsight (common 1200ms Sine section rule). Every stage ⇄ stage = one
     independent gesture, both directions (useStageDrive, 1200ms Sine; the stage switches at the drive start, so the
     Sequenced Scroll timeline runs with it; 2026-12-17). No navigation UI.
   - Reduced Motion / ≤ 900px: one static list, everything visible, no drive. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const byP = (p: string) => TOASTS.find((t) => t.p === p)!;

/* Slot = point (x·S + xp px, y·S from the hero centre) + anchor (ax, ay: 0 = left/top edge on the point, 1 = right /
   bottom edge). R = right edge 56px before the solution text. row = quotes side by side (16px), the row anchored. */
type Slot = { x: number; xp?: number; y: number; ax: number; ay: number; ps: string[]; row?: true };
const R = { x: 0.44, xp: 229, ax: 1 } as const;
const SLOTS: Slot[][] = [
  [{ ...R, y: -0.44, ay: 1, ps: ["P3"] }], // 01 category: above the icon, right
  [
    { ...R, y: -0.37, ay: 1, ps: ["P1"] }, // 02 explore: above the window, right
    { x: 0.08, y: 0.3, ax: 0.5, ay: 0, ps: ["P2"] }, // under the window
  ],
  [{ ...R, y: 0.37, ay: 0, ps: ["P4", "P5"], row: true }], // 03 checkout: side by side under the icon
];
const QUOTES: Toast[][] = SLOTS.map((g) => g.flatMap((s) => s.ps.map(byP)));
const slotStyle = (s: Slot) => ({ "--x": s.x, "--xp": s.xp ?? 0, "--y": s.y, "--ax": s.ax, "--ay": s.ay }) as CSSProperties;

/** narrow each bubble to its widest line (CSS balance keeps a wrapped box at its max width); entry scale divided out */
function useFitChips(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const fit = () => {
      el.querySelectorAll<HTMLElement>(".isf-q blockquote").forEach((bq) => {
        bq.style.width = "";
        const box = bq.getBoundingClientRect();
        const k = box.width / bq.offsetWidth || 1;
        const cs = getComputedStyle(bq);
        const left = box.left + (parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)) * k;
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
  }, [root]);
}

/** stage of the sticky track: 4 equal parts of the section's scroll progress */
function useStage(ref: RefObject<HTMLElement | null>) {
  const [stage, setStage] = useState(0);
  useSectionProgress(ref, 1000, (v) => {
    const s = clamp(Math.floor(v * 4), 0, 3);
    setStage((p) => (p === s ? p : s));
  });
  return stage;
}

function Index() {
  return (
    <h2 className="isf-index" id="isf-h">
      <span>{INDEX.number}</span>
      <span className="isf-index__t">{INDEX.title}</span>
    </h2>
  );
}
function Head() {
  return (
    <>
      <Index />
      <h3 className="isf-heading">{HEADING}</h3>
      <p className="isf-body">{BODY}</p>
    </>
  );
}
function Art({ it, className }: { it: Insight; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={ART[it.n]} alt="" width={512} height={512} />;
}
function Quote({ t }: { t: Toast }) {
  const [, ...rest] = t.who.split(" / "); // "P1 / 30대 / 여성" → avatar P1, subtitle 30대 · 여성
  return (
    <figure className="isf-q">
      <span className="isf-q__av">{t.p}</span>
      <div className="isf-q__msg">
        <figcaption>
          <span className="isf-sr">{t.p} </span>
          {rest.join(" · ")}
        </figcaption>
        <blockquote>{t.text}</blockquote>
      </div>
    </figure>
  );
}
function Solution({ it }: { it: Insight }) {
  return (
    <>
      <p className="isf-n">{it.n}</p>
      <h4 className="isf-title">{it.title}</h4>
      <p className="isf-prob">{it.problem}</p>
    </>
  );
}

function Static() {
  const ref = useRef<HTMLDivElement>(null);
  useFitChips(ref);
  return (
    <div className="isf-static" ref={ref}>
      <header className="isf-static__head">
        <Head />
      </header>
      {INSIGHTS.map((it, i) => (
        <article key={it.n} className="isf-static__it">
          <Art it={it} className="isf-static__art" />
          <Solution it={it} />
          <div className="isf-static__quotes">
            {QUOTES[i].map((t) => (
              <Quote key={t.p} t={t} />
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function Track() {
  const ref = useRef<HTMLDivElement>(null);
  const scrolled = useStage(ref);
  const [force, setForce] = useState<number | null>(null); // target stage while a stage drive runs
  useStageDrive(ref, 1200, setForce);
  const stage = force ?? scrolled;
  useFitChips(ref);
  return (
    <div className="isf-track" ref={ref} data-stage={stage}>
      <div className="isf-stick">
        <header className="isf-intro" aria-hidden={stage > 0}>
          <Head />
        </header>
        {INSIGHTS.map((it, i) => (
          <div key={it.n} className="isf-obj" data-pos={stage === i + 1 ? "hero" : stage > i + 1 ? "past" : "next"}>
            <Art it={it} className="isf-art" />
          </div>
        ))}
        {INSIGHTS.map((it, i) => (
          <div key={it.n} className="isf-scene" data-on={stage === i + 1 || undefined} aria-hidden={stage !== i + 1}>
            <div className="isf-quotes">
              {SLOTS[i].map((s, g) => {
                const j0 = SLOTS[i].slice(0, g).reduce((n, x) => n + x.ps.length, 0);
                return (
                  <div key={s.ps.join()} className={`isf-slot${s.row ? " isf-slot--row" : ""}`} style={slotStyle(s)}>
                    {s.ps.map((p, k) => (
                      <div key={p} className="isf-slot__q" style={{ "--j": j0 + k } as CSSProperties}>
                        <Quote t={byP(p)} />
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
            <div className="isf-txt">
              <Solution it={it} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function InsightSection() {
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  useAutoInsight(".isf", still ? null : 1200);
  // direct access ?at=in, after the earlier sections settle
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("at") !== "in") return;
    const t = window.setTimeout(() => {
      const sec = document.querySelector<HTMLElement>(".isf");
      if (sec) window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    }, 1100);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="hy" data-ins>
      <section className="isf" aria-labelledby="isf-h" data-insr>
        {still ? <Static /> : <Track />}
      </section>
    </div>
  );
}
