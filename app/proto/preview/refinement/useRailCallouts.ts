"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { useReducedMotion } from "../../_app/hooks";
import { sine } from "./PreviewVariants";

/* Section 06 · Preview — callout engine for A+ Sticky Context (ly=rail), 2026-12-18 (fx=demo + ly=rail adopted as the
   Main home direction; NOT final). Replaces the shared useCallouts + scrollDevice for this layout only (A / B / C keep
   theirs). Rules:
   1. Exact targets — every note has its own point (TARGETS), measured from LAYOUT offsets (offsetLeft/Top up to the
      screen), never from transformed rects: a carousel note points at the snap slot (whatever card sits there), a
      deck note points at the cards' rest position, so swipes, flights and drags never move the dot.
   2. Stable frame — lines live in a viewport-fixed SVG and are drawn only while the rail is stuck, when both ends are
      stationary; the page scroll cannot shake them. Coordinates snap to the pixel grid (+0.5 for the 1px stroke).
   3. One clock — this loop also drives the device scroll tween and measures in the same frame, so the dot moves with
      the content without a one-frame lag.
   4. Choreography per step (rev 2026-12-18): previous lines fade 180ms while the device scroll (760ms Sine) and the
      new line drawing run together — the line draws from the note on the same Sine curve and reaches the UI exactly
      when the scroll ends (DRAW_FROM 80ms, a 2nd note starts 120ms later and still lands at 760). While the UI is
      still outside the visible content the line head holds at the visible edge and rides in with it. On arrival the
      dot settles (160ms) and the demo starts at once: the engine fires "pvp:land" (detail = step) on the section.
   5. Stage drive sync (2026-12-18): the step switches when a 1200ms stage drive STARTS; while the rail is not yet stuck
      (part head → step 01) the step timeline holds and begins the moment the rail sticks, so the line never draws
      out of view and never pops in already drawn (manual scroll / scrollbar only, see 6).
   6. Entry sync (2026-12-18, user: the part head → 01 transition took ~1920ms): when the step changes during a stage
      drive from / to the part head, the timeline is built on the DRIVE clock (data-auto-run t0 / dur):
      forward  — device tween t0 → t0+dur (Sine), the line draws from 0.35·dur (the note has just entered the
                 viewport) to dur on the same Sine, so line, rail and device land together at the scroll end (1200ms);
                 the dot settles and pvp:land fires at that moment → the demo starts.
      reverse  — the line retracts into its note over the first 0.4·dur while the rail slides back down.
      While the rail moves, the note end moves: lines are drawn while the rail is stuck OR a drive runs, and the drive
      calls render() right after each scrollTo (usePreviewStage onDrive), so both ends are measured after the scroll
      of that frame — no one-frame lag, no shake. */

export const DEVICE_SCROLL = 760;
const DRAW_FROM = 80; // the line leaves the note just after the old one starts fading
const DRAW_GAP = 120; // 2nd note of a step
const DOT = 160;
const EXIT = 180;
const ENTRY_DRAW = 0.35; // entry: the line starts at 35% of the drive (Sine 27% of the distance: note just in view)
const RETRACT = 0.4; // reverse to the head: the line retracts over the first 40% of the drive
export const DEMO_DELAY = DEVICE_SCROLL + 40; // the demo starts as the line lands

/** target point inside the element's layout box: x = px from its left edge (unscaled), fy = fraction of its height;
 *  fit = use the centre of the part visible on screen (tall elements such as the hero card) */
export type Target = {
  sel: string;
  x: number;
  fy: number;
  fit?: boolean;
  fixed?: boolean;
  below?: string;
  /* PDP 15 (2026-12-19): the point follows the step's Live Demo. by = an alternative point per value of the app's
     data-g (the guide the demo shows); a change of point glides (GLIDE, Sine) instead of jumping. pin = while the demo
     itself scrolls the page (.ika[data-demo]), a target that leaves the visible content holds at the visible edge and
     dims to 30 % instead of vanishing; a visitor's own scroll keeps the P7 rule (hidden). */
  by?: Record<string, { sel: string; x: number; fy: number }>;
  pin?: boolean;
};
/* below = route the last leg under this element (through the white gap after it) and rise to the target, so the line
   never runs through text on the way (02: a horizontal line at the arrow height would strike through the hero title) */
const TARGETS: Record<string, Target> = {
  h1: { sel: "[data-mod=hero] .ika-hero__card", x: 14, fy: 0.5, fit: true },
  h2: { sel: "[data-mod=hero] .ika-hero__info > img", x: 16, fy: 1, below: "[data-mod=hero] .ika-hero__card" }, // hero CTA arrow, from below
  h3: { sel: "[data-mod=new] .ika-coll__head", x: 8, fy: 0.5 },
  h4: { sel: "[data-mod=new] .ika-coll__list", x: 8, fy: 0.5 },
  h5: { sel: "[data-mod=news] .ika-coll__img", x: 14, fy: 0.5 },
  h6: { sel: ".ika-deck__card .ika-deck__img img", x: 14, fy: 0.5 }, // the product image, at rest
  h7: { sel: ".ika-deck__card", x: 3, fy: 0.84 }, // the stack's edge, where the layers show
  h8: { sel: ".ika-ideas__viewport", x: 30, fy: 0.5 },
};
/* visible content of the app screen (2026-12-19). Bottom = measured: the highest floating chrome box (the tab bar box,
   or a part's own floating bar marked data-float) − 16, the same air as before. It replaces the fixed 844 − 110 − 8,
   which still assumed the pre-To-Be tab bar box at 742 (742 − 16 = 726; now 764 − 16 = 748; PDP: buy bar 719 → 703).
   Top (final integration, 2026-12-19) = measured too: the lower of the page content start (104, the shared scroller's
   padding under the To-Be GNB) and the bottom of the screen's top chrome (`.ika-top`, or a part's own bar marked
   `data-top`), + 8. Main home / PLP / PDP / Payment keep 104 + 8 = 112 (their chrome ends at 98); Category's dark top
   chrome ends at 140, so its visible content starts at 148 instead of the old fixed 112, which lay inside the chrome. */
const VIEW_CONTENT_TOP = 104;
const VIEW_AIR_TOP = 8;
const VIEW_AIR_BOT = 16;
const GLIDE = 420;
const PIN_DIM = 0.3;
const PIN_FADE = 48; // px past the edge over which a pinned line dims to PIN_DIM

/** layout box in screen-local unscaled px (ignores transforms and carousel scrollLeft; subtracts the page scroller's
 *  scrollTop once when the chain passes it) */
function layoutBox(el: HTMLElement, screen: HTMLElement, sc: HTMLElement | null) {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== screen) {
    x += n.offsetLeft;
    y += n.offsetTop;
    const p = n.offsetParent as HTMLElement | null;
    if (n === sc) y -= sc.scrollTop;
    n = p;
  }
  return n ? { x, y, w: el.offsetWidth, h: el.offsetHeight } : null;
}

function viewOf(screen: HTMLElement) {
  let top = VIEW_CONTENT_TOP;
  screen.querySelectorAll<HTMLElement>(".ika-top, [data-top]").forEach((t) => {
    if (t.closest("[inert]")) return;
    const b = layoutBox(t, screen, null);
    if (b && b.h > 0 && b.y < 300) top = Math.max(top, b.y + b.h);
  });
  let bot = 844;
  screen.querySelectorAll<HTMLElement>(".ika-bottom, [data-float]").forEach((t) => {
    if (t.closest("[inert]")) return;
    const b = layoutBox(t, screen, null);
    if (b && b.h > 0) bot = Math.min(bot, b.y);
  });
  return { top: top + VIEW_AIR_TOP, bot: bot - VIEW_AIR_BOT };
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3); // dot settle
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const px = (v: number) => Math.round(v) + 0.5;

/** a step of the rail: the module its device scroll goes to + the notes (ids) it draws */
type RailBeat = { mod: string; notes: { id: string }[] };
/* opts (Category, 2026-12-18; Main home passes none = unchanged):
   targets — the part's own target table;
   devOf   — the device a note points at (pair layout: two devices); the line uses that device's live rect and its
             current scale (rect width / layout width), so a device moving to the front carries its line with it. */
export function useRailCallouts(
  root: RefObject<HTMLElement | null>,
  rail: RefObject<HTMLElement | null>,
  act: number,
  bs: RailBeat[],
  s: number,
  opts?: { targets?: Record<string, Target>; devOf?: (id: string) => HTMLElement | null },
) {
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });
  /* Reduced Motion (fix 2026-12-21, SPEC P-rule "per-step static state: no drive, no demo, no animation"): the step's
     state is set at once — device scroll, line drawn, dot shown, old line gone, land (guide end state) immediately.
     Before, this engine ran its 760 ms device tween, line draw and fades under Reduced Motion too (measured in
     Payment: page 0 → 325 animated on step 23, guide applied only after the draw). */
  const reduced = useReducedMotion();
  const rmRef = useRef(reduced);
  useEffect(() => {
    rmRef.current = reduced;
  }, [reduced]);
  const st = useRef({
    act: -1,
    prev: -1,
    prevAt: 0,
    exitDur: EXIT,
    retract: false,
    from: 0,
    to: 0,
    t0: 0, // device tween
    tdur: DEVICE_SCROLL,
    drawFrom: 0, // first line leaves the note
    drawEnd: 0, // every line of the step lands (= device tween end = land)
    alpha: 0,
    landed: false,
  });
  const renderRef = useRef<(now: number) => void>(() => {});
  /** per note: the glided head point (screen-local px, scaled) for targets with `by` */
  const glide = useRef(new Map<string, { key: string; fx: number; fy: number; t0: number; x: number; y: number }>());
  /** run status of the stage drive on the section (usePreviewStage writes data-auto-*) */
  const drive = (el: HTMLElement) => {
    if (el.dataset.autoState !== "running") return null;
    try {
      const r = JSON.parse(el.getAttribute("data-auto-run") || "");
      return { t0: Number(r.t0), dur: Number(r.dur) };
    } catch {
      return null;
    }
  };
  /** normal step timeline starting now (step ↔ step, or a held entry) */
  const plain = (now: number) => {
    const g = st.current;
    const rm = rmRef.current;
    g.t0 = now;
    g.tdur = rm ? 1 : DEVICE_SCROLL;
    g.drawFrom = rm ? now : now + DRAW_FROM;
    g.drawEnd = rm ? now : now + DEVICE_SCROLL;
    g.landed = false;
  };

  // step change: exit of the old lines + the new timeline (read by render)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sc = el.querySelector<HTMLElement>(".ika-scroll:not([hidden])");
    const now = performance.now();
    const g = st.current;
    const run = drive(el);
    const before = g.act;
    if (before !== act) {
      g.prev = before;
      g.prevAt = now;
      g.retract = !!run && act === -1; // 01 → part head
      g.exitDur = rmRef.current ? 1 : g.retract ? run!.dur * RETRACT : EXIT;
    }
    g.act = act;
    if (run && before === -1 && act === 0) {
      // 6. entry on the drive clock: everything lands with the scroll
      g.t0 = run.t0;
      g.tdur = run.dur;
      g.drawFrom = run.t0 + run.dur * ENTRY_DRAW;
      g.drawEnd = run.t0 + run.dur;
      g.landed = false;
    } else plain(now);
    if (!sc) return;
    const mod = act >= 0 ? bs[act].mod : "hero";
    const m = sc.querySelector<HTMLElement>(`[data-mod="${mod}"]`);
    g.from = sc.scrollTop;
    g.to = mod === "tabbar" || !m ? 0 : Math.min(sc.scrollHeight - sc.clientHeight, Math.max(0, m.offsetTop - 104));
    if (rmRef.current) sc.scrollTop = g.to; // Reduced Motion: the step's device position at once
  }, [root, act, bs]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const svg = el.querySelector<SVGSVGElement>("svg.pvp-lines");
    let last = 0;
    const render = (now: number) => {
      const g = st.current;
      const dt = last ? Math.min(64, Math.max(0, now - last)) : 16.7;
      last = now;
      const screen = el.querySelector<HTMLElement>(".ika-screen");
      const sc = el.querySelector<HTMLElement>(".ika-scroll:not([hidden])");
      const dev = el.querySelector<HTMLElement>(".pvp-dev");
      const r = rail.current?.getBoundingClientRect();
      if (!svg || !screen || !dev || !r) return;
      const vh = window.innerHeight;
      const stuck = r.top <= 1 && r.bottom >= vh - 1;
      const running = el.dataset.autoState === "running";
      if (!stuck && !running && g.act >= 0) {
        // 5. manual scroll into the rail: hold the step timeline until the rail sticks
        plain(now);
        if (sc) g.from = sc.scrollTop;
      }
      // 3. device tween on this clock (a user scroll inside the device takes over once the tween has ended)
      const t = clamp01((now - g.t0) / g.tdur);
      if (sc && now >= g.t0 && t < 1) sc.scrollTop = g.from + (g.to - g.from) * sine(t);
      else if (sc && t >= 1 && now - g.t0 < g.tdur + 40) sc.scrollTop = g.to;
      if (stuck && g.act >= 0 && !g.landed && now >= g.drawEnd) {
        g.landed = true;
        el.dispatchEvent(new CustomEvent("pvp:land", { detail: g.act }));
      }
      // 2 / 6. drawn while the rail is stuck or a drive moves it; fast fade otherwise
      const want = stuck || running ? 1 : 0;
      g.alpha = rmRef.current ? want : g.alpha + (want - g.alpha) * (1 - Math.pow(1 - 0.3, dt / 16.7));
      if (g.alpha < 0.02) {
        if (svg.innerHTML) svg.innerHTML = "";
        return;
      }
      const o = optsRef.current;
      const draw = (beat: number, alpha: (j: number) => number, prog: (j: number) => number, dotp: number, cur = false) => {
        if (beat < 0) return "";
        let html = "";
        bs[beat].notes.forEach((n, j) => {
          let a = alpha(j) * g.alpha;
          const p = prog(j);
          const tg0 = (o?.targets ?? TARGETS)[n.id];
          const nd = o?.devOf?.(n.id) ?? dev;
          const nscreen = nd.querySelector<HTMLElement>(".ika-screen") ?? screen;
          const note = el.querySelector<HTMLElement>(`.pvp-list .pv-note[data-id="${n.id}"]`);
          const app = nd.querySelector<HTMLElement>(".ika");
          // follow the guide only while the demo runs (Reduced Motion / hand-over: the note's own point)
          const gv = tg0?.by && app?.hasAttribute("data-demo") ? (app.getAttribute("data-g") ?? "") : "";
          const alt = gv ? tg0!.by![gv] : undefined;
          const tg = tg0 && alt ? { ...tg0, ...alt } : tg0;
          const te = tg && nd.querySelector<HTMLElement>(`.ika ${tg.sel}`);
          if (a < 0.02 || p <= 0 || !note || !te) return;
          const { top: VIEW_TOP, bot: VIEW_BOT } = viewOf(nscreen);
          const d = nd.getBoundingClientRect();
          const ks = o?.devOf ? d.width / (414 * s) : 1; // live scale of a moving device (pair layout)
          const sx = d.left + 12 * s * ks;
          const sy = d.top + 12 * s * ks;
          const elbow = px(d.left - 20);
          const b = layoutBox(te, nscreen, tg.fixed ? null : sc);
          if (!b) return;
          let y = b.y + b.h * tg.fy;
          const arriving = p < 1; // while drawing, an off-screen UI pins the line head to the visible edge
          if (!tg.fixed) {
            if (tg.fit) {
              const top = Math.max(b.y, VIEW_TOP);
              const bot = Math.min(b.y + b.h, VIEW_BOT);
              if (bot - top < 40) {
                if (!arriving) return;
                y = b.y < VIEW_TOP ? VIEW_TOP : VIEW_BOT;
              } else y = (top + bot) / 2;
            } else if (y < VIEW_TOP || y > VIEW_BOT) {
              const pinned = !arriving && tg.pin && !!app?.hasAttribute("data-demo");
              if (!arriving && !pinned) return; // off the visible content after arrival (user scroll): no line
              if (pinned) a *= 1 - (1 - PIN_DIM) * clamp01(Math.max(VIEW_TOP - y, y - VIEW_BOT) / PIN_FADE);
              y = Math.min(VIEW_BOT, Math.max(VIEW_TOP, y));
            }
          }
          let ax = sx + (b.x + tg.x) * s * ks;
          let ay = sy + y * s * ks;
          if (cur && tg.by) {
            // a change of point (the demo's guide moved on) glides from where the head is; screen-local, so the
            // device's own movement is not smoothed
            const lx = ax - sx;
            const ly = ay - sy;
            let gl = glide.current.get(n.id);
            if (p < 1 || !gl) gl = { key: gv, fx: lx, fy: ly, t0: -1, x: lx, y: ly };
            else if (gl.key !== gv) gl = { key: gv, fx: gl.x, fy: gl.y, t0: now, x: gl.x, y: gl.y };
            const k = gl.t0 < 0 ? 1 : sine(clamp01((now - gl.t0) / GLIDE));
            gl.x = gl.fx + (lx - gl.fx) * k;
            gl.y = gl.fy + (ly - gl.fy) * k;
            glide.current.set(n.id, gl);
            ax = sx + gl.x;
            ay = sy + gl.y;
          }
          const nr = note.getBoundingClientRect();
          const nx = px(nr.right + 12);
          const ny = px(nr.top + 13);
          const ey = px(ay);
          let path = `M${nx} ${ny}H${elbow}V${ey}H${px(ax)}`;
          const via = tg.below ? el.querySelector<HTMLElement>(`.ika ${tg.below}`) : null;
          const vb = via ? layoutBox(via, screen, sc) : null;
          if (vb) path = `M${nx} ${ny}H${elbow}V${px(sy + (vb.y + vb.h + 14) * s * ks)}H${px(ax)}V${ey}`;
          const dot = p < 1 ? 0 : dotp;
          html += `<g opacity="${a.toFixed(3)}"><path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - p).toFixed(4)}" d="${path}"/>`;
          if (dot > 0) html += `<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="${(3.5 * (0.6 + 0.4 * easeOut(dot))).toFixed(2)}" opacity="${dot.toFixed(3)}"/>`;
          html += "</g>";
        });
        return html;
      };
      // 4 / 6. old lines fade out (or retract into the note on the way back to the head); new lines draw so that they
      // land at drawEnd together with the device (and, on entry, with the page scroll)
      const out = g.retract ? 1 - sine(clamp01((now - g.prevAt) / g.exitDur)) : clamp01(1 - (now - g.prevAt) / g.exitDur);
      const html =
        (g.prev !== g.act && out > 0 ? (g.retract ? draw(g.prev, () => 1, () => out, 0) : draw(g.prev, () => out, () => 1, 1)) : "") +
        draw(
          g.act,
          () => 1,
          (j) => {
            if (now >= g.drawEnd) return 1;
            const from = g.drawFrom + j * DRAW_GAP; // a 2nd note starts later and still lands at drawEnd
            return sine(clamp01((now - from) / Math.max(1, g.drawEnd - from)));
          },
          rmRef.current ? 1 : clamp01((now - g.drawEnd) / DOT),
          true,
        );
      if (svg.innerHTML !== html) svg.innerHTML = html;
    };
    renderRef.current = render;
    /* the frame loop runs only while the part is on screen (final integration, 2026-12-19): five parts on one page
       must not keep measuring and redrawing off screen. The same observer marks the section data-off, which pauses
       its CSS animations (the Main home ideas marquee kept running while the visitor was in Payment). A margin of one
       viewport keeps the loop warm just before a part arrives, so its first frame is already in place. */
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      render(now);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        el.toggleAttribute("data-off", !e.isIntersecting);
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        if (e.isIntersecting) raf = requestAnimationFrame(frame);
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.removeAttribute("data-off");
      renderRef.current = () => {};
    };
  }, [root, rail, bs, s]);

  /** call right after the page scroll changed in this frame (the stage drive), so both line ends are measured after it */
  return useCallback(() => renderRef.current(performance.now()), []);
}
