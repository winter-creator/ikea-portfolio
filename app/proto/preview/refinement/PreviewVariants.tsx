"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type RefObject } from "react";
import IkeaHomeApp from "../../_app/IkeaHomeApp";
import type { ModuleId } from "../../_app/data";
import { useSectionProgress } from "../../_app/hooks";
import { MAIN_HOME, PV_INDEX, PV_TOTAL, beats, type Intro, type Intro2, type Note, type Part } from "../preview-data";
import { usePreviewStage } from "../usePreviewStage";

/* Section 06 · Preview — Main home comparison (A / B / C, 2026-12-17; NOT adopted). Shared rules:
   - Confirmed-section roles: Index 24/700 (number ink, title blue, gap 23) · Heading clamp(30px, 2.3vw, 44px)/700/1.3 ·
     Body 16/500/1.6 #333 · small number 14/700 blue (Insight). Note text = Body role (16/500/1.6 #333), max 340.
   - Live device (IkeaHomeApp, still fully usable) at s = clamp(.6, (vh − 144) / 868, 1): native 1:1 at 1080.
   - Callouts: a 1px ink line from the note to the exact UI it explains (dot on the UI), re-measured every frame,
     so it follows the device scroll, carousels and resizes. Module highlight = the app's own is-spot ring. */

export const sine = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

export function useDeviceS() {
  const [s, setS] = useState(0.8);
  useEffect(() => {
    const fit = () => setS(Math.max(0.6, Math.min(1, (window.innerHeight - 144) / 868)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return s;
}

/** tween the device's inner scroller to the module (Sine in-out, after `delay`); returns a cancel */
export function scrollDevice(root: HTMLElement | null, mod: ModuleId, delay: number, dur: number) {
  const sc = root?.querySelector<HTMLElement>(".ika-scroll:not([hidden])");
  const el = sc?.querySelector<HTMLElement>(`[data-mod="${mod}"]`);
  if (!sc) return () => {};
  const to = mod === "tabbar" || mod === "gnb" || !el ? 0 : Math.min(sc.scrollHeight - sc.clientHeight, Math.max(0, el.offsetTop - 104));
  let raf = 0;
  let t0 = 0;
  const from = () => sc.scrollTop;
  let f = 0;
  const id = window.setTimeout(() => {
    f = from();
    const step = (now: number) => {
      if (!t0) t0 = now;
      const t = Math.min(1, (now - t0) / dur);
      sc.scrollTop = f + (to - f) * sine(t);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }, delay);
  return () => {
    window.clearTimeout(id);
    cancelAnimationFrame(raf);
  };
}

/** Callout engine. Notes: `.pv-note[data-anchor][data-side]`; `place` = position free notes next to their anchor
 *  (B, C) instead of leaving them in their own flow (A). Lines go into `svg.pv-lines` of the same root. */
export function useCallouts(root: RefObject<HTMLElement | null>, place: boolean, gap = 72) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    let on = true;
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(el);
    const frame = () => {
      raf = 0;
      if (!on) return;
      const svg = el.querySelector<SVGSVGElement>("svg.pv-lines");
      const scr = el.querySelector<HTMLElement>(".ika-screen")?.getBoundingClientRect();
      const dev = el.querySelector<HTMLElement>(".ika")?.getBoundingClientRect();
      if (svg && scr && dev) {
        const box = svg.getBoundingClientRect();
        const notes = [...el.querySelectorAll<HTMLElement>(".pv-note[data-anchor]")];
        const sk = scr.width / 390; // device scale
        const top = scr.top + 104 * sk;
        const bot = scr.bottom - 120 * sk; // above the tab bar
        const pts = notes.map((n) => {
          const a = el.querySelector<HTMLElement>(`.ika ${n.dataset.anchor}`)?.getBoundingClientRect();
          if (!a) return null;
          const fixed = n.dataset.anchor === ".ika-tabbar";
          const vt = fixed ? a.top : Math.max(a.top, top);
          const vb = fixed ? a.bottom : Math.min(a.bottom, bot);
          const seen = vb - vt > Math.min(40, (a.bottom - a.top) * 0.5);
          const y = seen ? (vt + vb) / 2 : a.top < top ? top : bot;
          const R = n.dataset.side === "R";
          const x = R ? Math.min(a.right, scr.right) - 14 * sk : Math.max(a.left, scr.left) + 14 * sk;
          n.dataset.seen = seen ? "1" : "0";
          return { n, y, x, R };
        });
        if (place) {
          const vh = window.innerHeight;
          for (const side of [false, true]) {
            let prev = -Infinity;
            pts
              .filter((p): p is NonNullable<typeof p> => !!p && p.R === side && p.n.dataset.live !== "0" && p.n.dataset.seen === "1")
              .sort((a, b) => a.y - b.y)
              .forEach((p) => {
                const h = p.n.offsetHeight;
                let t = Math.max(p.y - 13, prev + 20);
                t = Math.min(Math.max(t, 96), vh - 72 - h);
                prev = t + h;
                p.n.style.top = `${t - box.top}px`;
                p.n.style.left = side ? `${dev.right + gap - box.left}px` : `${dev.left - gap - p.n.offsetWidth - box.left}px`;
              });
          }
        }
        let html = "";
        pts.forEach((p) => {
          if (!p) return;
          const o = Number(getComputedStyle(p.n).opacity);
          if (o < 0.02 || p.n.dataset.seen !== "1" || p.n.dataset.live === "0") return;
          const r = p.n.getBoundingClientRect();
          const nx = (p.R ? r.left - 12 : r.right + 12) - box.left;
          const ny = r.top + 13 - box.top;
          const ax = p.x - box.left;
          const ay = p.y - box.top;
          const ex = (p.R ? dev.right + 20 : dev.left - 20) - box.left; // elbow just outside the device
          html += `<g opacity="${o.toFixed(3)}"><path d="M${nx.toFixed(1)} ${ny.toFixed(1)}H${ex.toFixed(1)}V${ay.toFixed(1)}H${ax.toFixed(1)}"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="3.5"/></g>`;
        });
        svg.innerHTML = html;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [root, place, gap]);
}

export function Lines() {
  return (
<svg className="pv-lines" aria-hidden="true" />
  );
}

function Index() {
  return (
    <h2 className="pv-index" id="pv-h">
      <span>{PV_INDEX.number}</span>
      <span className="pv-index__t">{PV_INDEX.title}</span>
    </h2>
  );
}

/** `keyed`: the integrated Preview (A+ rail, StaticPreview) — Title → Sub Title → Body (part.intro2, user 2026-12-19);
 *  the A / B / C comparison options keep the verbatim body */
export function PartHead({ part, index = true, keyed }: { part: Part; index?: boolean; keyed?: boolean }) {
  return (
    <>
      {index && <Index />}
      <p className="pv-kicker">{part.title}</p>
      <h3 className="pv-heading">{part.quote}</h3>
      {keyed && part.intro2 ? <PartBody body={part.body} intro={{ lead: "", detail: [] }} intro2={part.intro2} ph="key" /> : <p className="pv-body">{part.body}</p>}
    </>
  );
}

/** Part intro body (proposal 2026-12-19, Category + PLP; a candidate common rule for later parts):
 *  `lead`  = Lead + Detail — the key message first (20/700 ink, the rail's mini-quote role), then the remaining
 *            sentences as short paragraphs (16/500/1.6 #555), so a visitor who stops after the lead still has the point;
 *  `orig`  = the verbatim body as before (comparison, ?ph=orig). */
export type PartPh = "key" | "lead" | "orig";
/** the original's own phrases that answer the quote, set in ink (no word added or changed) */
function Keyed({ t, keys }: { t: string; keys: string[] }) {
  const out: (string | ReactElement)[] = [];
  let rest = t;
  for (;;) {
    let at = -1;
    let k = "";
    for (const x of keys) {
      const i = rest.indexOf(x);
      if (i >= 0 && (at < 0 || i < at)) [at, k] = [i, x];
    }
    if (at < 0) break;
    out.push(rest.slice(0, at), <b key={out.length} className="pv-key">{k}</b>);
    rest = rest.slice(at + k.length);
  }
  out.push(rest);
  return <>{out}</>;
}
export function PartBody({ body, intro, intro2, ph, pre }: { body: string; intro: Intro; intro2?: Intro2; ph: PartPh; pre?: boolean }) {
  if (ph === "orig") return <p className={`pv-body${pre ? " pv-body--pre" : ""}`}>{body}</p>;
  if (ph === "key" && intro2)
    return (
      <div className="pv-intro2">
        {intro2.paras.map((p) => (
          <p key={p.t} className={`pv-p pv-p--${p.role}${p.t.includes("\n") ? " pv-p--br" : ""}`}>
            {p.role === "lead" ? p.t : <Keyed t={p.t} keys={intro2.keys} />}
          </p>
        ))}
      </div>
    );
  return (
    <div className="pv-intro">
      <p className="pv-lead">{intro.lead}</p>
      <div className="pv-detail">
        {intro.detail.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </div>
    </div>
  );
}

export function NoteText({ n }: { n: Note }) {
  return (
    <>
      <span className="pv-note__n">{String(n.n).padStart(2, "0")}</span>
      <p>{n.text}</p>
    </>
  );
}

function Device({ mod, s }: { mod: ModuleId | null; s: number }) {
  return (
    <div className="pv-dev" style={{ width: 414 * s, height: 868 * s }}>
      <IkeaHomeApp follow={false} activeModule={mod} style={{ "--s": s, "--spot": "#0058a3" } as CSSProperties} label="Main home 화면 (직접 조작 가능). 설명과 연결된 영역이 강조됩니다." />
    </div>
  );
}

/* ── A · Refined Steps — P01 structure kept (left reading column, sticky live device right), rebuilt in the confirmed
   grammar: one block per module (8 notes → 6 blocks, 52svh each), active block 100% / others 30%, callouts from the
   active notes into the device, device scroll = Sine 760ms. Native scroll, no drive. */
export function VariantA() {
  const root = useRef<HTMLElement>(null);
  const s = useDeviceS();
  const bs = beats(MAIN_HOME);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [act, setAct] = useState(-1); // no block on the centre line yet (head on screen)
  useEffect(() => {
    const els = refs.current.filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAct(Number((e.target as HTMLElement).dataset.b))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  useEffect(() => scrollDevice(root.current, bs[Math.max(0, act)].mod, 0, 760), [act, bs]);
  useCallouts(root, false);
  return (
    <section className="pv pva" ref={root} aria-labelledby="pv-h">
      <div className="pva-grid">
        <div className="pva-l">
          <header className="pva-head">
            <PartHead part={MAIN_HOME} />
          </header>
          {bs.map((b, i) => (
            <div key={i} className="pva-beat" data-b={i} data-on={i === act || undefined} ref={(e) => void (refs.current[i] = e)}>
              {b.notes.map((n) => (
                <div key={n.id} className="pv-note" data-anchor={n.anchor} data-side="L" data-live={i === act ? "1" : "0"}>
                  <NoteText n={n} />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="pva-r">
          <div className="pva-stick">
            <Device mod={act >= 0 ? bs[act].mod : null} s={s} />
          </div>
        </div>
      </div>
      <Lines />
    </section>
  );
}

/* ── B · Callout Stage — the original Figma composition (device centred, notes left / right where the original put
   them, a line to the exact UI) as Insight-style stages: Stage 0 = part intro (title only), then one stage per module
   (6). One NEW gesture = one stage (1200ms Sine, Insight rule); the stage switches at the drive start:
   notes out 0–160 → device enters / inner scroll 160–920 (Sine) → notes in 880 + 140·j. Counter "03–04 / 24". */
export function VariantB({ still }: { still: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const s = useDeviceS();
  const bs = beats(MAIN_HOME);
  const N = bs.length + 1;
  const [scrolled, setScrolled] = useState(0);
  const [force, setForce] = useState<number | null>(null);
  useSectionProgress(track, 1000, (v) => {
    const k = Math.min(N - 1, Math.max(0, Math.floor(v * N)));
    setScrolled((p) => (p === k ? p : k));
  });
  usePreviewStage(track, N, still ? null : 1200, setForce);
  const stage = force ?? scrolled;
  const b = stage > 0 ? bs[stage - 1] : null;
  useEffect(() => scrollDevice(track.current, b?.mod ?? "hero", 160, 760), [b]);
  useCallouts(track, true);
  let j = 0;
  return (
    <section className="pv pvb" aria-labelledby="pv-h">
      <div className="pvb-track" ref={track} data-stage={stage} style={{ "--n": N } as CSSProperties}>
        <div className="pvb-stick">
          <header className="pvb-intro" aria-hidden={stage > 0}>
            <PartHead part={MAIN_HOME} />
          </header>
          <div className="pvb-mini" aria-hidden={stage === 0}>
            <p className="pv-kicker">{MAIN_HOME.title}</p>
            <p className="pvb-mini__q">{MAIN_HOME.quote}</p>
            <p className="pvb-mini__c">
              {b ? `${String(b.notes[0].n).padStart(2, "0")}${b.notes.length > 1 ? `–${String(b.notes[b.notes.length - 1].n).padStart(2, "0")}` : ""}` : "00"} / {PV_TOTAL}
            </p>
          </div>
          <div className="pvb-devwrap" data-in={stage > 0 || undefined}>
            <Device mod={b?.mod ?? null} s={s} />
          </div>
          {bs.map((x, i) =>
            x.notes.map((n) => {
              const on = stage === i + 1;
              const k = on ? j++ : 0;
              return (
                <div key={n.id} className="pv-note pvb-note" data-anchor={n.anchor} data-side={n.side} data-live={on ? "1" : "0"} data-on={on || undefined} aria-hidden={!on} style={{ "--j": k } as CSSProperties}>
                  <NoteText n={n} />
                </div>
              );
            }),
          )}
          <Lines />
        </div>
      </div>
    </section>
  );
}

/* ── C · Content-linked — the device's own scroll is driven by the page scroll (1:1 on screen), every note is pinned
   left / right next to its UI and is shown while that UI is on the device screen (like the original long capture,
   but live). Continuous native scroll, no drive, no stages; the intro scrolls away above. */
export function VariantC() {
  const track = useRef<HTMLDivElement>(null);
  const s = useDeviceS();
  const [range, setRange] = useState(0);
  useLayoutEffect(() => {
    const m = () => {
      const sc = track.current?.querySelector<HTMLElement>(".ika-scroll:not([hidden])");
      if (sc) setRange(sc.scrollHeight - sc.clientHeight);
    };
    m();
    const id = window.setTimeout(m, 800);
    window.addEventListener("resize", m);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("resize", m);
    };
  }, [s]);
  const [mod, setMod] = useState<ModuleId | null>("hero");
  useSectionProgress(track, 1000, (v, el) => {
    const sc = el.querySelector<HTMLElement>(".ika-scroll:not([hidden])");
    if (sc) sc.scrollTop = v * (sc.scrollHeight - sc.clientHeight);
    // highlight = the module nearest the screen's reading line (1/3 from the top)
    const scr = el.querySelector<HTMLElement>(".ika-screen")?.getBoundingClientRect();
    if (!scr || !sc) return;
    const line = scr.top + scr.height * 0.36;
    let best: ModuleId | null = null;
    sc.querySelectorAll<HTMLElement>("[data-mod]").forEach((m) => {
      const r = m.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) best = m.dataset.mod as ModuleId;
    });
    const next: ModuleId | null = v < 0.06 ? "hero" : v > 0.94 ? "ideas" : best; // ends: the first / last module
    setMod((p) => (p === next ? p : next));
  });
  useCallouts(track, true);
  return (
    <section className="pv pvc" aria-labelledby="pv-h">
      <header className="pvc-intro">
        <PartHead part={MAIN_HOME} />
      </header>
      <div className="pvc-track" ref={track} style={{ "--range": `${range * s}px` } as CSSProperties}>
        <div className="pvc-stick">
          <Device mod={mod} s={s} />
          {MAIN_HOME.notes.map((n) => (
            <div key={n.id} className="pv-note pvc-note" data-anchor={n.anchor} data-side={n.side} data-on={n.mod === mod || undefined} data-live={n.mod === "tabbar" ? (mod === "hero" ? "1" : "0") : undefined}>
              <NoteText n={n} />
            </div>
          ))}
          <Lines />
        </div>
      </div>
    </section>
  );
}

/* Reduced Motion / ≤ 900px: one static column (head, live device, numbered notes) for every option */
export function StaticPreview() {
  const s = useDeviceS();
  return (
    <section className="pv pvs" aria-labelledby="pv-h">
      <header className="pvs-head">
        <PartHead part={MAIN_HOME} keyed />
      </header>
      <Device mod={null} s={Math.min(s, 0.9)} />
      <ol className="pvs-notes">
        {MAIN_HOME.notes.map((n) => (
          <li key={n.id} className="pv-note">
            <NoteText n={n} />
          </li>
        ))}
      </ol>
    </section>
  );
}
