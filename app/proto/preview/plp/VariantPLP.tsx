"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { useSectionProgress } from "../../_app/hooks";
import { usePreviewStill } from "../usePreviewStill";
import { usePreviewStage } from "../usePreviewStage";
import { PLP, type PlpNote } from "../preview-data";
import { NoteText, PartBody, useDeviceS, type PartPh } from "../refinement/PreviewVariants";
import { useRailCallouts, type Target } from "../refinement/useRailCallouts";
import PlpApp, { type PlpApi } from "./PlpApp";
import CategoryApp, { type CatApi } from "../category/CategoryApp";
import "../category/category.css";
import "./plp.css";

/* Section 06 · Preview — Product Listing Page (exploration 2026-12-18; NOT adopted). Built on the FINAL Main home
   grammar and the CONFIRMED Category (Sticky Context rail, one Live Device, one gesture = one stage 1200ms Sine, the
   line lands with the device, the demo starts on pvp:land, intro stage, BNB = 카테고리).
   Comparison axes:
   ly   rail  = the baseline: the device alone, lists clipped by the screen as on a phone;
        bleed = the original's own presentation (60:222 / 60:425 overflow the phone): both horizontal lists continue
                outside the device on the right at 30%, mirroring the live scroll, so the list structure and the
                repeated card sequence are visible beyond the screen.
   dm   use   = Live Demo of app use only (swipes, taps);
        guide = the same app use + structure made visible inside the app where a note is about structure rather than
                an interaction: 13 three row guides that every card passes through, 14 the reading order
                image → price → details on one card (the rest at 30%).
   pin  tap   = Category 03 → PLP head is one 1200ms drive; at its start the Category device opens 침대/매트리스 and
                taps 「침대」 (the real path), the PLP device arrives already on the 침대 list;
        push  = the same tap, and the arriving device itself shows the navigation: the PLP page slides in over the
                Category screen, scroll-linked to the same drive (no extra time). */

export type PlpLy = "rail" | "bleed";
export type PlpDm = "use" | "guide";
export type PlpIn = "tap" | "push";

const TARGETS: Record<string, Target> = {
  p1: { sel: ".ikp-slot--sub", x: 14, fy: 0.5 }, // the product photo inside the first subcategory icon
  p2: { sel: ".ikp-slot--info", x: 6, fy: 0.5 }, // the first card's info column, in the margin left of its centred text (x 22 put the dot on the text)
  p3: { sel: ".ikp-slot--card", x: 22, fy: 0.5 }, // the first card, entered at its image
};
/** ms without direct input before the Live Demo takes over again (same as Category) */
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

/** Live Demo per step (starts on pvp:land; Reduced Motion: the end state once, no loop) + hand-over (pv:user) */
function usePlpDemo(root: RefObject<HTMLElement | null>, act: number, dm: PlpDm, api: RefObject<PlpApi | null>, still: boolean) {
  useEffect(() => {
    const el = root.current;
    const dev = el?.querySelector<HTMLElement>(".pvp-dev");
    const app = dev?.querySelector<HTMLElement>(".ikp");
    const dot = dev?.querySelector<HTMLElement>(".pvp-dot");
    const ov = dev?.querySelector<HTMLElement>(".pvp-ov");
    if (!el || !app) return;
    const g = (v: string | null) => (v ? app.setAttribute("data-g", v) : app.removeAttribute("data-g"));
    const api0 = api.current;
    g(null);
    if (act < 0) return;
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
    const press = (sel: string) => dev?.querySelector<HTMLElement>(sel)?.animate([{ transform: "scale(1)" }, { transform: "scale(0.97)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 420, delay: 180, easing: ease });
    const run = async (home = false) => {
      const a = api.current;
      if (!a || !dot) return;
      const my = ++gen;
      const ok = () => alive && !paused && my === gen;
      if (still) {
        if (dm === "guide") g(act === 1 ? "rows" : act === 2 ? "o3" : null);
        return;
      }
      if (home) {
        if (act !== 1) g(null); // 13 keeps its row guides through a hand-over
        await Promise.all([a.hs("sub", 0, 760), a.hs("best", 0, 760), a.vs(0, 760)]);
        if (!(await sleep(400, ok))) return;
      }
      if (act === 0) {
        // 12: the strip swipes through its real product photos and returns
        while (ok()) {
          const q = at(".ikp-slot--sub", 0.5, 0.5);
          if (q) anims.push(dragAt(dot, { x: q.x + 250, y: q.y }, { x: q.x + 30, y: q.y }, 700));
          if (!(await sleep(110, ok))) return;
          await a.hs("sub", 3, 760);
          if (!(await sleep(1100, ok))) return;
          if (q) anims.push(dragAt(dot, { x: q.x + 30, y: q.y }, { x: q.x + 280, y: q.y }, 700));
          if (!(await sleep(110, ok))) return;
          await a.hs("sub", 0, 760);
          if (!(await sleep(1400, ok))) return;
        }
      } else if (act === 1) {
        // 13: the cards pass one by one; in guide mode through three fixed row guides (name · details · price)
        if (dm === "guide") g("rows");
        if (!(await sleep(dm === "guide" ? 700 : 0, ok))) return; // guide: the bands draw first (420 + 160ms)
        while (ok()) {
          const q = at(".ikp-slot--card", 1, 0.5);
          if (q) anims.push(dragAt(dot, { x: q.x + 150, y: q.y }, { x: q.x - 40, y: q.y }, 700));
          if (!(await sleep(110, ok))) return;
          await a.hs("best", 1, 900);
          if (!(await sleep(1300, ok))) return;
          if (q) anims.push(dragAt(dot, { x: q.x - 40, y: q.y }, { x: q.x + 150, y: q.y }, 700));
          if (!(await sleep(110, ok))) return;
          await a.hs("best", 0, 900);
          if (!(await sleep(1500, ok))) return;
        }
      } else if (act === 2) {
        if (dm === "guide") {
          // 14: the reading order on one card — image, then price, then the details (cumulative), the rest at 30%
          while (ok()) {
            for (const [v, ms] of [["o1", 1100], ["o2", 1100], ["o3", 1700], [null, 700]] as const) {
              g(v);
              if (!(await sleep(ms, ok))) return;
            }
          }
        } else {
          // 14 (use): each card is one tappable unit — tap the first, browse, tap the next
          while (ok()) {
            const p = at(".ikp-slot--card", 0.5, 0.5);
            if (p) anims.push(tapAt(dot, p));
            press(".ikp-best .ikp-card:nth-child(1)");
            if (!(await sleep(1500, ok))) return;
            await a.hs("best", 1, 900);
            const p2 = at(".ikp-best .ikp-card:nth-child(2) .ikp-card__img", 0.5, 0.5);
            if (!(await sleep(300, ok))) return;
            if (p2) anims.push(tapAt(dot, p2));
            press(".ikp-best .ikp-card:nth-child(2)");
            if (!(await sleep(1500, ok))) return;
            await a.hs("best", 0, 900);
            if (!(await sleep(900, ok))) return;
          }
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
      gen++;
      anims.forEach((x) => x.cancel());
      anims.length = 0;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        paused = false;
        if (alive) void run(true);
      }, RESUME);
    };
    /* PLP → PDP hand-off (exploration 2026-12-19, VariantPDP dispatches pv:handoff on this section at the start of the
       14 → PDP drive): the demo stops, the page and the best-seller list return to their start, and the SLATTUM card is
       tapped — the card whose image, details and price (₩139,900) are the PDP's (the PDP title reads IDANÄS in the
       original: see latest-result.md). Going back resumes the demo from there. */
    const handoff = async (e: Event) => {
      const go = (e as CustomEvent<{ go: boolean }>).detail?.go;
      const a = api.current;
      if (!a || act !== 2) return;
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
      await Promise.all([a.hs("best", 0, still ? 0 : 200), a.vs(0, still ? 0 : 200)]);
      if (still) return;
      const sel = ".ikp-best .ikp-card:nth-child(2)";
      const p = at(`${sel} .ikp-card__img`, 0.5, 0.5);
      if (dot && p) anims.push(tapAt(dot, p, 700));
      press(sel);
    };
    el.addEventListener("pvp:land", land);
    el.addEventListener("pv:handoff", handoff);
    dev?.addEventListener("pv:user", user);
    return () => {
      alive = false;
      clearTimeout(timer);
      el.removeEventListener("pv:handoff", handoff);
      el.removeEventListener("pvp:land", land);
      dev?.removeEventListener("pv:user", user);
      anims.forEach((x) => x.cancel());
      api0?.stop();
    };
  }, [root, act, dm, api, still]);
}

/** push entry: the Category screen the PLP is pushed over — a live, inert CategoryApp in the hand-off end state
 *  (제품 tab, 침대/매트리스 opened into its card, BNB 카테고리), the same state the Category device reaches at the drive
 *  start (VariantCategory pv:handoff). Replaces the PNG capture of 2026-12-18, so it never goes stale. */
function CategoryFrom() {
  const api = useRef<CatApi | null>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void api.current?.expand(0, 0);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return <CategoryApp tab="prod" fixedTab apiRef={api} reduced label="Category 화면 (전환 중)" />;
}

function Overlay({ s }: { s: number }) {
  return (
    <div className="pvp-ov" style={{ top: 12 * s, left: 12 * s, width: 390 * s, height: 844 * s, borderRadius: 52 * s }} aria-hidden="true">
      <div className="pvp-dot" style={{ width: 44 * s, height: 44 * s, margin: -22 * s }} />
    </div>
  );
}

export function VariantPLP({ ly, dm, pin, ph = "key" }: { ly: PlpLy; dm: PlpDm; pin: PlpIn; ph?: PartPh }) {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const s = useDeviceS();
  const [bs] = useState(() => PLP.notes.map((n) => ({ mod: n.mod as string, notes: [n] })));
  const N = bs.length;
  const { still, flat } = usePreviewStill(); // ≤ 900 px: static column, no stage state (see usePreviewStill)
  const api = useRef<PlpApi | null>(null);

  // the previous part (Category) on the same page: its last stage is this part's stage 0 (the bridge)
  const prevLast = () => {
    const prev = root.current?.previousElementSibling as HTMLElement | null;
    const t = prev?.querySelector<HTMLElement>(".pvp-railtrack");
    if (!t) return null;
    const n = Number(getComputedStyle(t).getPropertyValue("--n")) || 1;
    const top = Math.ceil(window.scrollY + t.getBoundingClientRect().top);
    const L = (t.offsetHeight - window.innerHeight) / n;
    return Math.ceil(top + (n - 1) * L) + 2; // = the previous part's own last stop
  };
  const [bridge, setBridge] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setBridge(prevLast() != null));
    return () => cancelAnimationFrame(id);
  }, []);
  const off = (bridge ? 1 : 0) + 1; // stage index of step 01 (intro stage always: the confirmed Category rule)
  const stops = () => {
    const r = rail.current!;
    const top = Math.ceil(window.scrollY + r.getBoundingClientRect().top);
    const L = (r.offsetHeight - window.innerHeight) / N;
    const head = Math.ceil(window.scrollY + root.current!.getBoundingClientRect().top);
    const st = Array.from({ length: N }, (_, k) => Math.ceil(top + k * L) + 2);
    return [...(bridge ? [prevLast() ?? head] : []), head, ...st];
  };

  /* Category → PLP hand-off: at the drive start the Category device opens 침대/매트리스 and taps 「침대」
     (VariantCategory listens for pv:handoff); going back restores it */
  const handed = useRef(false);
  const handOff = (go: boolean) => {
    if (handed.current === go) return;
    handed.current = go;
    root.current?.previousElementSibling?.dispatchEvent(new CustomEvent("pv:handoff", { detail: { go } }));
  };

  /* push entry: the PLP page slides in over the Category screen, linked to the scroll between stage 0 (Category 03)
     and the PLP head — the drive's Sine carries it, a hand scroll scrubs it, reverse runs it back */
  const pushRef = useRef<() => void>(() => {});
  useEffect(() => {
    const app = root.current?.querySelector<HTMLElement>(".ikp");
    if (!app) return;
    if (pin !== "push" || !bridge || still) {
      app.style.setProperty("--push", "1");
      pushRef.current = () => {};
      return;
    }
    const upd = () => {
      const st = stops();
      const u = clamp01((window.scrollY - st[0]) / Math.max(1, st[1] - st[0]));
      const p = sine(clamp01((u - 0.35) / 0.6));
      app.style.setProperty("--push", p.toFixed(4));
      app.toggleAttribute("data-pushed", p >= 0.9999); // the Category layer under the page is no longer painted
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
  }, [pin, bridge, still]);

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
  // scrolled back above this part by hand: the Category screen is restored
  useEffect(() => {
    if (act >= 0 || force != null) return;
    const id = window.setTimeout(() => {
      const r = root.current?.getBoundingClientRect();
      if (r && r.top > window.innerHeight * 0.6) handOff(false);
    }, 300);
    return () => clearTimeout(id);
  });

  // step entry state (runs at the step switch = drive start, inside the 760ms step tween)
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    a.stop();
    void a.hs("sub", 0, still ? 0 : 760);
    void a.hs("best", 0, still ? 0 : 760);
  }, [act, still]);
  usePlpDemo(root, flat ? -1 : act, dm, api, still);

  const note = (i: number) =>
    function NoteItem(n: PlpNote) {
      return (
        <div key={n.id} className="pv-note" data-id={n.id} data-side="L" data-live={i === act ? "1" : "0"} data-on={i === act || undefined}>
          <NoteText n={{ ...n, anchor: "", mod: "hero" }} />
        </div>
      );
    };

  return (
    <section className={`pv pva pvp pvp--rail pvl pvl--${ly}`} ref={root} data-fx="demo" data-flat={flat || undefined} aria-labelledby="pvl-h">
      <div className="pva-grid">
        <div className="pva-l">
          <header className="pva-head">
            <p className="pv-kicker">{PLP.title}</p>
            <h3 className="pv-heading" id="pvl-h">
              {PLP.quote}
            </h3>
            <PartBody body={PLP.body} intro={PLP.intro} intro2={PLP.intro2} ph={ph} pre />
          </header>
          <div className="pvp-railtrack" ref={rail} style={{ "--n": N } as CSSProperties}>
            <div className="pvp-railstick">
              <div className="pvp-mini">
                <p className="pv-kicker">{PLP.title}</p>
                <p className="pvp-mini__q">{PLP.quote}</p>
              </div>
              <div className="pvp-list">
                {bs.map((b, i) => (
                  <div key={i} className="pvp-group" data-on={i === act || undefined}>
                    {(b.notes as PlpNote[]).map(note(i))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="pva-r">
          <div className="pva-stick">
            <div className="pv-dev pvp-dev pvl-dev" style={{ width: 414 * s, height: 868 * s }}>
              <PlpApp
                apiRef={api}
                reduced={still}
                bleed={ly === "bleed"}
                guide={dm === "guide"}
                from={pin === "push" && bridge && !still ? <CategoryFrom /> : undefined}
                style={{ "--s": s } as CSSProperties}
                label="Product Listing Page 화면 (직접 조작 가능)"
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
