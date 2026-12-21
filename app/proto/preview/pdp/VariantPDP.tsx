"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { useSectionProgress } from "../../_app/hooks";
import { usePreviewStill } from "../usePreviewStill";
import { usePreviewStage } from "../usePreviewStage";
import { PDP, PDP_COPY, type PdpCopyKey, type PdpNote } from "../preview-data";
import { NoteText, PartBody, useDeviceS } from "../refinement/PreviewVariants";
import { useRailCallouts, type Target } from "../refinement/useRailCallouts";
import PdpApp, { type PdpApi } from "./PdpApp";
import PlpApp from "../plp/PlpApp";
import "../plp/plp.css";
import "./pdp.css";

/* Section 06 · Preview — Product Detail Page. FINAL (user 2026-12-19): five stages (15–19) + guide demo + PLP → PDP
   push, quote + body = copy A (PDP_COPY.a, pq default), product info = the Figma original. Stage 01 detail is edited
   by the user in Figma.
   (Exploration notes, 2026-12-19:) Built on the FINAL Main home
   grammar and the CONFIRMED Category / PLP rules from the start (Sticky Context rail, one Live Device, one gesture =
   one stage 1200ms Sine, the line lands with the device, the demo starts on pvp:land, intro stage, BNB = 카테고리 at
   the To-Be position, hand-over → resume after 3 s, inner page scroll, PLP → PDP = tap + push on one drive).
   Comparison axes:
   grp  five = one annotation per stage (5 stages, 15 → 19), as the earlier parts;
        pair = 18 + 19 share one stage (4 stages): both point at the same accessory card on the same row in the
               original (left = the card as a group, right = the products in it), so they are read together.
   dm   use   = Live Demo of app use only (page scroll through the sections, taps on photos / products);
        guide = the same app use + structure made visible inside the app where a note is about structure:
                15 order markers 1–4 on the four groups the note names, 16 the even gaps between groups,
                17 the reviews in focus (rest 30%), 18 the card outline, 19 the products in focus (rest of the card 30%).
                One guide at a time, never over the app chrome. */

export type PdpGrp = "five" | "pair";
export type PdpDm = "use" | "guide";
/** PDP quote + body: a | b | c = the new wording options (PDP_COPY, a recommended), orig = the Figma text (= the PLP's) */
export type PdpPq = PdpCopyKey | "orig";

/* pin: a target the demo scrolls out of the visible content holds at the edge (30 %) instead of vanishing.
   15 also follows its guide: the order the note names is walked by the demo (o1 → o4), so the line moves to the group
   in focus — the margin left of each group's heading (x 8, the same column as the other dots), never across text. */
const TARGETS: Record<string, Target> = {
  d1: {
    sel: ".ikd-slot--info", // the main info block, at the bullets (Figma y 572)
    x: 8,
    fy: 0.476,
    pin: true,
    by: {
      o2: { sel: ".ikd-dhead", x: -8, fy: 0.5 }, // 제품 설명
      o3: { sel: ".ikd-rhead", x: -8, fy: 0.5 }, // 상품평
      o4: { sel: ".ikd-card--acc .ikd-card__head", x: -8, fy: 0.5 }, // 관련 상품 (the accessory card)
    },
  },
  d2: { sel: ".ikd-slot--gap", x: 8, fy: 0.5, pin: true }, // the gap at the divider 814 (Figma y 815)
  d3: { sel: ".ikd-slot--rv", x: 8, fy: 0.56, pin: true }, // the photo reviews (Figma y 1099)
  d4: { sel: ".ikd-slot--card", x: 0, fy: 0.5, pin: true }, // the accessory card's edge, at its header
  d5: { sel: ".ikd-slot--prod", x: 14, fy: 0.5, pin: true }, // the first related product
};
/** each step's device scroll = the callout engine's rest for the step (its [data-mod] marker's offsetTop − 104,
 *  clamped to the page's scroll range), measured with the engine's own rule — the demo's way home. It replaced a fixed
 *  table whose 18/19 value (1109) was 25 px above the engine's clamped rest (1134): after a hand-over the page came
 *  back 25 px off and the 18/19 lines moved (fixed at the final integration, 2026-12-19). */
function homeOf(app: HTMLElement, mod: string) {
  const sc = app.querySelector<HTMLElement>(".ika-scroll:not([hidden])");
  const m = sc?.querySelector<HTMLElement>(`[data-mod="${mod}"]`);
  return !sc || !m ? 0 : Math.min(sc.scrollHeight - sc.clientHeight, Math.max(0, m.offsetTop - 104));
}
const RESUME = 3000;
const sleep = (ms: number, alive: () => boolean) => new Promise<boolean>((r) => window.setTimeout(() => r(alive()), ms));
const sine = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

type P = { x: number; y: number };
const ease = "cubic-bezier(0.23, 1, 0.32, 1)";
const move = "cubic-bezier(0.37, 0, 0.63, 1)";
function tapAt(dot: HTMLElement, p: P, dur = 1000) {
  return dot.animate(
    [
      { opacity: 0, transform: `translate(${p.x}px, ${p.y}px) scale(1.25)` },
      { opacity: 1, transform: `translate(${p.x}px, ${p.y}px) scale(1)`, offset: 0.25 },
      { opacity: 1, transform: `translate(${p.x}px, ${p.y}px) scale(0.82)`, offset: 0.4 },
      { opacity: 1, transform: `translate(${p.x}px, ${p.y}px) scale(1)`, offset: 0.55 },
      { opacity: 0, transform: `translate(${p.x}px, ${p.y}px) scale(1)` },
    ],
    { duration: dur, easing: ease },
  );
}
function dragAt(dot: HTMLElement, a: P, b: P, dur: number) {
  return dot.animate(
    [
      { opacity: 0, transform: `translate(${a.x}px, ${a.y}px) scale(1.2)` },
      { opacity: 1, transform: `translate(${a.x}px, ${a.y}px) scale(0.9)`, offset: 0.18 },
      { opacity: 1, transform: `translate(${b.x}px, ${b.y}px) scale(0.9)`, offset: 0.8, easing: move },
      { opacity: 0, transform: `translate(${b.x}px, ${b.y}px) scale(1.1)` },
    ],
    { duration: dur / 0.62, easing: "linear" },
  );
}

type Beat = { mod: string; notes: PdpNote[] };

/** Live Demo per step (starts on pvp:land; Reduced Motion: the end state once, no loop) + hand-over (pv:user) */
function usePdpDemo(root: RefObject<HTMLElement | null>, act: number, bs: Beat[], dm: PdpDm, api: RefObject<PdpApi | null>, still: boolean) {
  useEffect(() => {
    const el = root.current;
    const dev = el?.querySelector<HTMLElement>(".pvp-dev");
    const app = dev?.querySelector<HTMLElement>(".ikd");
    const dot = dev?.querySelector<HTMLElement>(".pvp-dot");
    const ov = dev?.querySelector<HTMLElement>(".pvp-ov");
    if (!el || !app) return;
    const g = (v: string | null) => (v ? app.setAttribute("data-g", v) : app.removeAttribute("data-g"));
    // data-demo = the demo owns the page scroll (the callout engine pins a target it scrolls away); off on hand-over
    const own = (on: boolean) => app.toggleAttribute("data-demo", on);
    const api0 = api.current;
    g(null);
    own(false);
    if (act < 0) return;
    const b = bs[act];
    const ids = b.notes.map((n) => n.id).join("+"); // d1 · d2 · d3 · d4 · d5 · d4+d5
    const home = homeOf(app, b.mod);
    let alive = true;
    let gen = 0;
    let paused = false;
    let timer = 0;
    const anims: Animation[] = [];
    const at = (sel: string, fx = 0.5, fy = 0.5): P | null => {
      const r = dev?.querySelector<HTMLElement>(sel)?.getBoundingClientRect();
      const o = ov?.getBoundingClientRect();
      return r && o ? { x: r.left - o.left + r.width * fx, y: r.top - o.top + r.height * fy } : null;
    };
    const k = () => (ov ? ov.getBoundingClientRect().width / 390 : 1); // device scale
    const press = (sel: string) => dev?.querySelector<HTMLElement>(sel)?.animate([{ transform: "scale(1)" }, { transform: "scale(0.97)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 420, delay: 180, easing: ease });
    const tap = (sel: string, dur = 1000) => {
      const p = at(sel);
      if (dot && p) anims.push(tapAt(dot, p, dur));
      press(sel);
    };
    // a page scroll by the visitor's thumb: the dot drags up (content moves down the page) on the device's centre line
    const swipe = async (a: PdpApi, y: number, dur: number) => {
      const s = k();
      const up = y > a.y();
      if (dot) anims.push(dragAt(dot, { x: 300 * s, y: (up ? 560 : 300) * s }, { x: 300 * s, y: (up ? 300 : 560) * s }, 620));
      await sleep(110, () => true);
      await a.vs(y, dur);
    };
    const run = async (back = false) => {
      const a = api.current;
      if (!a || !dot) return;
      const my = ++gen;
      const ok = () => alive && !paused && my === gen;
      if (still) {
        if (dm === "guide") g(ids === "d1" ? "o4" : ids === "d2" ? "gaps" : ids === "d3" ? "rv" : ids === "d4" ? "card" : ids === "d5" ? "prod" : "pair");
        return;
      }
      own(true); // Reduced Motion never scrolls the page: no data-demo there
      if (back) {
        g(null);
        await a.vs(home, 760);
        if (!(await sleep(400, ok))) return;
      }
      if (ids === "d1") {
        // 15: the page runs through the order the note names — main info → 제품 설명 → 상품평 → 관련상품 — and back
        const stops: [number, string][] = [
          [0, "o1"],
          [728, "o2"],
          [877, "o3"],
          [a.max(), "o4"],
        ];
        let first = true;
        while (ok()) {
          for (const [y, o] of stops) {
            if (a.y() !== y && y > 0) await swipe(a, y, 900);
            if (!ok()) return;
            if (dm === "guide") g(o);
            // the demo starts on land: use mode moves at once, guide mode shows marker 1 at once
            if (!(await sleep(y === 0 ? (first && dm === "use" ? 0 : 900) : 1300, ok))) return;
            first = false;
          }
          g(null);
          await swipe(a, 0, 1100);
          if (!(await sleep(700, ok))) return;
        }
      } else if (ids === "d2") {
        // 16: guide = the even gaps between the groups; use = the page passes through them at an even pace
        while (ok()) {
          if (dm === "guide") {
            g("gaps");
            if (!(await sleep(2800, ok))) return;
            g(null);
            if (!(await sleep(900, ok))) return;
          } else {
            await swipe(a, home + 300, 1400);
            if (!(await sleep(900, ok))) return;
            await swipe(a, home, 1400);
            if (!(await sleep(1200, ok))) return;
          }
        }
      } else if (ids === "d3") {
        // 17: the photo reviews are tapped one by one (guide: the reviews in focus, the rest of the page at 30%)
        if (dm === "guide") g("rv");
        if (!(await sleep(dm === "guide" ? 500 : 0, ok))) return;
        while (ok()) {
          for (const n of [1, 2, 3]) {
            tap(`.ikd-rv__img:nth-child(${n})`);
            if (!(await sleep(1300, ok))) return;
          }
          if (!(await sleep(700, ok))) return;
        }
      } else if (ids === "d4") {
        // 18: guide = the card outline; use = the page crosses from the flat list into the card and back
        while (ok()) {
          if (dm === "guide") {
            g("card");
            if (!(await sleep(2600, ok))) return;
            g(null);
            if (!(await sleep(800, ok))) return;
          } else {
            await swipe(a, home - 220, 1000);
            if (!(await sleep(900, ok))) return;
            await swipe(a, home, 1000);
            if (!(await sleep(1400, ok))) return;
          }
        }
      } else {
        // 19 (and 18 + 19): the related products are tapped (guide: outline / products in focus first)
        if (dm === "guide") g(ids === "d5" ? "prod" : "pair");
        if (!(await sleep(dm === "guide" ? 600 : 0, ok))) return;
        while (ok()) {
          tap(".ikd-acc__item:nth-child(1)");
          if (!(await sleep(1400, ok))) return;
          if (ids !== "d5" || dm !== "guide") {
            tap(".ikd-acc__item:nth-child(2)");
            if (!(await sleep(1400, ok))) return;
          }
          if (!(await sleep(600, ok))) return;
        }
      }
    };
    const land = (e: Event) => {
      if ((e as CustomEvent<number>).detail === act && !paused) void run();
    };
    const user = () => {
      if (still) return;
      paused = true;
      // direct manipulation clears the guide (dim / outline / order marks) so it never stands in the visitor's way;
      // the resumed pass sets it again at its own beat (user decision 2026-12-19)
      g(null);
      own(false);
      gen++;
      anims.forEach((x) => x.cancel());
      anims.length = 0;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        paused = false;
        if (alive) void run(true);
      }, RESUME);
    };
    /* PDP → Payment hand-off (Payment exploration 2026-12-19; VariantPAY dispatches pv:handoff on this section at the
       start of the 19 → Payment drive): the demo stops, the page holds where the step put it (the engine's rest for
       d-acc = its marker − 104, clamped to the page end — the position the inert PDP screen under the Payment push
       shows) and the fixed 구매하기 bar is tapped. Going back resumes the demo. Without a Payment part after it,
       nothing changes. */
    const handoff = async (e: Event) => {
      const go = (e as CustomEvent<{ go: boolean }>).detail?.go;
      const a = api.current;
      if (!a || act !== bs.length - 1) return;
      if (!go) {
        paused = false;
        void run(true);
        return;
      }
      paused = true;
      gen++;
      clearTimeout(timer);
      anims.forEach((x) => x.cancel());
      anims.length = 0;
      g(null);
      own(false);
      a.stop();
      if (still) return;
      tap(".ikd-buy__cta", 700);
    };
    el.addEventListener("pvp:land", land);
    el.addEventListener("pv:handoff", handoff);
    dev?.addEventListener("pv:user", user);
    return () => {
      alive = false;
      clearTimeout(timer);
      own(false);
      el.removeEventListener("pv:handoff", handoff);
      el.removeEventListener("pvp:land", land);
      dev?.removeEventListener("pv:user", user);
      anims.forEach((x) => x.cancel());
      api0?.stop();
    };
  }, [root, act, bs, dm, api, still]);
}

function Overlay({ s }: { s: number }) {
  return (
    <div className="pvp-ov" style={{ top: 12 * s, left: 12 * s, width: 390 * s, height: 844 * s, borderRadius: 52 * s }} aria-hidden="true">
      <div className="pvp-dot" style={{ width: 44 * s, height: 44 * s, margin: -22 * s }} />
    </div>
  );
}

export function VariantPDP({ grp, dm, pq = "a" }: { grp: PdpGrp; dm: PdpDm; pq?: PdpPq }) {
  const copy = pq === "orig" ? null : PDP_COPY[pq];
  const quote = copy ? copy.quote : PDP.quote;
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const s = useDeviceS();
  const [bs] = useState<Beat[]>(() => {
    const out: Beat[] = [];
    for (const n of PDP.notes) {
      const last = out[out.length - 1];
      if (grp === "pair" && last && last.mod === n.mod) last.notes.push(n);
      else out.push({ mod: n.mod, notes: [n] });
    }
    return out;
  });
  const N = bs.length;
  const { still, flat } = usePreviewStill(); // ≤ 900 px: static column, no stage state (see usePreviewStill)
  const api = useRef<PdpApi | null>(null);

  // the previous part (PLP) on the same page: its last stage is this part's stage 0 (the bridge)
  const prevLast = () => {
    const prev = root.current?.previousElementSibling as HTMLElement | null;
    const t = prev?.querySelector<HTMLElement>(".pvp-railtrack");
    if (!t) return null;
    const n = Number(getComputedStyle(t).getPropertyValue("--n")) || 1;
    const top = Math.ceil(window.scrollY + t.getBoundingClientRect().top);
    const L = (t.offsetHeight - window.innerHeight) / n;
    return Math.ceil(top + (n - 1) * L) + 2;
  };
  const [bridge, setBridge] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setBridge(prevLast() != null));
    return () => cancelAnimationFrame(id);
  }, []);
  const off = (bridge ? 1 : 0) + 1; // intro stage always
  const stops = () => {
    const r = rail.current!;
    const top = Math.ceil(window.scrollY + r.getBoundingClientRect().top);
    const L = (r.offsetHeight - window.innerHeight) / N;
    const head = Math.ceil(window.scrollY + root.current!.getBoundingClientRect().top);
    const st = Array.from({ length: N }, (_, k) => Math.ceil(top + k * L) + 2);
    return [...(bridge ? [prevLast() ?? head] : []), head, ...st];
  };

  /* PLP → PDP hand-off: at the drive start the PLP device taps the SLATTUM card (VariantPLP listens for pv:handoff);
     going back resumes the PLP demo */
  const handed = useRef(false);
  const handOff = (go: boolean) => {
    if (handed.current === go) return;
    handed.current = go;
    root.current?.previousElementSibling?.dispatchEvent(new CustomEvent("pv:handoff", { detail: { go } }));
  };

  /* push entry (the confirmed P6 rule): the PDP page slides in over the PLP screen, linked to the scroll between
     stage 0 (PLP 14) and the PDP head — the drive's Sine carries it, a hand scroll scrubs it, reverse runs it back */
  const pushRef = useRef<() => void>(() => {});
  useEffect(() => {
    const app = root.current?.querySelector<HTMLElement>(".ikd");
    if (!app) return;
    if (!bridge || still) {
      app.style.setProperty("--push", "1");
      app.setAttribute("data-pushed", "");
      pushRef.current = () => {};
      return;
    }
    const upd = () => {
      const st = stops();
      const u = clamp01((window.scrollY - st[0]) / Math.max(1, st[1] - st[0]));
      const p = sine(clamp01((u - 0.35) / 0.6));
      app.style.setProperty("--push", p.toFixed(4));
      app.toggleAttribute("data-pushed", p >= 0.9999);
    };
    pushRef.current = upd;
    upd();
    window.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    return () => {
      window.removeEventListener("scroll", upd);
      window.removeEventListener("resize", upd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bridge, still]);

  const [scrolled, setScrolled] = useState(-1);
  useSectionProgress(rail, 1000, (v, el) => {
    const k = el.getBoundingClientRect().top > 1 ? -1 : Math.min(N - 1, Math.floor(v * N));
    setScrolled((p) => (p === k ? p : k));
  });
  const [force, setForce] = useState<number | null>(null);
  const [act, setAct] = useState(-1);
  const renderLines = useRailCallouts(root, rail, flat ? -1 : act, bs, s, { targets: TARGETS });
  usePreviewStage(
    root,
    N + off,
    still ? null : 1200,
    (k) => {
      if (k == null) return setForce(null);
      if (bridge) {
        const st = stops();
        if (k === 1 && window.scrollY < st[1] - 2) handOff(true);
        if (k === 0) handOff(false);
      }
      setForce(Math.max(-1, k - off));
    },
    stops,
    () => {
      renderLines();
      pushRef.current();
    },
  );
  if (act !== (force ?? scrolled)) setAct(force ?? scrolled);
  useEffect(() => {
    if (act >= 0 || force != null) return;
    const id = window.setTimeout(() => {
      const r = root.current?.getBoundingClientRect();
      if (r && r.top > window.innerHeight * 0.6) handOff(false);
    }, 300);
    return () => clearTimeout(id);
  });

  // step entry: a running page tween stops (the engine moves the device to the step's section)
  useEffect(() => {
    api.current?.stop();
  }, [act]);
  usePdpDemo(root, flat ? -1 : act, bs, dm, api, still);

  const note = (i: number) =>
    function NoteItem(n: PdpNote) {
      return (
        <div key={n.id} className="pv-note" data-id={n.id} data-side="L" data-live={i === act ? "1" : "0"} data-on={i === act || undefined}>
          <NoteText n={{ ...n, anchor: "", mod: "hero" }} />
        </div>
      );
    };

  return (
    <section className={`pv pva pvp pvp--rail pvd pvd--${grp}`} ref={root} data-fx="demo" data-flat={flat || undefined} aria-labelledby="pvd-h">
      <div className="pva-grid">
        <div className="pva-l">
          <header className="pva-head">
            <p className="pv-kicker">{PDP.title}</p>
            <h3 className="pv-heading" id="pvd-h">
              {quote}
            </h3>
            {/* the new wording in the adopted Key Echo grammar; orig = the Figma text (the PLP's word for word) */}
            <PartBody body={PDP.body} intro={{ lead: "", detail: [] }} intro2={copy?.intro2} ph={copy ? "key" : "orig"} pre />
          </header>
          <div className="pvp-railtrack" ref={rail} style={{ "--n": N } as CSSProperties}>
            <div className="pvp-railstick">
              <div className="pvp-mini">
                <p className="pv-kicker">{PDP.title}</p>
                <p className="pvp-mini__q">{quote}</p>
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
        </div>
        <div className="pva-r">
          <div className="pva-stick">
            <div className="pv-dev pvp-dev pvd-dev" style={{ width: 414 * s, height: 868 * s }}>
              <PdpApp
                apiRef={api}
                reduced={still}
                guide={dm === "guide"}
                from={bridge && !still ? <PlpApp reduced label="Product Listing Page 화면 (전환 중)" /> : undefined}
                style={{ "--s": s } as CSSProperties}
                label="Product Detail Page 화면 (직접 조작 가능)"
              />
              <Overlay s={s} />
            </div>
          </div>
        </div>
      </div>
      <svg className="pvp-lines" aria-hidden="true" />
    </section>
  );
}
