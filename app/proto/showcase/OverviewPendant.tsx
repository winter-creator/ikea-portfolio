"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import "./overview-pendant.css";

/* ── Overview · 08-A+ Photorealistic pendant (FINAL, user-approved 2026-12-12) ──
   Layout = the user's edited Figma 07-E (Design Refinement 46:676). The centre axis is a pendant lamp's cord; the lamp
   comes down it while the Showcase → Overview scroll runs, and the text follows the lamp:
   - Process paragraphs appear once the shade has fully passed them (Light Reveal, process half).
   - The lamp comes to rest at PD_LEAD of the scroll, switches from the OFF photo to the ON photo, and its light spreads
     from the rim over the purpose (circular mask), which completes before the section arrives.
   Everything is read from the scroll position only (no timers), so reverse scroll, an interrupted Auto Complete, a
   scrollbar drag, a reload and a resize all land on the state of that position. Reduced Motion / direct access = the
   final state. Approved settings only: shade 88px, Light Reveal, PD_LEAD 0.85, scroll-linked + visible-range remap.
   The motion rule is the one prototyped as 08-A+ in /proto/overview/refinement (pd-ap), written here for one lamp:
   the straight cord makes the path maths a single line (no SVG path sampling). */

const P1 = ["IKEA App은 상품 탐색과 구매를 지원하는 공식 애플리케이션으로, 멤버십 연동과", "AR 시뮬레이션 등 다양한 기능을 제공하고 있습니다."];
const P2 = ["그러나 실제 사용자 평가는 상품 이미지와 정보 접근성은 비교적 우수하다는 평가를 받지만,", "탐색 과정의 직관성이 부족하고 구매 절차가 길며 반복적이라는 점이", "주요 불편 요소로 지적되고 있습니다."];
const GOAL = ["따라서 IKEA App의 VOC 조사를 바탕으로 한", "탐색 구조 단순화와 구매 과정 최적화를 위한", "리디자인을 진행하였습니다."];
const lines = (ls: string[]) => ls.map((l, i) => (i ? [<br key={i} />, l] : l));

/* Lamp profile measured on public/overview/pendant-photo.png (408×258; the OFF photo is registered to it pixel for
   pixel): visible shade x 14–394 (381px), cord x 199–208 (10px, centred), shade shoulder at y ≈ 100, rim at y ≈ 240. */
const SHADE = 100 / 258;
const RIM = 240 / 258;
const FEATHER = 96; // soft edge of the purpose's light reveal (px, = --feather in CSS)
const LEAD = 0.85; // share of the scroll at which the lamp comes to rest
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** layout position (offsetTop/Left chain): ignores transforms */
function absPos(n: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let c: HTMLElement | null = n; c; c = c.offsetParent as HTMLElement | null) {
    x += c.offsetLeft;
    y += c.offsetTop;
  }
  return { x, y };
}

function usePendantMotion(box: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = box.current;
    const sec = el?.closest("section");
    const body = el?.querySelector<HTMLElement>(".ovp__body");
    const anchor = el?.querySelector<HTMLElement>(".ovp__lamp");
    if (!el || !sec || !body || !anchor) return;
    const p1 = el.querySelector<HTMLElement>(".ovp__p1")!;
    const p2 = el.querySelector<HTMLElement>(".ovp__p2")!;
    const goal = el.querySelector<HTMLElement>(".ovp__goal p")!;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let geo: { key: string; T: number; L: number; lh: number; a1: number; a2: number; w: number; wg: number; rmax: number } | null = null;

    const measure = () => {
      const vh = window.innerHeight;
      const lh = body.offsetHeight;
      const b = absPos(el);
      const y0 = absPos(sec).y - b.y; // section top (cord start) in box px
      const T = absPos(anchor).y - b.y; // lamp top at rest
      const key = [vh, lh, y0, T, el.offsetWidth].join();
      if (geo?.key === key) return geo;
      const L = T - y0;
      const gp = absPos(goal);
      const bx = absPos(anchor).x - b.x + anchor.offsetWidth / 2 - (gp.x - b.x);
      const by = T + RIM * lh - (gp.y - b.y); // light source: centre of the rim
      goal.style.setProperty("--bx", `${bx.toFixed(1)}px`);
      goal.style.setProperty("--by", `${by.toFixed(1)}px`);
      // a paragraph is clear once the shade's shoulder (the part wider than the 28px gap) has passed its last line
      const clear = (n: HTMLElement) => absPos(n).y - b.y + n.offsetHeight - SHADE * lh;
      geo = {
        key,
        T,
        L,
        lh,
        a1: clear(p1),
        a2: clear(p2),
        w: 0.1 * vh,
        wg: Math.max(40, (1 / LEAD - 1) * L * 0.8), // the purpose takes 80% of the scroll left after rest
        rmax: Math.hypot(Math.max(bx, goal.offsetWidth - bx), goal.offsetHeight - by),
      };
      return geo;
    };
    const ease = (k: number) => 1 - (1 - k) ** 3;

    const paint = () => {
      raf = 0;
      const g = measure();
      const vh = window.innerHeight;
      const s = clamp01(1 - sec.getBoundingClientRect().top / vh);
      let f = 1;
      let v = Infinity;
      if (!rm.matches && s < 0.995) {
        // scroll-linked, capped so the whole lamp stays on screen (visible-range remap); rest at LEAD of the scroll
        const limit = vh - el.getBoundingClientRect().top - 0.06 * vh - g.lh; // lowest tip y that keeps the lamp visible
        f = Math.min(1, s / LEAD, g.L > 0 ? clamp01((limit - (g.T - g.L)) / g.L) : 1);
        // virtual tip: runs on past rest at the same rate, so the purpose stays on the scroll clock
        v = f < 0.999 ? g.T - g.L + f * g.L : g.T + Math.max(0, s / LEAD - 1) * g.L;
      }
      body.style.transform = `translateY(${(f >= 0.999 ? 0 : (f - 1) * g.L).toFixed(1)}px)`;
      const k1 = clamp01((v - g.a1) / g.w);
      const k2 = clamp01((v - g.a2) / g.w);
      const kg = clamp01((v - g.T) / g.wg);
      p1.style.setProperty("--e", ease(k1).toFixed(3));
      p2.style.setProperty("--e", ease(k2).toFixed(3));
      goal.style.setProperty("--rad", `${(ease(kg) * (g.rmax + FEATHER)).toFixed(1)}px`);
      el.style.setProperty("--lit", ease(clamp01(kg * 1.6)).toFixed(3)); // OFF → ON photo + warm light, ahead of the text
      el.dataset.f = f.toFixed(4); // QA read-out (and arms the lamp: hidden until the first paint)
      el.dataset.v = Number.isFinite(v) ? v.toFixed(1) : "end";
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const ro = new ResizeObserver(on);
    ro.observe(el);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    rm.addEventListener("change", on);
    document.fonts?.ready.then(on);
    on();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      rm.removeEventListener("change", on);
    };
  }, [box]);
}

/** Inner content of the Overview section. The section itself (crossfade --r, Auto Complete) belongs to the caller. */
export default function OverviewPendant({ headingId }: { headingId: string }) {
  const box = useRef<HTMLDivElement>(null);
  usePendantMotion(box);
  return (
    <div ref={box} className="ovp">
      <header className="ovp__head">
        <h2 id={headingId} className="ovp__index">
          <span>01</span>
          <span className="ovp__index-title">Overview</span>
        </h2>
        <h3 className="ovp__title">
          <span>IKEA</span> <span>RE-Design</span>
        </h3>
      </header>
      <div className="ovp__process">
        <p className="ovp__p1">{lines(P1)}</p>
        <p className="ovp__p2">{lines(P2)}</p>
      </div>
      <div className="ovp__goal">
        <p>{lines(GOAL)}</p>
      </div>
      <div className="ovp__lamp" aria-hidden="true">
        <div className="ovp__body">
          <span className="ovp__cord" />
          <span className="ovp__light" />
          {/* both photos load with the page (eager, same size → same srcset pick), so the switch never waits */}
          <Image className="ovp__img" src="/overview/pendant-photo-off.png" alt="" width={408} height={258} loading="eager" />
          <Image className="ovp__img ovp__on" src="/overview/pendant-photo.png" alt="" width={408} height={258} loading="eager" />
        </div>
      </div>
    </div>
  );
}
