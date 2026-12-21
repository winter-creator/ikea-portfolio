"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { useSectionProgress } from "../../_app/hooks";
import { usePreviewStill } from "../usePreviewStill";
import { usePreviewStage } from "../usePreviewStage";
import { PAY, type PayNote } from "../preview-data";
import { NoteText, PartBody, useDeviceS } from "../refinement/PreviewVariants";
import { useRailCallouts, type Target } from "../refinement/useRailCallouts";
import PayApp, { type PayApi } from "./PayApp";
import PdpApp, { type PdpApi } from "../pdp/PdpApp";
import "../plp/plp.css";
import "../pdp/pdp.css";
import "./pay.css";

/* Section 06 · Preview — Payment Page (exploration 2026-12-19; NOT adopted — final only after the user's review).
   Built on the FINAL Main home grammar and the CONFIRMED Category / PLP / PDP rules: Sticky Context rail, one Live
   Device, one gesture = one stage 1200ms Sine, the line lands with the device, the demo starts on pvp:land, intro
   stage, hand-over → resume after 3 s, PDP → Payment = 구매하기 tap + push on one drive.
   Navigation = the original's: this screen has no tab bar (the checkout bottom replaces it), so no BNB is drawn.
   Source = Figma 69:744 "Payment design(preview)" (corrected by the user 2026-12-19): a 1169 page that scrolls inside
   the screen (P7). 20–22 are read at the page top (device scroll 0); 23 (주문 요약) and 24 (IKEA Family row) at the page
   end (325), where the section-7 callouts land on the 69:865 crop.
   Comparison axes:
   grp  five = one annotation per stage (5 stages, 20 → 24), as the earlier parts;
        pair = 23 + 24 share one stage (4 stages): both are about the price information of the same fixed bottom
               (23 the price by contrast + colour, 24 the discount by the brand colour) and both sit below the phone
               in the original. 20 / 21 / 22 stay apart: they are three different principles (affordance, brevity,
               consistency), never merged to save a gesture.
   dm   use   = Live Demo of app use only (taps into the fields, the buttons, the bottom);
        guide = the same use + structure made visible where a note is about structure (20 fields in focus, 21 the five
                core rows 1–5, 22 one outline on every boxed control, 23 / 24 the prices / the discount in focus);
        flow  = connected: the guide demo as ONE checkout run split over the stages — each stage plays its part once
                and holds, the next stage starts where the last ended (20 enter → 21 next rows → 22 controls → 23 check
                the price → 24 the discount): the quote's 「어떤 것을 입력하고, 어떤 것을 확인할 지」 as a sequence. */

export type PayGrp = "five" | "pair";
export type PayDm = "use" | "guide" | "flow";

const TARGETS: Record<string, Target> = {
  e1: { sel: ".ikq-slot--name", x: 8, fy: 0.5 }, // 수령인 field row (Figma y 455)
  e2: { sel: ".ikq-slot--tel", x: 8, fy: 0.5 }, // the form at 연락처 (Figma y 513)
  e3: { sel: ".ikq-slot--addr2", x: 8, fy: 0.5 }, // 상세 주소 (Figma y 677)
  e4: { sel: ".ikq-slot--sum", x: 8, fy: 0.5 }, // 주문 요약 amounts at 부가세 (the callout lands at page y 978)
  e5: { sel: ".ikq-slot--fam", x: 8, fy: 0.5, fixed: true }, // IKEA Family discount row in the fixed bottom (→ 1082)
};
const RESUME = 3000;
/** page scroll at which the 배송 방법 선택 button (page 712) and its demo menu (above it) are fully on screen (22) */
const SHIP_Y = 192;
const sleep = (ms: number, alive: () => boolean) => new Promise<boolean>((r) => window.setTimeout(() => r(alive()), ms));
const sine = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

type P = { x: number; y: number };
const ease = "cubic-bezier(0.23, 1, 0.32, 1)";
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

type Beat = { mod: string; notes: PayNote[] };
const ROW = ["name", "tel", "mail", "addr", "addr2"] as const;
/** end state of each step's guide (Reduced Motion shows it once; flow holds it) */
const END: Record<string, string> = { e1: "fields", e2: "r5", e3: "same", e4: "price", e5: "disc", "e4+e5": "pair" };

/** Live Demo per step (starts on pvp:land; Reduced Motion: the end state once, no loop) + hand-over (pv:user) */
function usePayDemo(root: RefObject<HTMLElement | null>, act: number, bs: Beat[], dm: PayDm, api: RefObject<PayApi | null>, still: boolean) {
  useEffect(() => {
    const el = root.current;
    const dev = el?.querySelector<HTMLElement>(".pvp-dev");
    const app = dev?.querySelector<HTMLElement>(".ikq");
    const dot = dev?.querySelector<HTMLElement>(".pvp-dot");
    const ov = dev?.querySelector<HTMLElement>(".pvp-ov");
    if (!el || !app) return;
    const g = (v: string | null) => (v ? app.setAttribute("data-g", v) : app.removeAttribute("data-g"));
    const focus = (k: string | null) => app.querySelectorAll<HTMLElement>(".ikq-row").forEach((r) => r.toggleAttribute("data-focus", !!k && r.classList.contains(`ikq-row--${k}`)));
    g(null);
    focus(null);
    if (act < 0) return;
    const ids = bs[act].notes.map((n) => n.id).join("+");
    const mod = bs[act].mod; // q-top = page top (20–22), q-sum = page end (23–24)
    const home = () => (mod === "q-sum" ? (api.current?.max() ?? 0) : 0);
    const guide = dm !== "use";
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
    // the demo never clicks: a tap is the touch marker + a press (no toast, no typing, nothing sent)
    const tap = (sel: string, fx = 0.5, noPress = false) => {
      const p = at(sel, fx);
      if (dot && p) anims.push(tapAt(dot, p));
      if (!noPress) press(sel);
    };
    const field = (k: string) => `.ikq-row--${k} .ikq-f`;
    const run = async (back = false) => {
      const my = ++gen;
      const ok = () => alive && !paused && my === gen;
      const flow = dm === "flow";
      if (still) {
        if (guide) g(END[ids]);
        return;
      }
      if (back) {
        // after a hand-over the page returns to the step's position (a visitor may have scrolled it)
        await api.current?.vs(home(), 760);
        if (!(await sleep(300, ok))) return;
      }
      // one pass of the step; use / guide loop it, flow plays it once and holds (the next step continues from there)
      const pass = async (): Promise<boolean> => {
        if (ids === "e1") {
          // 20: where to write — tap into a field: the field takes focus (guide: the fields in focus, the rest 30 %)
          if (guide) g("fields");
          if (!(await sleep(guide ? 500 : 0, ok))) return false;
          tap(field("name"), 0.3, true);
          if (!(await sleep(250, ok))) return false;
          focus("name");
          if (flow) return true;
          if (!(await sleep(1500, ok))) return false;
          tap(field("mail"), 0.3, true);
          if (!(await sleep(250, ok))) return false;
          focus("mail");
          if (!(await sleep(1500, ok))) return false;
          focus(null);
          return sleep(900, ok);
        }
        if (ids === "e2") {
          // 21: only the core information — the five rows walked top to bottom (guide: their order 1–5)
          const from = flow ? 1 : 0; // flow: 수령인 is already in focus (20 ended there)
          if (flow) {
            focus("name");
            if (guide) g("r1");
            if (!(await sleep(500, ok))) return false;
          }
          for (let i = from; i < ROW.length; i++) {
            tap(field(ROW[i]), 0.3, true);
            if (!(await sleep(250, ok))) return false;
            focus(ROW[i]);
            if (guide) g(`r${i + 1}`);
            if (!(await sleep(850, ok))) return false;
          }
          if (flow) return true;
          if (!(await sleep(700, ok))) return false;
          focus(null);
          g(null);
          return sleep(700, ok);
        }
        if (ids === "e3") {
          // 22: one style for fields, buttons and choices (guide: the same outline on every boxed control).
          // Fix 2026-12-19 (user): the 배송 방법 선택 button sits under the fixed bottom at page top (screen 712–756 vs
          // bottom 734), so the device first scrolls it into view, THEN the visible button is tapped and the demo
          // menu opens above it (page 192: button 520–564, menu 360–516 — both inside 98–734). Order: 주소 검색 →
          // 수량 → scroll → 배송 방법 선택 → menu → close → back to the top.
          focus(null);
          if (guide) g("same");
          if (!(await sleep(guide ? 700 : 0, ok))) return false;
          tap(".ikq-row--addr .ikq-btn");
          if (!(await sleep(1300, ok))) return false;
          tap(".ikq-step button:last-child");
          if (!(await sleep(1300, ok))) return false;
          await api.current?.vs(SHIP_Y, 900);
          if (!(await sleep(250, ok))) return false;
          tap(".ikq-ship");
          if (!(await sleep(260, ok))) return false; // the press lands, then the menu opens (180 ms)
          api.current?.shipMenu(true);
          if (!(await sleep(1700, ok))) return false;
          api.current?.shipMenu(false);
          if (!(await sleep(500, ok))) return false;
          if (flow) return true;
          await api.current?.vs(home(), 900);
          return sleep(500, ok);
        }
        // 23 / 24 / 23 + 24: the prices of the fixed bottom (guide: the prices / the discount in focus)
        if (guide) g(END[ids]);
        if (!(await sleep(guide ? 600 : 0, ok))) return false;
        if (ids !== "e5") {
          tap(".ikq-sum__amt", 0.5, true);
          if (!(await sleep(1300, ok))) return false;
          tap(".ikq-pay");
          if (!(await sleep(1400, ok))) return false;
        }
        if (ids !== "e4") {
          tap(".ikq-fam b", 0.5, true);
          if (!(await sleep(1400, ok))) return false;
        }
        return flow ? true : sleep(500, ok);
      };
      while (ok()) {
        if (!(await pass())) return;
        if (flow) return;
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
      focus(null);
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        paused = false;
        if (alive) void run(true);
      }, RESUME);
    };
    const payApi = api.current; // the app handle of this mount (cleanup)
    el.addEventListener("pvp:land", land);
    dev?.addEventListener("pv:user", user);
    return () => {
      alive = false;
      clearTimeout(timer);
      el.removeEventListener("pvp:land", land);
      dev?.removeEventListener("pv:user", user);
      anims.forEach((x) => x.cancel());
      if (ids === "e3") payApi?.shipMenu(false); // leaving 22: the demo menu never stays open over 23 / 24
    };
  }, [root, act, bs, dm, api, still]);
}

/** push entry: the PDP screen the Payment page is pushed over — a live, inert PdpApp at the 19 position, the state
 *  the PDP device holds at the drive start (VariantPDP pv:handoff): the callout engine's rest for d-acc = its marker's
 *  offsetTop − 104, clamped to the page end by vs() */
function PdpFrom() {
  const api = useRef<PdpApi | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const m = box.current?.querySelector<HTMLElement>('[data-mod="d-acc"]');
      if (m) void api.current?.vs(m.offsetTop - 104, 0);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div ref={box} style={{ display: "contents" }}>
      <PdpApp apiRef={api} reduced label="Product Detail Page 화면 (전환 중)" />
    </div>
  );
}

function Overlay({ s }: { s: number }) {
  return (
    <div className="pvp-ov" style={{ top: 12 * s, left: 12 * s, width: 390 * s, height: 844 * s, borderRadius: 52 * s }} aria-hidden="true">
      <div className="pvp-dot" style={{ width: 44 * s, height: 44 * s, margin: -22 * s }} />
    </div>
  );
}

export function VariantPAY({ grp, dm }: { grp: PayGrp; dm: PayDm }) {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const s = useDeviceS();
  const [bs] = useState<Beat[]>(() => {
    const out: Beat[] = [];
    for (const n of PAY.notes) {
      const last = out[out.length - 1];
      if (grp === "pair" && n.id === "e5" && last?.notes[0].id === "e4") last.notes.push(n);
      else out.push({ mod: n.id === "e4" || n.id === "e5" ? "q-sum" : "q-top", notes: [n] });
    }
    return out;
  });
  const N = bs.length;
  const { still, flat } = usePreviewStill(); // ≤ 900 px: static column, no stage state (see usePreviewStill)
  const api = useRef<PayApi | null>(null);

  // the previous part (PDP) on the same page: its last stage is this part's stage 0 (the bridge)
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

  /* PDP → Payment hand-off: at the drive start the PDP device taps 구매하기 (VariantPDP listens for pv:handoff);
     going back resumes the PDP demo */
  const handed = useRef(false);
  const handOff = (go: boolean) => {
    if (handed.current === go) return;
    handed.current = go;
    root.current?.previousElementSibling?.dispatchEvent(new CustomEvent("pv:handoff", { detail: { go } }));
  };

  /* push entry (the confirmed P6 rule): the Payment page slides in over the PDP screen, linked to the scroll between
     stage 0 (PDP 19) and the Payment head — the drive's Sine carries it, a hand scroll scrubs it, reverse runs it back */
  const pushRef = useRef<() => void>(() => {});
  useEffect(() => {
    const app = root.current?.querySelector<HTMLElement>(".ikq");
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
  // step entry: a running page tween stops (the engine moves the device to the step's position)
  useEffect(() => {
    api.current?.stop();
  }, [act]);
  usePayDemo(root, flat ? -1 : act, bs, dm, api, still);

  const note = (i: number) =>
    function NoteItem(n: PayNote) {
      return (
        <div key={n.id} className="pv-note" data-id={n.id} data-side="L" data-live={i === act ? "1" : "0"} data-on={i === act || undefined}>
          <NoteText n={{ ...n, anchor: "", mod: "hero" }} />
        </div>
      );
    };

  return (
    <section className={`pv pva pvp pvp--rail pvq pvq--${grp}`} ref={root} data-fx="demo" data-flat={flat || undefined} aria-labelledby="pvq-h">
      <div className="pva-grid">
        <div className="pva-l">
          <header className="pva-head">
            <p className="pv-kicker">{PAY.title}</p>
            <h3 className="pv-heading" id="pvq-h">
              {PAY.quote}
            </h3>
            {/* the Figma text in the adopted Key Echo grammar (original order and words, the result closes in ink) */}
            <PartBody body={PAY.body} intro={{ lead: "", detail: [] }} intro2={PAY.intro2} ph="key" pre />
          </header>
          <div className="pvp-railtrack" ref={rail} style={{ "--n": N } as CSSProperties}>
            <div className="pvp-railstick">
              <div className="pvp-mini">
                <p className="pv-kicker">{PAY.title}</p>
                <p className="pvp-mini__q">{PAY.quote}</p>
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
            <div className="pv-dev pvp-dev pvq-dev" style={{ width: 414 * s, height: 868 * s }}>
              <PayApp
                apiRef={api}
                reduced={still}
                guide={dm !== "use"}
                from={bridge && !still ? <PdpFrom /> : undefined}
                style={{ "--s": s } as CSSProperties}
                label="Payment Page 화면 (직접 조작 가능 · 시연용, 실제 결제 없음)"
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
