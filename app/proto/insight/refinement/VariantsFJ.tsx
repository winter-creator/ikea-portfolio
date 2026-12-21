"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useSectionProgress } from "../../_app/hooks";
import { ART, BODY, HEADING, INDEX, INSIGHTS, LEAD, TOASTS, toastsOf, type Insight, type Toast } from "../insight-data";

/* Section 05 · Insight — exploration round 2 (F–J, 2026-12-16; comparison only, NOT adopted).
   User feedback on A–E: too much information on one screen. Rules for F–J:
   - content = the original only: Index, Heading, Body, 3 solutions (3D render, title, problem) and the five toasts of
     the right-hand component 54:1200 (all, verbatim). No earlier research data is repeated (no evidence chips).
   - one focus at a time; the rest is hidden or 30% (same inactive value as User Research / User Survey).
   - toast → solution links are CANDIDATES (insight-data.ts TOASTS.to, unconfirmed).
   - Reduced Motion / ≤ 900px: one static list (StaticList) with everything visible. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function Index({ id }: { id: string }) {
  return (
    <h2 className="in-index" id={id}>
      <span>{INDEX.number}</span>
      <span className="in-index__t">{INDEX.title}</span>
    </h2>
  );
}
export function Shell({ k, children }: { k: string; children: ReactNode }) {
  return (
    <section className={`in in--${k}`} aria-labelledby={`in-h-${k}`} data-insr>
      {children}
    </section>
  );
}
/** the original toast (52:199…52:164): who 16/600 blue, text 16/500, glass white 65%, radius 24, shadow 0 8 40 / 12% */
function ToastCard({ t, className = "", style }: { t: Toast; className?: string; style?: CSSProperties }) {
  return (
    <figure className={`inx-toast ${className}`} style={style}>
      <figcaption>{t.who}</figcaption>
      <blockquote>{t.text}</blockquote>
    </figure>
  );
}
export function Art({ it, className = "", style }: { it: Insight; className?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`inx-art ${className}`} src={ART[it.n]} alt="" width={512} height={512} style={style} />;
}
/** step of a sticky track: n equal parts of the scroll progress; `lp` = progress inside the current step (0–1) */
/** `shift` (J Hybrid gesture mode only) moves every step threshold earlier by that fraction of a step */
export function useStep(ref: RefObject<HTMLElement | null>, n: number, shift = 0) {
  const [step, setStep] = useState(0);
  useSectionProgress(ref, 1000, (v, el) => {
    const s = clamp(Math.floor(v * n + shift), 0, n - 1);
    el.style.setProperty("--lp", clamp(v * n - s, 0, 1).toFixed(4));
    setStep((p) => (p === s ? p : s));
  });
  return step;
}
/** reveal once when the element crosses `line` (fraction of the viewport from the top) */
function useReveal(root: RefObject<HTMLElement | null>, sel: string, line: number) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: `0px 0px -${Math.round((1 - line) * 100)}% 0px` },
    );
    el.querySelectorAll(sel).forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root, sel, line]);
}

/* ── Reduced Motion / ≤ 900px: everything, one column, no motion ── */
function StaticList({ k }: { k: string }) {
  return (
    <Shell k={k}>
      <div className="inx-static">
        <header className="inx-static__head">
          <Index id={`in-h-${k}`} />
          <h3 className="in-heading">{HEADING}</h3>
          <p className="in-body">{BODY}</p>
        </header>
        <ToastCard t={LEAD} />
        {INSIGHTS.map((it) => (
          <article key={it.n} className="inx-static__it">
            <Art it={it} className="inx-static__art" />
            <p className="inx-n">{it.n}</p>
            <h4 className="inx-title">{it.title}</h4>
            <p className="inx-prob">{it.problem}</p>
            <div className="inx-static__voices">
              {toastsOf(it.n).map((t) => (
                <ToastCard key={t.p} t={t} />
              ))}
            </div>
          </article>
        ))}
      </div>
    </Shell>
  );
}

/* ── F · Voice to Solution: native scroll, a dialogue. Each thread = the users' voices (left, first) answered by one
   solution (right, lower). One thread per viewport; voices slide in one by one, then the answer. ── */
export function VariantF({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, "[data-rv]", 0.72);
  if (still) return <StaticList k="f" />;
  return (
    <Shell k="f">
      <div className="inf" ref={ref}>
        <header className="inf-head" data-rv>
          <Index id="in-h-f" />
          <h3 className="in-heading">{HEADING}</h3>
          <p className="in-body">{BODY}</p>
          <ToastCard t={LEAD} className="inf-lead" />
        </header>
        {INSIGHTS.map((it) => (
          <section key={it.n} className="inf-th" aria-label={`${it.n} ${it.title}`}>
            <ul className="inf-voices" data-rv>
              {toastsOf(it.n).map((t, i) => (
                <li key={t.p} style={{ "--i": i } as CSSProperties}>
                  <ToastCard t={t} />
                </li>
              ))}
            </ul>
            <div className="inf-ans" data-rv style={{ "--i": toastsOf(it.n).length } as CSSProperties}>
              <Art it={it} className="inf-art" />
              <div className="inf-txt">
                <p className="inx-n">{it.n}</p>
                <h4 className="inx-title">{it.title}</h4>
                <p className="inx-prob">{it.problem}</p>
              </div>
            </div>
          </section>
        ))}
      </div>
    </Shell>
  );
}

/* ── G · Layered Focus: a z-axis deck of the original glass cards. Front = the current solution, the others only peek
   as edges behind it; its voices sit in front of the card as the top layer. Step 0 = intro (body + P1 over the
   closed deck). Sticky track, 4 steps, scroll-linked (600ms transitions at each step). ── */
export function VariantG({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const step = useStep(ref, 4);
  if (still) return <StaticList k="g" />;
  return (
    <Shell k="g">
      <div className="ing" ref={ref} data-step={step}>
        <div className="ing-stick">
          <header className="ing-head">
            <Index id="in-h-g" />
            <h3 className="in-heading">{HEADING}</h3>
            <p className="in-body ing-body" aria-hidden={step > 0}>
              {BODY}
            </p>
          </header>
          <div className="ing-stage">
           <div className="ing-comp">
            <ol className="ing-deck">
              {INSIGHTS.map((it, i) => (
                <li key={it.n} className="ing-card" data-d={clamp(i - (step - 1), -1, 3)} aria-current={i === step - 1 || undefined} style={{ "--i": i } as CSSProperties}>
                  <div className="ing-card__in">
                    <Art it={it} className="ing-art" />
                    <p className="inx-n">{it.n}</p>
                    <h4 className="inx-title">{it.title}</h4>
                    <p className="inx-prob">{it.problem}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="ing-layer" data-on={step === 0 || undefined} data-lead>
              <ToastCard t={LEAD} />
            </div>
            {INSIGHTS.map((it, i) => (
              <div key={it.n} className="ing-layer" data-on={step === i + 1 || undefined}>
                {toastsOf(it.n).map((t, j) => (
                  <ToastCard key={t.p} t={t} style={{ "--j": j } as CSSProperties} />
                ))}
              </div>
            ))}
           </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ── H · Spotlight Narrative: one thing on screen at a time, centred (fade-through). Beats: intro → P1 → for each
   solution: problem (+ its voices, small) → solution (3D + title) → recap of the three. Sticky track, 9 beats. ── */
type Beat = { k: "intro" | "lead" | "p" | "s" | "all"; it?: Insight };
const BEATS: Beat[] = [{ k: "intro" }, { k: "lead" }, ...INSIGHTS.flatMap((it) => [{ k: "p" as const, it }, { k: "s" as const, it }]), { k: "all" }];
export function VariantH({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const beat = useStep(ref, BEATS.length);
  if (still) return <StaticList k="h" />;
  const cur = BEATS[beat].it?.n;
  return (
    <Shell k="h">
      <div className="inh" ref={ref} style={{ "--n": BEATS.length } as CSSProperties}>
        <div className="inh-stick">
          {BEATS.map((b, i) => (
            <div key={i} className={`inh-beat inh-beat--${b.k}`} data-on={beat === i || undefined} aria-hidden={beat !== i}>
              {b.k === "intro" && (
                <>
                  <Index id="in-h-h" />
                  <h3 className="in-heading">{HEADING}</h3>
                  <p className="in-body">{BODY}</p>
                </>
              )}
              {b.k === "lead" && (
                <figure className="inh-quote">
                  <figcaption>{LEAD.who}</figcaption>
                  <blockquote>{LEAD.text}</blockquote>
                </figure>
              )}
              {b.k === "p" && b.it && (
                <>
                  <p className="inx-n">{b.it.n}</p>
                  <p className="inh-prob">{b.it.problem}</p>
                  <div className="inh-voices">
                    {toastsOf(b.it.n).map((t) => (
                      <ToastCard key={t.p} t={t} />
                    ))}
                  </div>
                </>
              )}
              {b.k === "s" && b.it && (
                <>
                  <Art it={b.it} className="inh-art" />
                  <p className="inx-n">{b.it.n}</p>
                  <h4 className="inh-title">{b.it.title}</h4>
                </>
              )}
              {b.k === "all" && (
                <ol className="inh-all">
                  {INSIGHTS.map((it) => (
                    <li key={it.n}>
                      <Art it={it} className="inh-all__art" />
                      <p className="inx-n">{it.n}</p>
                      <p className="inx-title">{it.title}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          ))}
          <ol className="inh-rail" aria-hidden="true">
            {INSIGHTS.map((it) => (
              <li key={it.n} data-on={cur === it.n || undefined} />
            ))}
          </ol>
        </div>
      </div>
    </Shell>
  );
}

/* ── I · Progressive Composition: the original section 6 composition is built piece by piece. Empty card slots →
   each card fills in (its voices in the toast slot below, earlier cards 30%) → the finished original: three cards +
   P1. Sticky track, 5 steps. ── */
export function VariantI({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const step = useStep(ref, 5);
  if (still) return <StaticList k="i" />;
  const done = step === 4;
  return (
    <Shell k="i">
      <div className="ini" ref={ref} data-step={step}>
        <div className="ini-stick">
          <header className="ini-head">
            <Index id="in-h-i" />
            <h3 className="ini-heading">{HEADING}</h3>
            <p className="ini-body">{BODY}</p>
          </header>
          <ul className="ini-cards">
            {INSIGHTS.map((it, i) => (
              <li key={it.n} className="ini-card" data-s={done || step === i + 1 ? "on" : step > i + 1 ? "dim" : "empty"}>
                <Art it={it} className="ini-art" />
                <p className="ini-card__t">{it.title}</p>
                <p className="ini-card__d">{it.problem}</p>
              </li>
            ))}
          </ul>
          <div className="ini-slot">
            {INSIGHTS.map((it, i) => (
              <div key={it.n} className="ini-toasts" data-on={step === i + 1 || undefined}>
                {toastsOf(it.n).map((t) => (
                  <ToastCard key={t.p} t={t} />
                ))}
              </div>
            ))}
            <div className="ini-toasts" data-on={done || undefined}>
              <ToastCard t={LEAD} />
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ── J · Visual Storytelling: the three 3D renders are the stage. Intro = the three objects in a row with P1 in front;
   then the camera moves to one object at a time: it grows into the hero position, its voices float around it as
   glass bubbles (depth parallax), one short text block beside it. Sticky track, 4 scenes. ── */
/** bubble centres as fractions of the hero size from the hero centre; --f = parallax depth */
const J_SLOTS: CSSProperties[] = [
  { "--bx": 0.32, "--by": -0.42, "--f": 1 } as CSSProperties,
  { "--bx": 0.44, "--by": 0.1, "--f": 1.6 } as CSSProperties,
  { "--bx": -0.34, "--by": 0.38, "--f": 0.7 } as CSSProperties,
];
export function VariantJ({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const scene = useStep(ref, 4);
  if (still) return <StaticList k="j" />;
  return (
    <Shell k="j">
      <div className="inj" ref={ref} data-scene={scene}>
        <div className="inj-stick">
          <header className="inj-head" aria-hidden={scene > 0}>
            <Index id="in-h-j" />
            <h3 className="in-heading">{HEADING}</h3>
            <p className="in-body">{BODY}</p>
          </header>
          {INSIGHTS.map((it, i) => (
            <div key={it.n} className="inj-obj" data-pos={scene === 0 ? `row${i}` : scene === i + 1 ? "hero" : scene > i + 1 ? "past" : "next"}>
              <Art it={it} className="inj-art" />
            </div>
          ))}
          <div className="inj-lead" data-on={scene === 0 || undefined}>
            <ToastCard t={LEAD} />
          </div>
          {INSIGHTS.map((it, i) => (
            <div key={it.n} className="inj-scene" data-on={scene === i + 1 || undefined} aria-hidden={scene !== i + 1}>
              <div className="inj-bubbles">
                {toastsOf(it.n).map((t, j) => (
                  <ToastCard key={t.p} t={t} className="inj-bubble" style={{ ...J_SLOTS[j], "--j": j } as CSSProperties} />
                ))}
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

/* ── J+ (2026-12-16, user direction: base J + H's title-only intro + toasts independent of the solutions) ──────────
   Stage 01 = Index + Heading + Body only (no 3D, toast or solution). Stages 02–04 = one solution each (J hero).
   Toasts: P1–P5 verbatim, ONE at a time, a stream of their own (not tied to a solution: TOASTS.to is NOT used, no
   duplicates). Temporary interaction (NOT final): advances every 4.5s while stages 02–04 are on screen, pauses on
   hover / focus, the dots under it jump to any toast. Reduced Motion / ≤ 900px: static list, all five shown.
   v1 = J layout kept (one toast slot top-right of the object), v2 = floating toast that moves around the object
   (slot per toast, not per solution), v3 = object + solution left, voices in their own column on the right. */
const JP_PERIOD = 4500;
/** J+02 slots (fraction of the object size from its centre), mostly outside the object so the 3D stays readable */
const JP_SLOTS2: CSSProperties[] = [
  { "--bx": 0.3, "--by": -0.46 } as CSSProperties,
  { "--bx": -0.05, "--by": 0.53 } as CSSProperties,
  { "--bx": -0.4, "--by": -0.24 } as CSSProperties,
  { "--bx": 0.34, "--by": 0.44 } as CSSProperties,
  { "--bx": -0.38, "--by": 0.3 } as CSSProperties,
];
function useToastStream(on: boolean, n: number) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const [tick, setTick] = useState(0); // restarts the period after a manual jump
  useEffect(() => {
    if (!on || hold) return;
    const t = window.setTimeout(() => setI((v) => (v + 1) % n), JP_PERIOD);
    return () => window.clearTimeout(t);
  }, [on, hold, i, n, tick]);
  const go = (k: number) => {
    setI(k);
    setTick((v) => v + 1);
  };
  return { i, go, setHold };
}
function ToastStream({ v, on }: { v: 1 | 2 | 3; on: boolean }) {
  const { i, go, setHold } = useToastStream(on, TOASTS.length);
  return (
    <div
      className={`injp-voices injp-voices--${v}`}
      data-on={on || undefined}
      style={v === 2 ? JP_SLOTS2[i % JP_SLOTS2.length] : undefined}
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
      aria-hidden={!on}
    >
      <div className="injp-reel" aria-live="off">
        {TOASTS.map((t, k) => (
          <div key={t.p} className="injp-slot" data-s={k === i ? "cur" : k < i ? "prev" : "next"} aria-hidden={k !== i}>
            <ToastCard t={t} />
          </div>
        ))}
        <div className="injp-dots" role="group" aria-label="사용자 발언">
        {TOASTS.map((t, k) => (
          <button key={t.p} type="button" aria-label={t.who} aria-pressed={k === i} tabIndex={on ? 0 : -1} onClick={() => go(k)} />
        ))}
        </div>
      </div>
    </div>
  );
}
function StaticJP({ k }: { k: string }) {
  return (
    <Shell k={k}>
      <div className="inx-static">
        <header className="inx-static__head">
          <Index id={`in-h-${k}`} />
          <h3 className="in-heading">{HEADING}</h3>
          <p className="in-body">{BODY}</p>
        </header>
        {INSIGHTS.map((it) => (
          <article key={it.n} className="inx-static__it">
            <Art it={it} className="inx-static__art" />
            <p className="inx-n">{it.n}</p>
            <h4 className="inx-title">{it.title}</h4>
            <p className="inx-prob">{it.problem}</p>
          </article>
        ))}
        <div className="inx-static__voices">
          {TOASTS.map((t) => (
            <ToastCard key={t.p} t={t} />
          ))}
        </div>
      </div>
    </Shell>
  );
}
function VariantJP({ still, v }: { still: boolean; v: 1 | 2 | 3 }) {
  const ref = useRef<HTMLDivElement>(null);
  const scene = useStep(ref, 4);
  const k = `jp${v}`;
  if (still) return <StaticJP k={k} />;
  return (
    <Shell k={k}>
      <div className={`injp injp--${v}`} ref={ref} data-scene={scene}>
        <div className="injp-stick">
          <header className="injp-intro" aria-hidden={scene > 0}>
            <Index id={`in-h-${k}`} />
            <h3 className="in-heading">{HEADING}</h3>
            <p className="in-body">{BODY}</p>
          </header>
          {INSIGHTS.map((it, i) => (
            <div key={it.n} className="injp-obj" data-pos={scene === i + 1 ? "hero" : scene > i + 1 ? "past" : "next"}>
              <Art it={it} className="inj-art" />
            </div>
          ))}
          {INSIGHTS.map((it, i) => (
            <div key={it.n} className="injp-txt" data-on={scene === i + 1 || undefined} aria-hidden={scene !== i + 1}>
              <p className="inx-n">{it.n}</p>
              <h4 className="inj-title">{it.title}</h4>
              <p className="inx-prob">{it.problem}</p>
            </div>
          ))}
          <ToastStream v={v} on={scene > 0} />
        </div>
      </div>
    </Shell>
  );
}
export const VariantJP1 = ({ still }: { still: boolean }) => <VariantJP still={still} v={1} />;
export const VariantJP2 = ({ still }: { still: boolean }) => <VariantJP still={still} v={2} />;
export const VariantJP3 = ({ still }: { still: boolean }) => <VariantJP still={still} v={3} />;

