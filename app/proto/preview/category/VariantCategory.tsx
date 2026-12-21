"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { useSectionProgress } from "../../_app/hooks";
import { usePreviewStill } from "../usePreviewStill";
import { usePreviewStage } from "../usePreviewStage";
import { CATEGORY, type CatNote } from "../preview-data";
import { NoteText, PartBody, useDeviceS, type PartPh } from "../refinement/PreviewVariants";
import { useRailCallouts, type Target } from "../refinement/useRailCallouts";
import CategoryApp, { type CatApi, type CatTab } from "./CategoryApp";
import "./category.css";

/* Section 06 · Preview — Category Page (exploration 2026-12-18; NOT adopted). Built on the FINAL Main home grammar
   (A+ Live Demo + Sticky Context, preview/SPEC.md P1–P3): one Live Device, all notes in the sticky rail (active 100% /
   others 30%), one gesture = one stage (1200ms Sine), the line lands with the device, the demo starts on pvp:land.
   Comparison axes:
   ly    tab  = one device; the two original screens are the 제품 / 공간별 쇼핑 tabs of the same screen, so the switch
                happens inside the app (01 → 02).
         pair = the original arrangement: two devices (제품 · 공간별 쇼핑); the explained one comes to the front, the
                other waits behind (scale .86, 45%); the swap runs on the step tween (760ms Sine) and the line rides it.
   tr    slide = the tab content pages horizontally with the underline (760ms Sine, = the step tween);
         fade  = crossfade + 8px rise, underline 420ms.
   entry intro  = a part head stage (title / quote / body) before 01, as Main home;
         direct = no head stage: the next gesture after Main home 08 lands on 01; the part text sits in the rail.
   Main home → Category (both entries): the last Main home stage and the first Category stage are one 1200ms drive; at
   its start the Main home device taps its own 카테고리 tab (BNB), the Category device arrives already on that tab. */

export type CatLy = "tab" | "pair";
export type CatTr = "slide" | "fade";
export type CatIn = "intro" | "direct";

const TARGETS: Record<string, Target> = {
  c1: { sel: ".ikc-slot--prod", x: 14, fy: 0.5, fixed: true }, // the wheel line (침대/매트리스 → its card)
  c2: { sel: ".ikc-slot--list", x: 10, fy: 0.5, fixed: true }, // one repeated card (어린이 IKEA, above the line)
  c3: { sel: ".ikc-slot--icon", x: 30, fy: 0.5, fixed: true }, // the product image of the pill on the line (user, 2026-12-18)
};
const sleep = (ms: number, alive: () => boolean) => new Promise<boolean>((r) => window.setTimeout(() => r(alive()), ms));

type P = { x: number; y: number };
function Overlay({ s }: { s: number }) {
  return (
    <div className="pvp-ov" style={{ top: 12 * s, left: 12 * s, width: 390 * s, height: 844 * s, borderRadius: 52 * s }} aria-hidden="true">
      <div className="pvp-dot" style={{ width: 44 * s, height: 44 * s, margin: -22 * s }} />
    </div>
  );
}

const ease = "cubic-bezier(0.23, 1, 0.32, 1)";
const move = "cubic-bezier(0.37, 0, 0.63, 1)";
function tapAt(dot: HTMLElement, p: P, dur = 1100) {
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

/** Live Demo per step (starts on the engine's pvp:land; Reduced Motion: the end state once, no loop) */
type Apis = { S: RefObject<CatApi | null>; L: RefObject<CatApi | null>; R: RefObject<CatApi | null> };
/** the device (and its app API) a step explains */
// step → device/tab: 01 제품 (09) · 02 제품 (10 = the product-tab images) · 03 공간별 쇼핑 (11 = the room cards).
// Order changed by the user 2026-12-19 (was 제품 · 공간별 쇼핑 · 제품): product shopping first, then room shopping.
const ROOM_STEP = 2;
/** ms without direct input before the Live Demo takes over again (hand-over, 2026-12-18) */
const RESUME = 3000;
const devId = (ly: CatLy, k: number) => (ly === "pair" ? (k === ROOM_STEP ? "R" : "L") : "S");
function useCatDemo(root: RefObject<HTMLElement | null>, act: number, ly: CatLy, apis: Apis, still: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || act < 0) return;
    let alive = true;
    const anims: Animation[] = [];
    const a = apis[devId(ly, act)].current;
    const dev = el.querySelector<HTMLElement>(`.pvp-dev[data-dev="${devId(ly, act)}"]`);
    const dot = dev?.querySelector<HTMLElement>(".pvp-dot");
    const ov = dev?.querySelector<HTMLElement>(".pvp-ov");
    const at = (sel: string, fx = 0.5, fy = 0.5): P | null => {
      const r = dev?.querySelector<HTMLElement>(sel)?.getBoundingClientRect();
      const o = ov?.getBoundingClientRect();
      return r && o ? { x: r.left - o.left + r.width * fx, y: r.top - o.top + r.height * fy } : null;
    };
    /* hand-over (fix 2026-12-18): a direct input in the device (`ikc:user` from CategoryApp) ends the running loop
       at once (gen) and cancels the dot; after RESUME ms without input the loop starts again — first a Sine move
       back to the step's home state FROM where the visitor left the app (no jump), then the demo from its start. */
    let gen = 0;
    let paused = false;
    let timer = 0;
    const ok = () => alive && !paused;
    const run = async (home = false) => {
      if (!a || !dot) return;
      const g = ++gen;
      const okG = () => ok() && g === gen;
      if (still) {
        if (act === 0) await a.expand();
        return;
      }
      if (home) {
        if (act === ROOM_STEP) {
          if (a.roomAt() !== 3) await a.room(3, 760);
        } else {
          if (a.open()) await a.collapse();
          if (a.prodAt() !== "bed") await a.center("bed", 760);
        }
        if (!(await sleep(400, okG))) return;
      }
      await loop(okG);
    };
    const loop = async (ok: () => boolean) => {
      if (!a || !dot) return;
      if (act === 0) {
        // 01: 침대/매트리스 on the line → tap → its subcategory card (design 02) → back → the wheel moves on and returns
        while (ok()) {
          const p = at(".ikc-slot--prod", 0.62);
          if (p) anims.push(tapAt(dot, p));
          if (!(await sleep(300, ok))) return;
          await a.expand();
          if (!(await sleep(2800, ok))) return;
          const t = at(".ikc-pill[data-open] .ikc-pill__btn", 0.5);
          if (t) anims.push(tapAt(dot, t, 900));
          if (!(await sleep(260, ok))) return;
          await a.collapse();
          if (!(await sleep(500, ok))) return;
          const q = at(".ikc-slot--prod", 0.5, 0.5);
          if (q) anims.push(dragAt(dot, { x: q.x, y: q.y + 120 }, { x: q.x, y: q.y - 30 }, 700));
          if (!(await sleep(110, ok))) return;
          await a.center("sofa", 700);
          if (!(await sleep(700, ok))) return;
          if (q) anims.push(dragAt(dot, { x: q.x, y: q.y - 30 }, { x: q.x, y: q.y + 120 }, 700));
          if (!(await sleep(110, ok))) return;
          await a.center("bed", 700);
          if (!(await sleep(900, ok))) return;
        }
      } else if (act === 1) {
        // 02 (10): the wheel turns slowly, each category on the line shows its own product photo (the dot stays on it)
        const q = at(".ikc-slot--prod", 0.5, 0.5);
        const seq: [string, number][] = [["outdoor", -1], ["sofa", -1], ["outdoor", 1], ["bed", 1]];
        while (ok()) {
          for (const [key, dir] of seq) {
            if (q) anims.push(dragAt(dot, { x: q.x, y: q.y + 60 * -dir }, { x: q.x, y: q.y + 20 * dir }, 600));
            if (!(await sleep(110, ok))) return;
            await a.center(key, 600);
            if (!(await sleep(1300, ok))) return;
          }
        }
      } else if (act === 2) {
        // 03 (11): the same card unit repeats as the list scrolls (어린이 IKEA ↔ 베란다/야외공간 around 거실)
        while (ok()) {
          const q = at(".ikc-slot--room", 0.5, 0.5);
          if (q) anims.push(dragAt(dot, { x: q.x, y: q.y - 40 }, { x: q.x, y: q.y + 110 }, 700));
          if (!(await sleep(110, ok))) return;
          await a.room(2, 760);
          if (!(await sleep(1000, ok))) return;
          if (q) anims.push(dragAt(dot, { x: q.x, y: q.y + 110 }, { x: q.x, y: q.y - 150 }, 900));
          if (!(await sleep(110, ok))) return;
          await a.room(4, 1000);
          if (!(await sleep(1000, ok))) return;
          if (q) anims.push(dragAt(dot, { x: q.x, y: q.y - 40 }, { x: q.x, y: q.y + 110 }, 700));
          if (!(await sleep(110, ok))) return;
          await a.room(3, 760);
          if (!(await sleep(1300, ok))) return;
        }
      }
    };
    const land = (e: Event) => {
      if ((e as CustomEvent<number>).detail === act && !paused) void run();
    };
    const user = () => {
      if (still) return;
      paused = true;
      gen++;
      anims.forEach((x) => x.cancel());
      anims.length = 0;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        paused = false;
        if (alive) void run(true);
      }, RESUME);
    };
    /* Category → PLP hand-off (VariantPLP dispatches pv:handoff on this section at the start of the 03 → PLP drive):
       the demo stops and the real path into the 침대 list plays — since the order change of 2026-12-19 the last step
       is the 공간별 쇼핑 tab, so first the 제품 tab is tapped (tab slide), then 침대/매트리스 opens into its card and
       「침대」 is tapped. Same drive (1200 ms), no extra stage. Going back returns to the room tab and the demo resumes. */
    const handoff = async (e: Event) => {
      let slid = 0; // the tab slide end: the pill is measured and tapped only after the track has landed
      const go = (e as CustomEvent<{ go: boolean }>).detail?.go;
      if (act !== 2) return;
      const pa = ly === "pair" ? apis.L.current : a; // pair (comparison only): the 제품 device
      if (!pa) return;
      const tabBtn = (i: number) => dev?.querySelectorAll<HTMLButtonElement>(".ikc-tab")[i];
      if (!go) {
        paused = false;
        if (ly !== "pair") tabBtn(1)?.click(); // back on 공간별 쇼핑 (= the step's own tab)
        window.setTimeout(() => dev?.removeAttribute("data-quick"), 500);
        void run(true);
        return;
      }
      paused = true;
      gen++;
      clearTimeout(timer);
      anims.forEach((x) => x.cancel());
      anims.length = 0;
      a?.stop();
      if (ly !== "pair" && !still) {
        // the device stays fully on screen only for the first ~550 ms of the drive (it leaves as the PLP arrives), so
        // the whole path is fitted into that window (2026-12-21; before, the card opened at ~600–740 ms, half off
        // screen): tab tapped at once, slide 320 ms (data-quick), the 침대/매트리스 pill tapped at 70 % of the slide,
        // card open in 340 ms, 「침대」 pressed right after; the PLP device arrives in that state (CategoryFrom)
        const tb = tabBtn(0);
        const tp = at(".ikc-tab:first-child", 0.5, 0.5);
        if (dot && tp) anims.push(tapAt(dot, tp, 600));
        tb?.animate([{ transform: "scale(1)" }, { transform: "scale(0.94)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 360, delay: 60, easing: ease });
        dev?.setAttribute("data-quick", "");
        await new Promise((res) => window.setTimeout(res, 80));
        tb?.click(); // CategoryApp tab slide, = a visitor's tap; a programmatic click is not a hand-over input
        slid = performance.now() + 320 * 0.7; // the pane is mostly in; the pill's slot is layout-stable
      } else if (ly !== "pair") tabBtn(0)?.click();
      const a2 = pa;
      if (a2.open()) await a2.collapse();
      // the device leaves the viewport during the drive: the wheel is on 침대/매트리스 while the tab slides in, the pill
      // is tapped as the slide lands and the card opens within ~0.4 s
      if (a2.prodAt() !== "bed") await a2.center("bed", still ? 0 : 200);
      if (still) return void (await a2.expand(0, 0));
      const wait = slid - performance.now();
      if (wait > 0) await new Promise((res) => window.setTimeout(res, wait));
      const p = at(".ikc-slot--prod", 0.62);
      if (dot && p) anims.push(tapAt(dot, p, 600));
      await a2.expand(0, 340);
      const sel = ".ikc-pill[data-open] .ikc-sub li:first-child button";
      const t = at(sel, 0.5, 0.4);
      if (dot && t) anims.push(tapAt(dot, t, 800));
      dev?.querySelector<HTMLElement>(sel)?.animate([{ transform: "scale(1)" }, { transform: "scale(0.94)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 500, delay: 60, easing: ease });
    };
    el.addEventListener("pvp:land", land);
    el.addEventListener("pv:handoff", handoff);
    dev?.addEventListener("ikc:user", user);
    return () => {
      alive = false;
      clearTimeout(timer);
      el.removeEventListener("pv:handoff", handoff);
      dev?.removeEventListener("ikc:user", user);
      el.removeEventListener("pvp:land", land);
      anims.forEach((x) => x.cancel());
      a?.stop();
    };
  }, [root, act, ly, apis, still]);
}

function CatDevice({ s, id, tab, tr, apiRef, still, front }: { s: number; id: "L" | "R" | "S"; tab: CatTab; tr: CatTr; apiRef: RefObject<CatApi | null>; still: boolean; front?: boolean }) {
  const [own, setOwn] = useState<CatTab | null>(null);
  // a manual tab pick holds until the step changes the tab
  useEffect(() => {
    const id = requestAnimationFrame(() => setOwn(null));
    return () => cancelAnimationFrame(id);
  }, [tab]);
  return (
    <div className="pv-dev pvp-dev pvc-dev" data-dev={id} data-front={front || undefined} style={{ width: 414 * s, height: 868 * s }}>
      <CategoryApp
        tab={own ?? tab}
        onTab={setOwn}
        fixedTab={id !== "S"}
        tr={tr}
        apiRef={apiRef}
        reduced={still}
        style={{ "--s": s } as CSSProperties}
        label={`Category 화면${id === "S" ? "" : id === "L" ? " · 제품" : " · 공간별 쇼핑"} (직접 조작 가능)`}
      />
      <Overlay s={s} />
    </div>
  );
}

export function VariantCategory({ ly, tr, entry, ph = "key" }: { ly: CatLy; tr: CatTr; entry: CatIn; ph?: PartPh }) {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const s = useDeviceS();
  const [bs] = useState(() => CATEGORY.notes.map((n) => ({ mod: n.mod as string, notes: [n] })));
  const N = bs.length;
  const { still, flat } = usePreviewStill(); // ≤ 900 px: static column, no stage state (see usePreviewStill)
  const apiS = useRef<CatApi | null>(null);
  const apiL = useRef<CatApi | null>(null);
  const apiR = useRef<CatApi | null>(null);
  const [apis] = useState<Apis>(() => ({ S: apiS, L: apiL, R: apiR }));

  // the previous part (Main home A+ rail) on the same page: its last stage is this part's stage 0 (the bridge)
  const mhLast = () => {
    const prev = root.current?.previousElementSibling as HTMLElement | null;
    const t = prev?.querySelector<HTMLElement>(".pvp-railtrack");
    if (!t) return null;
    const n = Number(getComputedStyle(t).getPropertyValue("--n")) || 1;
    const top = Math.ceil(window.scrollY + t.getBoundingClientRect().top);
    const L = (t.offsetHeight - window.innerHeight) / n;
    return Math.ceil(top + (n - 1) * L) + 2; // = Main home's own last stop (VariantAPlus)
  };
  const [bridge, setBridge] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setBridge(mhLast() != null));
    return () => cancelAnimationFrame(id);
  }, []);
  const off = (bridge ? 1 : 0) + (entry === "intro" ? 1 : 0); // stage index of step 01
  const stops = () => {
    const r = rail.current!;
    const top = Math.ceil(window.scrollY + r.getBoundingClientRect().top);
    const L = (r.offsetHeight - window.innerHeight) / N;
    const head = Math.ceil(window.scrollY + root.current!.getBoundingClientRect().top);
    const st = Array.from({ length: N }, (_, k) => Math.ceil(top + k * L) + 2);
    const pre: number[] = [];
    if (bridge) pre.push(mhLast() ?? head);
    if (entry === "intro") pre.push(head);
    return [...pre, ...st];
  };

  /* Main home → Category hand-off: the Main home device taps its 카테고리 tab as the drive starts */
  // the previous part's device taps its own BNB 카테고리 tab: selection pill + active icon (aria-current) move together
  const handoff = useRef<{ sel: HTMLElement; prev: string; tabs: HTMLElement[] } | null>(null);
  const setCurrent = (tabs: HTMLElement[], i: number) => tabs.forEach((t, j) => (j === i ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current")));
  const handOff = (go: boolean) => {
    const prev = root.current?.previousElementSibling as HTMLElement | null;
    const sel = prev?.querySelector<HTMLElement>("[data-mod=tabbar] .ika-tabbar__sel");
    if (!prev || !sel) return;
    if (!go) {
      if (handoff.current) {
        sel.style.transform = handoff.current.prev;
        setCurrent(handoff.current.tabs, 0);
      }
      handoff.current = null;
      return;
    }
    if (handoff.current) return;
    const tabs = [...prev.querySelectorAll<HTMLElement>("[data-mod=tabbar] .ika-tab")];
    handoff.current = { sel, prev: sel.style.transform, tabs };
    sel.style.transform = "translateX(100%)";
    setCurrent(tabs, 1);
    const tab = tabs[1];
    const dot = prev.querySelector<HTMLElement>(".pvp-dot");
    const ov = prev.querySelector<HTMLElement>(".pvp-ov");
    const r = tab?.getBoundingClientRect();
    const o = ov?.getBoundingClientRect();
    if (dot && r && o && !still) tapAt(dot, { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }, 900);
    tab?.animate([{ transform: "scale(1)" }, { transform: "scale(0.94)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 600, delay: 160, easing: ease });
  };

  const [scrolled, setScrolled] = useState(-1);
  useSectionProgress(rail, 1000, (v, el) => {
    const k = el.getBoundingClientRect().top > 1 ? -1 : Math.min(N - 1, Math.floor(v * N));
    setScrolled((p) => (p === k ? p : k));
  });
  const [force, setForce] = useState<number | null>(null);
  const [act, setAct] = useState(-1);
  const devOf = (id: string) => root.current?.querySelector<HTMLElement>(`.pvp-dev[data-dev="${devId(ly, bs.findIndex((b) => b.notes[0].id === id))}"]`) ?? null;
  const renderLines = useRailCallouts(root, rail, flat ? -1 : act, bs, s, { targets: TARGETS, devOf });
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
    renderLines,
  );
  if (act !== (force ?? scrolled)) setAct(force ?? scrolled);
  // scrolled back above this part by hand: the Main home tab returns to 홈
  useEffect(() => {
    if (act >= 0 || force != null) return;
    const id = window.setTimeout(() => {
      const r = root.current?.getBoundingClientRect();
      if (r && r.top > window.innerHeight * 0.6) handOff(false);
    }, 300);
    return () => clearTimeout(id);
  });

  // device state per step (runs at the step switch = drive start, inside the 760ms step tween)
  const front = act === ROOM_STEP ? "R" : "L";
  const tab: CatTab = act === ROOM_STEP ? "room" : "prod";
  useEffect(() => {
    const a = apis[devId(ly, act)].current;
    if (!a) return;
    a.stop();
    if (act !== ROOM_STEP) void a.center("bed", still ? 0 : 760); // collapses an open card first
    else {
      void a.room(3, still ? 0 : 760);
      // the 제품 tab / device leaves closed (its card belongs to 09), so 03 returns to the plain wheel
      void (ly === "pair" ? apis.L : apis.S).current?.collapse();
    }
  }, [act, ly, still, apis]);
  useCatDemo(root, flat ? -1 : act, ly, apis, still);

  const note = (i: number) =>
    function NoteItem(n: CatNote) {
      return (
        <div key={n.id} className="pv-note" data-id={n.id} data-side="L" data-live={i === act ? "1" : "0"} data-on={i === act || undefined}>
          <NoteText n={{ ...n, anchor: "", mod: "hero" }} />
        </div>
      );
    };

  return (
    <section className={`pv pva pvp pvp--rail pvc pvc--${ly} pvc--${entry}`} ref={root} data-fx="demo" data-flat={flat || undefined} aria-labelledby="pvc-h">
      <div className="pva-grid">
        <div className="pva-l">
          {entry === "intro" && (
            <header className="pva-head">
              <p className="pv-kicker">{CATEGORY.title}</p>
              <h3 className="pv-heading" id="pvc-h">
                {CATEGORY.quote}
              </h3>
              <PartBody body={CATEGORY.body} intro={CATEGORY.intro} intro2={CATEGORY.intro2} ph={ph} />
            </header>
          )}
          <div className="pvp-railtrack" ref={rail} style={{ "--n": N } as CSSProperties}>
            <div className="pvp-railstick">
              <div className="pvp-mini">
                <p className="pv-kicker">{CATEGORY.title}</p>
                {entry === "intro" ? (
                  <p className="pvp-mini__q">{CATEGORY.quote}</p>
                ) : (
                  <>
                    <h3 className="pvp-mini__q" id="pvc-h">
                      {CATEGORY.quote}
                    </h3>
                    <p className="pvc-mini__body">{CATEGORY.body}</p>
                  </>
                )}
              </div>
              <div className="pvp-list">
                {bs.map((b, i) => (
                  <div key={i} className="pvp-group" data-on={i === act || undefined}>
                    {(b.notes as CatNote[]).map(note(i))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="pva-r">
          <div className="pva-stick">
            {ly === "pair" ? (
              <div className="pvc-pair" data-front={front} style={{ width: 414 * s, height: 868 * s }}>
                <CatDevice s={s} id="L" tab="prod" tr={tr} apiRef={apiL} still={still} front={front === "L"} />
                <CatDevice s={s} id="R" tab="room" tr={tr} apiRef={apiR} still={still} front={front === "R"} />
              </div>
            ) : (
              <CatDevice s={s} id="S" tab={tab} tr={tr} apiRef={apiS} still={still} />
            )}
          </div>
        </div>
      </div>
      <svg className="pvp-lines" aria-hidden="true" />
    </section>
  );
}
