"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import IkeaHomeApp from "../../_app/IkeaHomeApp";
import { useReducedMotion, useSectionProgress } from "../../_app/hooks";
import { usePreviewStage } from "../usePreviewStage";
import { MAIN_HOME, beats, type Beat } from "../preview-data";
import { Lines, NoteText, PartHead, scrollDevice, sine, useCallouts, useDeviceS } from "./PreviewVariants";
import { DEMO_DELAY, useRailCallouts } from "./useRailCallouts";

/* Section 06 · Preview — A+ exploration (2026-12-18; NOT adopted). Base = A Refined Steps (user choice 2026-12-18).
   The app's blue is-spot ring is removed (activeModule is never passed). Attention is guided by one of four
   focus expressions (fx) on top of one of three layouts (ly):
   fx  spot  = Spotlight: the screen dims (#111 at 40%) except a soft-edged window around the explained UI; the window
               follows the UI (device scroll, carousels) and glides to the next one (critically damped follow).
       zoom  = Local Zoom: the scrolling content scales up about the explained UI (1.08–1.32, fit to its size) under
               crisp top chrome; the tab bar scales itself (1.14). The UI stays where it is, its surroundings move out.
       depth = Depth Focus: every other module (and the top / bottom chrome) blurs 2.5px and falls to 35%.
       demo  = Live Demo: no overlay; the app performs the feature with a touch marker (hero push-in + tap, thumb-zone
               arc + tap, carousel swipe, card-deck swipe, auto-scroll strip), repeated while the step is active.
   ly  a     = A as built (left reading column, sticky device right).
       align = Aligned Steps: each step pins at the reading line and the device scrolls its UI to the same height,
               so the callout becomes one straight horizontal line.
       rail  = Sticky Context: after the part head, the column stops; part name + quote stay on top and all 8 notes
               stay visible as one list (active 100% / others 30%), the page scroll only advances the step. */

export type Fx = "spot" | "zoom" | "depth" | "demo";
export type Ly = "a" | "align" | "rail";

const DEVICE_SCROLL = 760;

/** sum of offsetTop from `el` up to the scroller `sc` (layout coordinates, ignores transforms) */
function offsetTopIn(el: HTMLElement, sc: HTMLElement) {
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== sc) {
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return n === sc ? y : null;
}

/** Aligned Steps: tween the device scroll so the first explained UI's centre sits at the pinned note's line */
function alignDevice(root: HTMLElement, b: Beat, i: number, s: number) {
  const sc = root.querySelector<HTMLElement>(".ika-scroll:not([hidden])");
  const a = root.querySelector<HTMLElement>(`.ika ${b.notes[0].anchor}`);
  const inner = root.querySelector<HTMLElement>(`.pva-beat[data-b="${i}"] .pvp-beat__in`);
  const dev = root.querySelector<HTMLElement>(".pvp-dev");
  if (!sc || !a || !inner || !dev || b.mod === "tabbar") return scrollDevice(root, b.mod, 0, DEVICE_SCROLL);
  const off = offsetTopIn(a, sc);
  if (off == null) return scrollDevice(root, b.mod, 0, DEVICE_SCROLL);
  const ny = window.innerHeight / 2 - inner.offsetHeight / 2 + 13; // pinned note line (see .pvp-beat__in)
  const scrTop = dev.getBoundingClientRect().top + 12 * s;
  const to = Math.min(sc.scrollHeight - sc.clientHeight, Math.max(0, off + a.offsetHeight / 2 - (ny - scrTop) / s));
  const from = sc.scrollTop;
  let raf = 0;
  let t0 = 0;
  const step = (now: number) => {
    if (!t0) t0 = now;
    const t = Math.min(1, (now - t0) / DEVICE_SCROLL);
    sc.scrollTop = from + (to - from) * sine(t);
    if (t < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

type Box = { x: number; y: number; w: number; h: number };

/** union of the beat's anchors, in transformed screen-local px (viewport scale) */
function anchorBox(root: HTMLElement, b: Beat, scr: DOMRect): Box | null {
  let l = Infinity, t = Infinity, r = -Infinity, btm = -Infinity;
  for (const sel of new Set(b.notes.map((n) => n.anchor))) {
    const e = root.querySelector<HTMLElement>(`.ika ${sel}`)?.getBoundingClientRect();
    if (!e) continue;
    l = Math.min(l, e.left); t = Math.min(t, e.top); r = Math.max(r, e.right); btm = Math.max(btm, e.bottom);
  }
  if (l === Infinity) return null;
  return { x: l - scr.left, y: t - scr.top, w: r - l, h: btm - t };
}

/* ── Spotlight + Local Zoom: one damped follow loop (frame-rate independent, no overshoot) ── */
function useFocusLoop(root: RefObject<HTMLElement | null>, fx: Fx, beat: Beat | null, s: number) {
  const beatRef = useRef(beat);
  useEffect(() => {
    beatRef.current = beat;
  }, [beat]);
  useEffect(() => {
    const el = root.current;
    if (!el || (fx !== "spot" && fx !== "zoom")) return;
    const hole = el.querySelector<HTMLElement>(".pvp-hole");
    const ov = el.querySelector<HTMLElement>(".pvp-ov");
    const cur = { x: 0, y: 0, w: 390 * s, h: 844 * s, z: 1, ox: 195, oy: 422, bz: 1 };
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16.7;
      last = now;
      const k = 1 - Math.pow(1 - 0.14, dt / 16.7);
      const b = beatRef.current;
      if (fx === "spot" && hole && ov) {
        const scr = ov.getBoundingClientRect();
        const box = b ? anchorBox(el, b, scr) : null;
        const pad = 10 * s;
        let tg: Box = { x: -40, y: -40, w: scr.width + 80, h: scr.height + 80 };
        if (box) {
          // scroll modules: keep the window between the top chrome (104) and the floating tab bar (≈110)
          const bar = b!.mod === "tabbar";
          const y0 = Math.max(box.y, bar ? 0 : 104 * s);
          const y1 = Math.min(box.y + box.h, scr.height - (bar ? 0 : 110 * s));
          tg = { x: box.x - pad, y: y0 - pad, w: box.w + pad * 2, h: Math.max(24, y1 - y0) + pad * 2 };
        }
        cur.x += (tg.x - cur.x) * k;
        cur.y += (tg.y - cur.y) * k;
        cur.w += (tg.w - cur.w) * k;
        cur.h += (tg.h - cur.h) * k;
        hole.style.transform = `translate(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px)`;
        hole.style.width = `${cur.w.toFixed(1)}px`;
        hole.style.height = `${cur.h.toFixed(1)}px`;
        ov.dataset.on = box ? "1" : "0";
      }
      if (fx === "zoom" && ov) {
        // content modules: the scroller scales about the UI (the top chrome stays crisp and covers it);
        // tab bar: the bar itself scales about its bottom centre. The screen clips both.
        const scr = ov.getBoundingClientRect(); // untransformed screen box (the overlay is outside the zoom)
        const sc = el.querySelector<HTMLElement>(".ika-scroll:not([hidden])");
        const bar = el.querySelector<HTMLElement>(".ika-bottom");
        const onBar = b?.mod === "tabbar";
        const box = b && !onBar ? anchorBox(el, b, scr) : null;
        let tz = 1, tox = cur.ox, toy = cur.oy;
        if (box) {
          // invert the transform applied last frame: p = o + (p' - o) / z   (screen-local, unscaled px)
          const inv = (v: number, o: number) => o + (v / s - o) / cur.z;
          const x0 = inv(box.x, cur.ox), x1 = inv(box.x + box.w, cur.ox);
          const y0 = inv(box.y, cur.oy), y1 = inv(box.y + box.h, cur.oy);
          const w = x1 - x0, h = Math.max(1, y1 - y0);
          tz = Math.max(1.08, Math.min(1.32, (390 * 0.9) / w, (844 * 0.62) / h));
          tox = Math.min(390, Math.max(0, (x0 + x1) / 2));
          toy = Math.min(844, Math.max(0, (y0 + y1) / 2));
        }
        cur.z += (tz - cur.z) * k;
        cur.ox += (tox - cur.ox) * k;
        cur.oy += (toy - cur.oy) * k;
        cur.bz += ((onBar ? 1.14 : 1) - cur.bz) * k;
        if (sc) {
          sc.style.transformOrigin = `${cur.ox.toFixed(1)}px ${cur.oy.toFixed(1)}px`;
          sc.style.transform = `scale(${cur.z.toFixed(4)})`;
        }
        if (bar) bar.style.transform = `scale(${cur.bz.toFixed(4)})`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      el.querySelectorAll<HTMLElement>(".ika-scroll, .ika-bottom").forEach((n) => {
        n.style.transform = "";
        n.style.transformOrigin = "";
      });
    };
  }, [root, fx, s]);
}

/* ── Live Demo: per-step scripts, repeated while the step is active ── */
function useDemo(root: RefObject<HTMLElement | null>, on: boolean, beat: Beat | null, step: number, onLand: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!on || !el || !beat) return;
    const ov = el.querySelector<HTMLElement>(".pvp-ov");
    const dot = el.querySelector<HTMLElement>(".pvp-dot");
    const thumb = el.querySelector<HTMLElement>(".pvp-thumb");
    if (!ov || !dot || !thumb) return;
    const q = <T extends HTMLElement>(sel: string) => el.querySelector<T>(`.ika ${sel}`);
    const timers: number[] = [];
    const anims: Animation[] = [];
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    const at = (sel: string, fx = 0.5, fy = 0.5) => {
      const r = q(sel)?.getBoundingClientRect();
      const o = ov.getBoundingClientRect();
      return r ? { x: r.left - o.left + r.width * fx, y: r.top - o.top + r.height * fy } : null;
    };
    const ease = "cubic-bezier(0.23, 1, 0.32, 1)";
    const move = "cubic-bezier(0.37, 0, 0.63, 1)";
    /** tap at p: marker fades in, presses twice, fades out */
    const tap = (p: { x: number; y: number }, press?: HTMLElement | null, depth = 0.97) => {
      anims.push(
        dot.animate(
          [
            { opacity: 0, transform: `translate(${p.x}px, ${p.y}px) scale(1.25)` },
            { opacity: 1, transform: `translate(${p.x}px, ${p.y}px) scale(1)`, offset: 0.25 },
            { opacity: 1, transform: `translate(${p.x}px, ${p.y}px) scale(0.82)`, offset: 0.4 },
            { opacity: 1, transform: `translate(${p.x}px, ${p.y}px) scale(1)`, offset: 0.55 },
            { opacity: 0, transform: `translate(${p.x}px, ${p.y}px) scale(1)` },
          ],
          { duration: 1100, easing: ease },
        ),
      );
      if (press) anims.push(press.animate([{ transform: "scale(1)" }, { transform: `scale(${depth})`, offset: 0.4 }, { transform: "scale(1)" }], { duration: 900, delay: 220, easing: ease }));
    };
    /** drag from a to b: marker lands, travels, lifts */
    const drag = (a: { x: number; y: number }, b: { x: number; y: number }, dur = 760) =>
      anims.push(
        dot.animate(
          [
            { opacity: 0, transform: `translate(${a.x}px, ${a.y}px) scale(1.2)` },
            { opacity: 1, transform: `translate(${a.x}px, ${a.y}px) scale(0.9)`, offset: 0.18 },
            { opacity: 1, transform: `translate(${b.x}px, ${b.y}px) scale(0.9)`, offset: 0.8, easing: move },
            { opacity: 0, transform: `translate(${b.x}px, ${b.y}px) scale(1.1)` },
          ],
          { duration: dur / 0.62, easing: "linear" },
        ),
      );
    let cycle = 3600;
    const run = () => {
      // 02 explains the hero CTA (the arrow right of "STOCKHOLM 2025 컬렉션"), not the tab bar (user, 2026-12-18)
      switch (beat.notes[0].id === "h2" ? "cta" : beat.mod) {
        case "hero": {
          const img = q<HTMLElement>(".ika-hero__img img");
          if (img) anims.push(img.animate([{ transform: "scale(1)" }, { transform: "scale(1.07)" }], { duration: 3200, easing: move, direction: "alternate", iterations: 2 }));
          later(600, () => {
            const p = at(".ika-hero__card", 0.5, 0.58);
            if (p) tap(p, q(".ika-hero__card"));
          });
          cycle = 6400;
          break;
        }
        case "cta": {
          // the thumb-zone arc shows the reachable area, then the thumb taps the CTA arrow inside it
          anims.push(thumb.animate([{ opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], { duration: 2800, easing: "ease" }));
          later(380, () => {
            const p = at(".ika-hero__info > img");
            if (p) tap(p, q(".ika-hero__info > img"), 0.86);
          });
          cycle = 3400;
          break;
        }
        case "new":
        case "news": {
          const track = q<HTMLElement>(`[data-mod=${beat.mod}] .ika-snap__track`);
          const p = at(`[data-mod=${beat.mod}] .ika-snap__track`, 0.78, 0.55);
          if (track && p) {
            drag(p, { x: p.x - 170, y: p.y });
            later(180, () => track.scrollTo({ left: 358, behavior: "smooth" }));
            later(2000, () => {
              drag({ x: p.x - 170, y: p.y }, p);
              later(180, () => track.scrollTo({ left: 0, behavior: "smooth" }));
            });
          }
          cycle = 4200;
          break;
        }
        case "deck": {
          const stage = q<HTMLElement>(".ika-deck__stage");
          const p = at(".ika-deck__stage", 0.42, 0.5);
          if (stage && p) {
            drag(p, { x: p.x + 150, y: p.y - 10 }, 520);
            later(420, () => stage.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })));
          }
          cycle = 2800;
          break;
        }
        default:
          return; // ideas: the strip's own auto-scroll is the demo
      }
      later(cycle, run);
    };
    // rail: start the moment the callout line lands (engine event); other layouts: fixed delay
    const land = (e: Event) => {
      if ((e as CustomEvent<number>).detail === step) run();
    };
    if (onLand) el.addEventListener("pvp:land", land);
    else later(DEMO_DELAY, run);
    return () => {
      el.removeEventListener("pvp:land", land);
      timers.forEach(clearTimeout);
      anims.forEach((a) => a.cancel());
    };
  }, [root, on, beat, step, onLand]);
}

function PlusDevice({ s }: { s: number }) {
  return (
    <div className="pv-dev pvp-dev" style={{ width: 414 * s, height: 868 * s }}>
      <IkeaHomeApp follow={false} activeModule={null} style={{ "--s": s } as CSSProperties} label="Main home 화면 (직접 조작 가능). 설명하는 영역으로 시선이 모입니다." />
      <div className="pvp-ov" style={{ top: 12 * s, left: 12 * s, width: 390 * s, height: 844 * s, borderRadius: 52 * s }} aria-hidden="true">
        <div className="pvp-hole" style={{ borderRadius: 16 * s }} />
        <div className="pvp-thumb">
          <span>Thumb Zone</span>
        </div>
        <div className="pvp-dot" style={{ width: 44 * s, height: 44 * s, margin: -22 * s }} />
      </div>
    </div>
  );
}

export function VariantAPlus({ fx, ly }: { fx: Fx; ly: Ly }) {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const s = useDeviceS();
  const [bs] = useState(() => beats(MAIN_HOME));
  const N = bs.length;
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const none = useRef<HTMLElement>(null);
  const [act, setAct] = useState(-1);

  // a / align: the block on the centre band is active (as A)
  useEffect(() => {
    if (ly === "rail") return;
    const els = refs.current.filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAct(Number((e.target as HTMLElement).dataset.b))), {
      rootMargin: "-45% 0px -45% 0px",
    });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [ly]);
  // rail: the sticky list's track progress picks the step …
  const [scrolled, setScrolled] = useState(-1);
  useSectionProgress(rail, 1000, (v, el) => {
    if (ly !== "rail") return;
    const k = el.getBoundingClientRect().top > 1 ? -1 : Math.min(N - 1, Math.floor(v * N));
    setScrolled((p) => (p === k ? p : k));
  });
  // … and the Preview stage drive (common spec, preview/SPEC.md): stage 0 = part head, stage k+1 = step k; one new
  // gesture = one stage, 1200ms Sine; the step switches at the drive start
  const [force, setForce] = useState<number | null>(null);
  const still = useReducedMotion();
  const renderLines = useRailCallouts(ly === "rail" ? root : none, rail, act, bs, s); // lines (+ device tween)
  usePreviewStage(ly === "rail" ? root : none, N + 1, still ? null : 1200, (k) => setForce(k == null ? null : k - 1), () => {
    const r = rail.current!;
    const top = Math.ceil(window.scrollY + r.getBoundingClientRect().top);
    const L = (r.offsetHeight - window.innerHeight) / N;
    const head = Math.ceil(window.scrollY + root.current!.getBoundingClientRect().top);
    return [head, ...Array.from({ length: N }, (_, k) => Math.ceil(top + k * L) + 2)];
  }, renderLines);
  if (ly === "rail" && act !== (force ?? scrolled)) setAct(force ?? scrolled);

  const beat = act >= 0 ? bs[act] : null;
  useEffect(() => {
    const el = root.current;
    if (!el || ly === "rail") return; // rail: the callout engine drives the device scroll
    if (ly === "align" && beat) return alignDevice(el, beat, act, s);
    return scrollDevice(el, beat?.mod ?? "hero", 0, DEVICE_SCROLL);
  }, [beat, act, ly, s]);
  useCallouts(ly === "rail" ? none : root, false);
  useFocusLoop(root, fx, beat, s);
  useDemo(root, fx === "demo", beat, act, ly === "rail");

  const note = (i: number) => function NoteItem(n: Beat["notes"][number]) {
    return (
      <div key={n.id} className="pv-note" data-id={n.id} data-anchor={ly === "rail" ? undefined : n.anchor} data-side="L" data-live={i === act ? "1" : "0"} data-on={i === act || undefined}>
        <NoteText n={n} />
      </div>
    );
  };

  return (
    <section className={`pv pva pvp pvp--${ly}`} ref={root} data-fx={fx} data-focus={beat?.mod} aria-labelledby="pv-h">
      <div className="pva-grid">
        <div className="pva-l">
          <header className="pva-head">
            <PartHead part={MAIN_HOME} keyed />
          </header>
          {ly === "rail" ? (
            <div className="pvp-railtrack" ref={rail} style={{ "--n": N } as CSSProperties}>
              <div className="pvp-railstick">
                <div className="pvp-mini">
                  <p className="pv-kicker">{MAIN_HOME.title}</p>
                  <p className="pvp-mini__q">{MAIN_HOME.quote}</p>
                </div>
                <div className="pvp-list">
                  {bs.map((b, i) => (
                    <div key={i} className="pvp-group" data-on={i === act || undefined}>
                      {b.notes.map(note(i))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            bs.map((b, i) => (
              <div key={i} className="pva-beat" data-b={i} data-on={i === act || undefined} ref={(e) => void (refs.current[i] = e)}>
                <div className="pvp-beat__in">{b.notes.map(note(i))}</div>
              </div>
            ))
          )}
        </div>
        <div className="pva-r">
          <div className="pva-stick">
            <PlusDevice s={s} />
          </div>
        </div>
      </div>
      {ly === "rail" ? <svg className="pvp-lines" aria-hidden="true" /> : <Lines />}
    </section>
  );
}
