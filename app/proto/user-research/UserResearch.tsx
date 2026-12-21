"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useMedia, useReducedMotion } from "../_app/hooks";
import { BODY, HEADING, INDEX, VOC } from "./user-data";
import { useAutoUser } from "./useAutoUser";
import "./user-research.css";

/* Section 03 · User Research — shared implementation (2026-12-14).
   Used by the comparison page (/proto/user-research/refinement, every C+ option) and by the confirmed
   /proto/showcase (UserResearchSection: the user-approved final settings). Content: user-data.ts (verbatim original). */

export const pad2 = (n: number) => String(n).padStart(2, "0");
const EXPOSE = 0.85;

/* ── shared ── */
export function Index({ id }: { id: string }) {
  return (
    <h2 className="ur-index" id={id}>
      <span>{INDEX.number}</span>
      <span className="ur-index__t">{INDEX.title}</span>
    </h2>
  );
}
export function Shell({ k, children, still }: { k: string; children: ReactNode; still?: boolean }) {
  return (
    <section className={`ur ur--${k}`} aria-labelledby={`ur-h-${k}`} data-urr data-still={still || undefined}>
      {children}
    </section>
  );
}

/** one-time exposure reveal (B, C): only [data-rv] below 85% of the viewport at mount are armed; each shows once its top
 *  passes that line (70ms between items exposed together). Direct access never hides visible text; nothing re-hides. */
export function useReveal(root: RefObject<HTMLElement | null>, still: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = [...el.querySelectorAll<HTMLElement>("[data-rv]")];
    if (still) return;
    const vh0 = window.innerHeight;
    items.forEach((n) => {
      if (n.getBoundingClientRect().top > vh0 * EXPOSE) n.dataset.armed = "1";
    });
    let raf = 0;
    const check = () => {
      raf = 0;
      const line = window.innerHeight * EXPOSE;
      let batch = 0;
      for (const n of items) {
        if (!n.dataset.armed || n.dataset.in || n.getBoundingClientRect().top >= line) continue;
        n.style.setProperty("--d", `${batch++ * 70}ms`);
        n.dataset.in = "1";
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      items.forEach((n) => {
        delete n.dataset.armed;
        delete n.dataset.in;
      });
    };
  }, [root, still]);
}

/* ── C+ motion comparison (2026-12-14, NOT confirmed): design is the confirmed C+, only transient translate / opacity /
   highlight differ. original = C+'s per-review exposure reveal (useReveal, unchanged). reveal | focus | highlight share
   one Entrance (section-level) + Sequential Reveal (per review); focus / highlight add a stable "reading" review. */
export type Mo = "original" | "reveal" | "focus" | "highlight" | "deep" | "focused" | "selective";
export const DIM_MOS: Mo[] = ["deep", "focused", "selective"];
export const HL_MOS: Mo[] = ["highlight", "focused", "selective"];
export const DIM0 = 0.35; // non-active number / title (/ body) opacity — exploration value, NOT final (fails AA, see panel)
export const DIM_BODY0 = 0.7; // C++ non-active body

/* ── C+ right-column vertical start (2026-12-14 comparison, NOT confirmed) ──
   original: right column padding-top clamp(96px, 14svh, 160px) (sentence starts well above the left Index).
   index:    sentence top = left Index top (Overview rule: Index and the right column's first element share a top).
   heading:  first VOC title top = left Heading top; sentence + its gap to the list kept above it.
   The left box is a centred 100svh sticky box, so its Index / Heading Y depends on the head's real height (heading
   wraps, svh-based gap). It is measured from layout offsets (offsetTop ignores the entrance translate) and kept in
   --ur-pt by a ResizeObserver: no fixed Y, no breakpoint-specific margin. Off ≤ 900px (stacked layout). */
export type Align = "original" | "index" | "heading";
/** layout Y of n inside anc: sum offsetTop up the offsetParent chain. offsetTop ignores transforms, but a translated
 *  element (entrance / reveal "armed" state) becomes an offsetParent itself, so a single offsetTop is not enough. */
function yTo(n: Element | null | undefined, anc: HTMLElement) {
  let y = 0;
  for (let c = n instanceof HTMLElement ? n : null; c && c !== anc; c = c.offsetParent as HTMLElement | null) y += c.offsetTop;
  return y;
}
/** pending reload restore (see useAlign): read once per page load, kept across an effect re-run */
let restoreRead = false;
let restoring: { key: string; i: number; top: number; until: number } | null = null;
function useAlign(root: RefObject<HTMLElement | null>, align: Align) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || align === "original") return;
    const box = el.querySelector<HTMLElement>(".urcp-l");
    const head = el.querySelector<HTMLElement>(".urcp-head");
    const r = el.querySelector<HTMLElement>(".urcp-r");
    const sentence = r?.querySelector<HTMLElement>(":scope > .ur-body");
    const title = r?.querySelector<HTMLElement>(".urc-item__t");
    if (!box || !head || !r || !sentence || !title) return;
    const narrow = window.matchMedia("(max-width: 900px)");
    const fit = () => {
      if (narrow.matches) return el.style.removeProperty("--ur-pt");
      const target = yTo(align === "index" ? head.firstElementChild : head.children[1], box);
      // distance from the sentence top to the first VOC title top inside the right column
      const lead = align === "index" ? 0 : yTo(title, r) - yTo(sentence, r);
      el.style.setProperty("--ur-pt", `${Math.max(0, Math.round(target - lead))}px`);
    };
    fit();
    /* reload restore (2026-12-14, QA fix): Chrome restores the scroll position while the server HTML is laid out,
       before this hook raises the right column's padding-top (+ useMotion's --ur-need bottom space), so the reading
       position moved down by the padding change (−227px at 1920) and, near the section end, was clamped by the
       shorter document (−674px). Fix: on pagehide, while the section is on screen, keep the top-most visible text
       block (sentence / VOC i) and its viewport Y (layout offsets: no entrance transform). On the next load the
       record is taken once (module-level `restoring`) and, in the first frame after a commit (fit + --ur-need in
       place, before paint), the page scrolls so that block is back at that Y. Absolute target = idempotent: no
       double correction with the browser's own restore. The target stays valid for 1s or until the first input, so
       an effect re-run (dev StrictMode re-runs it after that frame: --ur-pt / --ur-need gone for a moment, the
       browser clamps the scroll again) puts it back once more; any wheel / touch / key / pointer input ends it.
       Only on a reload / back-forward the browser itself restored (scrollRestoration auto, scrollY > 0, section on
       screen, same viewport) and never with ?at= (direct access sets its own position). */
    const key = `ur-restore:${location.pathname}${location.search}`;
    const marks = [sentence, ...r.querySelectorAll<HTMLElement>(".urc-item")];
    const docY = (n: HTMLElement) => yTo(n, document.documentElement);
    if (!restoreRead) {
      restoreRead = true;
      try {
        const saved = sessionStorage.getItem(key);
        sessionStorage.removeItem(key);
        const nav = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
        const s = saved ? (JSON.parse(saved) as { i: number; top: number; w: number; h: number }) : null;
        if (s && (nav === "reload" || nav === "back_forward") && history.scrollRestoration === "auto" && !new URLSearchParams(location.search).has("at") && s.w === window.innerWidth && s.h === window.innerHeight) {
          restoring = { key, i: s.i, top: s.top, until: performance.now() + 1000 };
          const inputs = ["wheel", "touchstart", "keydown", "pointerdown", "mousedown"];
          const end = () => {
            restoring = null;
            inputs.forEach((t) => window.removeEventListener(t, end, true));
          };
          inputs.forEach((t) => window.addEventListener(t, end, { capture: true, passive: true }));
        }
      } catch {}
    }
    const restore = requestAnimationFrame(() => {
      fit(); // current offsets first (this frame runs before the settle frame below)
      const s = restoring;
      if (!s || s.key !== key || !marks[s.i] || performance.now() > s.until || window.scrollY <= 0) return;
      const vh = window.innerHeight;
      const sr = el.getBoundingClientRect();
      if (sr.bottom <= 0 || sr.top >= vh) return;
      const d = Math.round(docY(marks[s.i]) - s.top) - Math.round(window.scrollY);
      if (d) window.scrollBy({ top: d, behavior: "instant" });
      el.setAttribute("data-qa-restore", `${el.getAttribute("data-qa-restore") ?? ""}${d} `); // QA
    });
    const save = () => {
      const vh = window.innerHeight;
      const sr = el.getBoundingClientRect();
      try {
        if (narrow.matches || sr.bottom <= 0 || sr.top >= vh) return sessionStorage.removeItem(key);
        const y = window.scrollY;
        const i = marks.findIndex((n) => docY(n) + n.offsetHeight - y > 0);
        if (i >= 0) sessionStorage.setItem(key, JSON.stringify({ i, top: docY(marks[i]) - y, w: window.innerWidth, h: vh }));
      } catch {}
    };
    window.addEventListener("pagehide", save);
    // offsets can settle after the first layout (web font swap, sticky box) without a size change of the observed nodes
    const raf = requestAnimationFrame(fit);
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    const ro = new ResizeObserver(fit);
    [el, box, head, sentence, title].forEach((n) => ro.observe(n));
    narrow.addEventListener("change", fit);
    return () => {
      live = false;
      window.removeEventListener("pagehide", save);
      cancelAnimationFrame(restore);
      cancelAnimationFrame(raf);
      ro.disconnect();
      narrow.removeEventListener("change", fit);
      el.style.removeProperty("--ur-pt");
    };
  }, [root, align]);
}
const ENTER = 0.3; // entrance starts when the section top reaches 30% of the viewport: in the 1200ms drive the left head settles as the drive lands
const RV_LINE = 0.9; // per-review reveal: review top above 90% of the viewport
const READ = 0.42; // reading line (fraction of viewport height)
const READ_END = 0.82; // the line glides here as the last review reaches the section end, so the last one can be active
const HYST = 24; // px the line may pass a zone edge before the active review changes
const HL_AFTER = 320; // a review can become active this long after its reveal started (= Desk highlight delay)

/* Index-line focus (2026-12-14, user request; used with align=index|heading): the reading line is the stuck left
   Index top. A review stays active until its BODY bottom passes above that line (its title / number passing does not
   release it), then the next one takes over. Down: switch exactly at the line; up: back once the previous body bottom
   is HYST px below the line. The section's bottom space (--ur-need, user-approved 2026-12-14) lets the last review's
   body reach the line at the section end, so the same rule holds for all 12 reviews. Geometry is layout offsets
   (no transforms) cached per resize / font load; a scroll frame reads one rect (the section). */
function useMotion(root: RefObject<HTMLElement | null>, mo: Mo, still: boolean, indexLine = false) {
  /* round-2 dim modes: the review under a moving mouse, keyboard focus inside a review (CSS :focus-within) and a text
     selection inside a review are shown sharp on top of the active one; the active one does not move while a mouse
     selection is being dragged; scrolling clears the hover state so the reading line decides again. */
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || mo === "original" || still) return;
    const sec = el.closest<HTMLElement>("[data-urr]") ?? el;
    const head = el.querySelector<HTMLElement>(".urcp-head");
    const body = el.querySelector<HTMLElement>(".urcp-r > .ur-body");
    const list = el.querySelector<HTMLElement>(".urc-list");
    const items = [...el.querySelectorAll<HTMLElement>(".urc-item")];
    const all = [head, body, ...items].filter((n): n is HTMLElement => !!n);
    const tracks = mo !== "reveal";
    all.forEach((n) => (n.dataset.armed = "1")); // before paint (layout effect): no visible-then-hidden flash
    let entered = false;
    let active: HTMLElement | null = null;
    let raf = 0;
    let timer = 0;
    let selecting = false;
    let hover: HTMLElement | null = null;
    let geo: { L: number; tT: number[]; bB: number[] } | null = null; // L: Index top in the stuck box; tT / bB: section-relative
    const box = el.querySelector<HTMLElement>(".urcp-l");
    const measure = () => {
      const idx = head?.firstElementChild;
      geo = {
        L: box ? yTo(idx, box) : 0,
        tT: items.map((n) => yTo(n.querySelector(".urc-item__t"), sec)),
        bB: items.map((n) => {
          const b = n.querySelector<HTMLElement>(".urc-item__b");
          return yTo(b, sec) + (b?.offsetHeight ?? 0);
        }),
      };
      /* bottom space (2026-12-14, user-approved "A"): when the section bottom reaches the viewport bottom, the last
         review's body bottom must have reached the Index line. Needed space below that body = sticky box height
         (100svh, measured) − L; the last review's own padding below its body counts toward it. The right column's
         padding-bottom becomes max(original clamp, need) in CSS. The padding itself is not part of the sum: no loop. */
      const last = items[items.length - 1];
      if (last && box) {
        const tail = yTo(last, sec) + last.offsetHeight - geo.bB[geo.bB.length - 1];
        el.style.setProperty("--ur-need", `${Math.max(0, Math.ceil(box.offsetHeight - geo.L - tail))}px`);
      }
      return geo;
    };
    let points: number[] = []; // QA: switch scroll positions of the last frame
    const focusIndex = (vh: number, now: number, r: DOMRect) => {
      if (selecting) return;
      const g = geo ?? measure();
      const y = window.scrollY;
      const top = r.top; // section top in the viewport
      // P[i]: scroll position where review i's body bottom meets the line (switch i → i + 1). The section's bottom
      // space (--ur-need, below) makes every P reachable, so the same rule holds down to the last review.
      const P = g.bB.slice(0, -1).map((b) => y + top + b - g.L);
      points = P;
      let raw = P.filter((v) => y >= v).length;
      const cur = active ? items.indexOf(active) : -1;
      // up: hold until HYST px past the boundary — capped at half of the previous review's span so a short span is
      // never skipped
      if (cur > raw && y > P[cur - 1] - Math.min(HYST, (P[cur - 1] - (cur > 1 ? P[cur - 2] : -Infinity)) / 2)) raw = cur;
      // only a review that is on screen: its title above the reveal line and its body not gone above the viewport
      const tTop = top + g.tT[raw];
      const bBot = top + g.bB[raw];
      const n = tTop < vh * RV_LINE && bBot > 0 ? items[raw] : null;
      if (n && n !== active) {
        const at = revealedAt.get(n);
        if (at == null || now < at + HL_AFTER) {
          if (!timer) timer = window.setTimeout(() => ((timer = 0), on()), at == null ? 120 : Math.max(16, at + HL_AFTER - now));
          return;
        }
      }
      setActive(n);
    };
    const revealedAt = new Map<HTMLElement, number>();
    const stagger = new Set<HTMLElement>(); // reviews started by the entrance stagger chain
    const show = (n: HTMLElement, delay: number, now: number, instant = false) => {
      n.style.setProperty("--d", `${delay}ms`);
      n.dataset.in = instant ? "instant" : "1";
      revealedAt.set(n, instant ? -Infinity : now + delay);
      if (!instant) n.dataset.inAt = String(Math.round(now + delay)); // QA
    };
    const setActive = (n: HTMLElement | null) => {
      if (n === active) return;
      active?.removeAttribute("data-active");
      active = n;
      if (n) {
        n.dataset.active = "1";
        n.dataset.activeAt = String(Math.round(performance.now())); // QA
        list?.setAttribute("data-has-active", "");
      } else list?.removeAttribute("data-has-active");
    };
    const focus = (vh: number, now: number) => {
      // text zones: title top → body bottom, split halfway across the gaps between reviews (they tile the list)
      const t = items.map((n) => {
        const a = (n.querySelector(".urc-item__t") ?? n).getBoundingClientRect().top;
        const b = (n.querySelector(".urc-item__b") ?? n).getBoundingClientRect().bottom;
        return [a, b];
      });
      const zone = (i: number) => [i ? (t[i - 1][1] + t[i][0]) / 2 : t[i][0] - 36, i < t.length - 1 ? (t[i][1] + t[i + 1][0]) / 2 : t[i][1] + 40];
      const lastB = t[t.length - 1][1];
      const p = Math.min(1, Math.max(0, 1 - (lastB - vh * 0.85) / (vh * 0.5)));
      const line = vh * (READ + p * (READ_END - READ));
      if (selecting) return; // a selection drag in progress: keep the emphasis where it is
      const cur = active ? items.indexOf(active) : -1;
      if (cur >= 0) {
        const [a, b] = zone(cur);
        if (line >= a - HYST && line <= b + HYST) return; // hysteresis: stay while the line is near the current zone
      }
      let next = -1;
      for (let i = 0; i < items.length; i++) {
        const [a, b] = zone(i);
        if (line >= a && line < b) next = i;
      }
      // arrival correction (2026-12-14): with the right column aligned to the left Heading, VOC 01 can sit below the
      // 42% line when the section lands, so nothing was active until the reader scrolled. While the line is still
      // above the list (= the start of the section), VOC 01 is the reading item once its title is on screen (above
      // the reveal line). Its zone starts where this region ends, so the hand-over to the normal rule keeps VOC 01
      // active without a gap; further down the 42% line + hysteresis decide as before.
      if (next < 0 && line < zone(0)[0] && t[0][0] < vh * RV_LINE) next = 0;
      const n = next >= 0 ? items[next] : null;
      if (n) {
        const at = revealedAt.get(n);
        if (at == null || now < at + HL_AFTER) {
          // not shown long enough yet: re-check without waiting for another scroll event
          if (!timer) timer = window.setTimeout(() => ((timer = 0), on()), at == null ? 120 : Math.max(16, at + HL_AFTER - now));
          return;
        }
      }
      setActive(n);
    };
    const check = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return; // section off screen: nothing runs
      const now = performance.now();
      if (!entered) {
        if (r.top > vh * ENTER) return;
        entered = true;
        sec.dataset.enterAt = String(Math.round(now)); // QA
        let d = 0;
        for (const n of [head, body]) if (n) show(n, (d += n === head ? 0 : 80), now);
        let k = 0;
        for (const n of items) {
          const b = n.getBoundingClientRect();
          if (b.bottom < 0) show(n, 0, now, true);
          else if (b.top < vh * RV_LINE && k < 3) {
            show(n, 160 + k++ * 80, now);
            stagger.add(n);
          }
        }
      }
      let batch = 0;
      for (const n of items) {
        if (n.dataset.in) continue;
        const b = n.getBoundingClientRect();
        if (b.bottom < 0) show(n, 0, now, true); // passed above the viewport unseen (fast scroll): no off-screen motion
        else if (b.top < vh * RV_LINE) {
          // list order (2026-12-14): never start before the previous review's still-pending start (entrance delays
          // are up to 320ms); chain 80ms after it = the entrance stagger. Only pending starts chain: no build-up.
          const prev = revealedAt.get(items[items.indexOf(n) - 1]);
          let after = prev != null && prev > now ? prev + 80 - now : 0;
          // entrance stagger (2026-12-14, QA fix): a review crossing the line while the entrance chain runs (its
          // previous review started < 80ms ago) keeps the 80ms step: at 1440 VOC 02 crossed 13ms after VOC 01's start
          // and started at once. Entrance chain only; reviews met one by one in normal scrolling start as before, and
          // the chain ends at its first ≥ 80ms gap (no build-up).
          if (prev != null && stagger.has(items[items.indexOf(n) - 1]) && prev + 80 > now) {
            after = prev + 80 - now;
            stagger.add(n);
          }
          show(n, Math.max(Math.min(batch++, 2) * 60, after), now);
        }
      }
      if (tracks) {
        if (indexLine) focusIndex(vh, now, r);
        else focus(vh, now);
      }
      if (indexLine) sec.dataset.qaFocus = JSON.stringify({ L: geo?.L, P: points.map(Math.round), y: Math.round(window.scrollY) }); // QA
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const setHover = (n: HTMLElement | null) => {
      if (n === hover) return;
      hover?.removeAttribute("data-hover");
      hover = n;
      n?.setAttribute("data-hover", "");
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || selecting) return;
      setHover(e.target instanceof Element ? e.target.closest<HTMLElement>(".urc-item") : null);
    };
    const onLeave = () => setHover(null);
    const onScroll = () => setHover(null);
    const onDown = (e: PointerEvent) => {
      if (e.button === 0 && e.target instanceof Element && list?.contains(e.target)) selecting = true;
    };
    const onUp = () => {
      if (!selecting) return;
      selecting = false;
      on();
    };
    const onSel = () => {
      const sel = document.getSelection();
      const has = !!sel && !sel.isCollapsed;
      items.forEach((n) => n.toggleAttribute("data-sel", has && sel!.containsNode(n, true)));
    };
    const invalidate = () => {
      measure(); // keeps --ur-need current even while the section is off screen
      on();
    };
    if (indexLine) measure(); // before paint (layout effect): the section has its final height from the start
    const gro = indexLine ? new ResizeObserver(invalidate) : null;
    if (gro) [el, ...(head ? [head] : []), ...(box ? [box] : [])].forEach((n) => gro.observe(n));
    let live = true;
    if (indexLine) document.fonts?.ready.then(() => live && invalidate());
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", invalidate);
    const dims = DIM_MOS.includes(mo);
    if (dims && list) {
      list.addEventListener("pointermove", onMove);
      list.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      document.addEventListener("selectionchange", onSel);
    }
    return () => {
      live = false;
      gro?.disconnect();
      delete sec.dataset.qaFocus;
      el.style.removeProperty("--ur-need");
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", invalidate);
      list?.removeEventListener("pointermove", onMove);
      list?.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("selectionchange", onSel);
      setHover(null);
      items.forEach((n) => n.removeAttribute("data-sel"));
      setActive(null);
      delete sec.dataset.enterAt;
      all.forEach((n) => {
        delete n.dataset.armed;
        delete n.dataset.in;
        delete n.dataset.inAt;
        delete n.dataset.activeAt;
        n.style.removeProperty("--d");
      });
    };
  }, [root, mo, still, indexLine]);
}

/* ── C+ · Editorial Voice refinement (user-selected C, 2026-12-12): left UI on the confirmed sections' rule ──
   Overview / Desk Stage 01: Index + Heading only on the left, right-aligned ending at axis − 56 (gap clamp(20px,
   5.07svh, 54.8px)); the sentence starts the right column at axis + 28. The left box is one viewport tall and sticky,
   its content centred vertically (= Desk Stage 01's centred stage), so it never leaves the section. Right VOC = C. */
export function UserResearchCP({ still, mo = "original", dim = DIM0, dimBody = DIM_BODY0, align = "original" }: { still: boolean; mo?: Mo; dim?: number; dimBody?: number; align?: Align }) {
  const root = useRef<HTMLDivElement>(null);
  const orig = mo === "original";
  useReveal(root, still || !orig);
  useMotion(root, mo, still, align !== "original");
  useAlign(root, align);
  return (
    <Shell k="cp" still={still}>
      <div className="urcp" ref={root} data-mo={orig ? undefined : mo} data-align={align === "original" ? undefined : align} style={DIM_MOS.includes(mo) ? ({ "--dim": dim, "--dim-body": mo === "selective" ? dimBody : dim } as CSSProperties) : undefined}>
        <div className="urcp-l">
          <header className="urcp-head" data-mv={orig ? undefined : ""}>
            <Index id="ur-h-cp" />
            <h3 className="ur-heading">{HEADING}</h3>
          </header>
        </div>
        <div className="urcp-r">
          <p className="ur-body" data-mv={orig ? undefined : ""}>
            {BODY}
          </p>
          <ol className="urc-list">
            {VOC.map((v) => (
              <li key={v.n} className="urc-item" data-rv={orig ? "" : undefined} data-mv={orig ? undefined : ""}>
                <p className="ur-num">VOC {pad2(v.n)}</p>
                <p className="urc-item__t">{HL_MOS.includes(mo) ? <span className="urc-hl">{v.title}</span> : v.title}</p>
                <p className="urc-item__b">{v.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Shell>
  );
}

/* ── confirmed /proto/showcase section (user-approved final, 2026-12-14) ──
   C+ Editorial Voice · B Heading Alignment · C+ Focused Highlight · non-active 30% · left sticky Index focus line ·
   dynamic bottom space. Reduced Motion / ≤ 900px: no entrance, reveal, focus, marker or extra bottom space (still).
   Desk Research Stage 02 → User Research: common 1200ms Sine Auto Complete (useAutoUser); native scroll inside.
   Direct access ?at=ur (after the Cover / Formation layout settles, like ?at=overview | s1 | s2). */
export const UR_FINAL = { mo: "focused", dim: 0.3, align: "heading" } as const satisfies { mo: Mo; dim: number; align: Align };
export default function UserResearchSection() {
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  useAutoUser("[data-urs] .ur--cp", still ? null : 1200);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("at") !== "ur") return;
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>("[data-urs] [data-urr]");
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    }, 700);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="hy" data-urs>
      <UserResearchCP still={still} mo={UR_FINAL.mo} dim={UR_FINAL.dim} align={UR_FINAL.align} />
    </div>
  );
}
