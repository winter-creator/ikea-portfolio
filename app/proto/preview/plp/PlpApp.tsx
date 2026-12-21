"use client";

import Image from "next/image";
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { StatusBar, TabBar } from "../../_app/IkeaHomeApp";
import { icons } from "../../_app/data";

/* Section 06 · Preview — Product Listing Page live app (exploration 2026-12-18; NOT adopted).
   Source: original Figma section 7 "06 Preview" (54:933) PLP part — phone 60:193 "Category design 04" (raw 1419 ×
   2796, 3.023 px per app px, screen left 120 / top 122 raw), annotation images 60:222 (subcategory strip, raw 3932 ×
   376) and 60:425 (best-seller cards, raw 1916 × 968). The originals are flattened mockups, so the product photos were
   cut out of them (.qa/preview/plp/extract.js → public/preview/plp). Geometry measured on the phone raw (app px):
   top bar buttons 52–96 (back 44 circle at 16 · camera + cart capsule 88 at right 16 = the To-Be GNB capsule);
   title 「침대」 ink 114–135; subcategory strip: item pitch 103, first centre 63.5, image box 77 × 46 at 166, label
   ink 224–235; filter chips 269–303 (사이즈 16–83 · 가격 92–147 · 색상 156–212 · 유형 220–276 · 평점 284–340 · filter
   icon 359–377); 「베스트셀러 >」 ink 340–358, #0095E0; cards pitch 165, first centre 90.3, image 115 wide at 385–477,
   name ink 499–513, 3 description lines 527 / 543 / 560 (#666), price ink 583–596; second row images 655–724,
   names 756–771 (everything below is under the tab bar in the original and unknown — not invented). */

export type PlpApi = {
  /** scroll a horizontal list to item i (sub: subcategory, best: card) */
  hs: (which: "sub" | "best", i: number, dur?: number) => Promise<void>;
  /** scroll the page (vertical) to y (Sine) — the demo's way home after a hand-over */
  vs: (y: number, dur?: number) => Promise<void>;
  /** page scrollTop */
  y: () => number;
  stop: () => void;
};

const F = "/preview/plp";
export const SUBS = [
  { key: "single", label: "슈퍼싱글/1인용침대" },
  { key: "double", label: "더블/퀸/킹침대" },
  { key: "sofabed", label: "소파베드" },
  { key: "storage", label: "수납침대/서랍형침대" },
  { key: "kids", label: "어린이/길이조절침대" },
  { key: "bunk", label: "벙커침대/2층침대" },
  { key: "cushion", label: "쿠션형침대" },
  { key: "daybed", label: "데이베드" },
  { key: "divan", label: "디반침대" },
] as const;
/* the three best-seller cards (60:425, verbatim). Images keep their own ratio (contain), never stretched. */
export const BEST = [
  { key: "idanas", name: "IDANÄS 이다네스", desc: ["수납침대", "군나레드 다크그레이", "120×200 cm"], price: "₩129,900" },
  { key: "slattum", name: "SLATTUM 슬라툼", desc: ["쿠션형 침대프레임", "비슬레 다크그레이", "120×200 cm"], price: "₩139,900" },
  { key: "songesand", name: "SONGESAND 송에산드", desc: ["침대프레임+수납상자2", "화이트/루뢰위", "120×200 cm"], price: "₩264,000" },
] as const;
const ROW2 = [
  { key: "tallasen", name: "TÄLLÅSEN 텔로센" },
  { key: "tufjord", name: "TUFJORD 투피오르드" },
] as const;
const CHIPS = ["사이즈", "가격", "색상", "유형", "평점"] as const;

export const SUB_PITCH = 103;
export const CARD_PITCH = 165;
const sineIO = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const sineOut = (t: number) => Math.sin((Math.PI * t) / 2);

/* snap-off flag with an owner token (same fix as CategoryApp): only the latest tween clears it */
let freeSeq = 0;
const freeOn = (el: HTMLElement) => (el.dataset.free = String(++freeSeq));
const freeOff = (el: HTMLElement, tok: string) => {
  if (el.dataset.free === tok) delete el.dataset.free;
};

function useTweens(reduced: boolean) {
  const runs = useRef(new Map<string, { raf: number; done: () => void }>());
  const stop = useCallback((key?: string) => {
    for (const [k, r] of runs.current) {
      if (key && k !== key) continue;
      cancelAnimationFrame(r.raf);
      r.done();
      runs.current.delete(k);
    }
  }, []);
  const tween = useCallback(
    (key: string, dur: number, ease: (t: number) => number, f: (v: number) => void) =>
      new Promise<void>((res) => {
        stop(key);
        if (reduced || dur <= 0) {
          f(1);
          return res();
        }
        const t0 = performance.now();
        const entry = { raf: 0, done: res };
        const step = (now: number) => {
          const t = Math.min(1, (now - t0) / dur);
          f(ease(t));
          if (t < 1) entry.raf = requestAnimationFrame(step);
          else {
            runs.current.delete(key);
            res();
          }
        };
        entry.raf = requestAnimationFrame(step);
        runs.current.set(key, entry);
      }),
    [reduced, stop],
  );
  useEffect(() => () => stop(), [stop]);
  return { tween, stop };
}

const Chevron = ({ d = "left", size = 24, w = 2.2 }: { d?: "left" | "right"; size?: number; w?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    <path d={d === "left" ? "M15 4.5 7.5 12 15 19.5" : "M9 4.5 16.5 12 9 19.5"} />
  </svg>
);
const FilterIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="#9a9a9a" strokeWidth="1.6" strokeLinecap="round">
    <path d="M2 5.5h18M2 11h18M2 16.5h18" />
    <circle cx="14.5" cy="5.5" r="2.4" fill="#fff" />
    <circle cx="7.5" cy="11" r="2.4" fill="#fff" />
    <circle cx="13" cy="16.5" r="2.4" fill="#fff" />
  </svg>
);

function SubItem({ s, onTap }: { s: (typeof SUBS)[number]; onTap: () => void }) {
  return (
    <button type="button" className="ikp-sub__item" onClick={onTap}>
      <span className="ikp-sub__img">
        <Image src={`${F}/sub-${s.key}.png`} alt="" width={77} height={46} unoptimized />
      </span>
      <span className="ikp-sub__label">{s.label}</span>
    </button>
  );
}
function Card({ p, onTap }: { p: (typeof BEST)[number]; onTap: () => void }) {
  return (
    <button type="button" className="ikp-card" onClick={onTap} aria-label={`${p.name}, ${p.desc.join(", ")}, ${p.price}`}>
      <span className="ikp-card__img" data-part="img">
        <Image src={`${F}/prod-${p.key}.png`} alt="" width={115} height={92} unoptimized />
      </span>
      <span className="ikp-card__name" data-part="name">{p.name}</span>
      <span className="ikp-card__desc" data-part="desc">
        {p.desc.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </span>
      <span className="ikp-card__price" data-part="price">{p.price}</span>
    </button>
  );
}

/** a horizontal list: snap + a wheel that steps one item per notch with the demo's Sine (same rule as the Category
 *  room wheel, fix 2026-12-18); the vertical wheel is mapped to it, so a mouse can browse it too */
function useWheelStep(ref: RefObject<HTMLDivElement | null>, pitch: number, go: (i: number, dur: number, ease: (t: number) => number) => Promise<void>) {
  const target = useRef<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let acc = 0;
    let last = -Infinity;
    let first = true;
    let gdir = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (horiz && !e.shiftKey) return; // trackpad sideways: native scroll + snap (finger-follow)
      e.preventDefault();
      const raw = horiz ? e.deltaX : e.deltaY;
      const dy = e.deltaMode === 1 ? raw * 40 : e.deltaMode === 2 ? raw * 390 : raw;
      const now = performance.now();
      if (now - last > 160 || Math.sign(dy) !== gdir) {
        gdir = Math.sign(dy);
        acc = 0;
        first = true;
      }
      last = now;
      acc += dy;
      const th = first ? 24 : 100;
      if (Math.abs(acc) < th) return;
      const d = Math.sign(acc);
      acc -= d * th;
      first = false;
      const max = Math.round((el.scrollWidth - el.clientWidth) / pitch + 0.49);
      const cur = target.current ?? Math.round(el.scrollLeft / pitch);
      const to = Math.min(max, Math.max(0, cur + d));
      const toLeft = Math.min(el.scrollWidth - el.clientWidth, to * pitch);
      if (to === target.current || Math.abs(el.scrollLeft - toLeft) < 0.5) return;
      const moving = target.current != null;
      target.current = to;
      const dist = Math.abs(toLeft - el.scrollLeft) / pitch;
      void go(to, Math.max(240, 420 * Math.min(1.4, dist)), moving ? sineOut : sineIO).then(() => {
        if (target.current === to) target.current = null;
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [ref, pitch, go]);
  return target;
}

export default function PlpApp({
  apiRef,
  reduced = false,
  bleed = false,
  guide = false,
  from,
  label,
  style,
}: {
  apiRef?: RefObject<PlpApi | null>;
  reduced?: boolean;
  /** layout bleed: the two horizontal lists continue outside the device on the right (as the original 60:222 / 60:425) */
  bleed?: boolean;
  /** guide demo: structure guides are rendered (rows of 13, reading order of 14); shown by the part via data-guide */
  guide?: boolean;
  /** push entry: the screen the PLP is pushed over (the Category screen at the tap) */
  from?: ReactNode;
  label: string;
  style?: CSSProperties;
}) {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const toastId = useRef(0);
  const say = (text: string) => setToast({ id: ++toastId.current, text });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  const rootRef = useRef<HTMLDivElement>(null);
  const sub = useRef<HTMLDivElement>(null);
  const best = useRef<HTMLDivElement>(null);
  const ghostSub = useRef<HTMLDivElement>(null);
  const ghostBest = useRef<HTMLDivElement>(null);
  const { tween, stop } = useTweens(reduced);

  // bleed: the ghost rows outside the device follow the real lists' scrollLeft
  const page = useRef<HTMLDivElement>(null);
  const sync = useCallback(() => {
    const y = page.current?.scrollTop ?? 0;
    if (ghostSub.current && sub.current) {
      ghostSub.current.style.transform = `translateX(${-sub.current.scrollLeft}px)`;
      (ghostSub.current.parentElement as HTMLElement).style.transform = `translateY(${-y}px)`; // bleed rows ride the page scroll
    }
    if (ghostBest.current && best.current) {
      ghostBest.current.style.transform = `translateX(${-best.current.scrollLeft}px)`;
      (ghostBest.current.parentElement as HTMLElement).style.transform = `translateY(${-y}px)`;
    }
    if (best.current) rootRef.current?.toggleAttribute("data-bs", best.current.scrollLeft > 2);
  }, []);
  useLayoutEffect(sync, [sync, bleed]);

  const hsTo = useCallback(
    (which: "sub" | "best", i: number, dur = 700, ease: (t: number) => number = sineIO) => {
      const el = (which === "sub" ? sub : best).current;
      if (!el) return Promise.resolve();
      const pitch = which === "sub" ? SUB_PITCH : CARD_PITCH;
      const from = el.scrollLeft;
      const to = Math.min(el.scrollWidth - el.clientWidth, Math.max(0, i * pitch));
      const tok = freeOn(el);
      return tween(which, dur, ease, (v) => {
        el.scrollLeft = from + (to - from) * v;
        sync();
      }).then(() => freeOff(el, tok));
    },
    [tween, sync],
  );
  const vsTo = useCallback(
    (y: number, dur = 760) => {
      const el = page.current;
      if (!el) return Promise.resolve();
      const from = el.scrollTop;
      const to = Math.min(el.scrollHeight - el.clientHeight, Math.max(0, y));
      if (Math.abs(to - from) < 0.5) return Promise.resolve();
      return tween("v", dur, sineIO, (v) => {
        el.scrollTop = from + (to - from) * v;
        sync();
      });
    },
    [tween, sync],
  );
  const goSub = useCallback((i: number, d: number, e: (t: number) => number) => hsTo("sub", i, d, e), [hsTo]);
  const goBest = useCallback((i: number, d: number, e: (t: number) => number) => hsTo("best", i, d, e), [hsTo]);
  const subTarget = useWheelStep(sub, SUB_PITCH, goSub);
  const bestTarget = useWheelStep(best, CARD_PITCH, goBest);

  /* hand-over (same rule as Category, 2026-12-18): direct input stops the running list tweens at once and announces
     `pv:user`, so the part's Live Demo pauses and later resumes from where the visitor left the app.
     Vertical page scroll (2026-12-19): the list scrolls natively (overscroll contained, so the page stage drive treats
     it as an inner scroll); a vertical wheel on the fixed chrome (top bar, tab bar) is consumed, so input over the
     device never moves a portfolio stage, as in the other parts. */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const take = (e: Event) => {
      if (e.type === "keydown" && !/^(Arrow|Page|Home|End| |Enter|Tab)/.test((e as KeyboardEvent).key)) return;
      if (e.type === "wheel" && (e as WheelEvent).ctrlKey) return;
      const t = e.target instanceof Node ? e.target : null;
      const own = e.type === "wheel" && t;
      if (!(own && sub.current?.contains(t))) {
        stop("sub");
        subTarget.current = null;
      }
      if (!(own && best.current?.contains(t))) {
        stop("best");
        bestTarget.current = null;
      }
      stop("v"); // the visitor scrolls the page: the demo's way home stops where it is
      el.dispatchEvent(new CustomEvent("pv:user", { bubbles: true }));
    };
    const eat = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      if (e.target instanceof Node && page.current?.contains(e.target)) return; // the page scroll is native
      e.preventDefault();
    };
    const evs = ["wheel", "pointerdown", "touchstart", "keydown"] as const;
    evs.forEach((t) => el.addEventListener(t, take, { capture: true, passive: true }));
    el.addEventListener("wheel", eat, { passive: false });
    return () => {
      evs.forEach((t) => el.removeEventListener(t, take, { capture: true }));
      el.removeEventListener("wheel", eat);
    };
  }, [stop, subTarget, bestTarget]);

  useImperativeHandle(apiRef, () => ({ hs: (w, i, d) => hsTo(w, i, d), vs: vsTo, y: () => page.current?.scrollTop ?? 0, stop: () => stop() }), [hsTo, vsTo, stop]);

  const subRow = (tapOk: boolean) =>
    SUBS.map((s) => <SubItem key={s.key} s={s} onTap={() => tapOk && say(`‘${s.label}’ 목록은 이번 프로토타입 범위 밖이에요`)} />);
  const cardRow = (tapOk: boolean) =>
    BEST.map((p) => <Card key={p.key} p={p} onTap={() => tapOk && say("상품 상세(PDP)는 다음 Part에서 이어져요")} />);

  return (
    <div className="ika ikp" ref={rootRef} data-guide={guide || undefined} style={style} role="region" aria-label={label}>
      <div className="ika-device">
        <div className="ika-screen ikp-screen">
          {from && (
            <div className="ikp-from" aria-hidden="true" inert>
              {from}
            </div>
          )}
          <div className="ikp-page">
            <div className="ika-top ikp-top">
              <StatusBar />
              <div className="ikp-bar">
                <button type="button" className="ikp-back" aria-label="뒤로 (카테고리)" onClick={() => say("카테고리로 돌아가기는 이번 시연 범위 밖이에요")}>
                  <Chevron />
                </button>
                <div className="ikp-caps">
                  <button type="button" className="ika-iconbtn" aria-label="카메라 검색">
                    <Image src={icons.camera} alt="" width={32} height={32} unoptimized />
                  </button>
                  <button type="button" className="ika-iconbtn" aria-label="장바구니">
                    <Image src={icons.cart} alt="" width={32} height={32} unoptimized />
                  </button>
                </div>
              </div>
            </div>
            <div className="ika-scroll ikp-scroll" ref={page} onScroll={sync}>
              <h4 className="ikp-title">침대</h4>
              <div className="ikp-hs ikp-sub" ref={sub} onScroll={sync} role="list" aria-label="침대 하위 카테고리">
                {subRow(true)}
              </div>
              <div className="ikp-chips" role="group" aria-label="필터">
                {CHIPS.map((c) => (
                  <button key={c} type="button" className="ikp-chip" onClick={() => say(`‘${c}’ 필터는 이번 프로토타입 범위 밖이에요`)}>
                    {c}
                  </button>
                ))}
                <button type="button" className="ikp-filter" aria-label="필터 전체" onClick={() => say("필터는 이번 프로토타입 범위 밖이에요")}>
                  <FilterIcon />
                </button>
              </div>
              <h5 className="ikp-h">
                베스트셀러 <Chevron d="right" size={22} w={2.4} />
              </h5>
              <div className="ikp-hs ikp-best" ref={best} onScroll={sync} role="list" aria-label="베스트셀러">
                {cardRow(true)}
              </div>
              <div className="ikp-row2" aria-hidden="true">
                {ROW2.map((p) => (
                  <div key={p.key} className="ikp-card ikp-card--peek">
                    <span className="ikp-card__img">
                      <Image src={`${F}/prod-${p.key}.png`} alt="" width={115} height={70} unoptimized />
                    </span>
                    <span className="ikp-card__name">{p.name}</span>
                  </div>
                ))}
              </div>
              {/* callout slots + guide layer: outside the horizontal lists (layout-stable against their scrollLeft) but
                  inside the page scroller, so lines and guides ride the vertical scroll with the content (2026-12-19) */}
              <span className="ikp-slot ikp-slot--sub" aria-hidden="true" />
              <span className="ikp-slot ikp-slot--info" aria-hidden="true" />
              <span className="ikp-slot ikp-slot--card" aria-hidden="true" />
              <div className="ikp-guides" aria-hidden="true">
                <span className="ikp-gl" data-row="name" />
                <span className="ikp-gl" data-row="desc" />
                <span className="ikp-gl" data-row="price" />
                <span className="ikp-order" data-k="1">1</span>
                <span className="ikp-order" data-k="2">2</span>
                <span className="ikp-order" data-k="3">3</span>
              </div>
            </div>
            <div className="ika-bottom" data-mod="tabbar">
              <TabBar tab="category" onTab={(t) => t !== "category" && say("이 Part에서는 상품 목록 화면을 시연해요")} onSearch={() => say("검색은 이번 프로토타입 범위 밖이에요")} />
            </div>
          </div>
          <div className="ika-toast-wrap" aria-live="polite">
            {toast && (
              <p key={toast.id} className="ika-toast">
                {toast.text}
              </p>
            )}
          </div>
        </div>
        {bleed && (
          <div className="ikp-bleed" aria-hidden="true">
            <div className="ikp-bleed__row ikp-bleed__row--sub">
              <div className="ikp-sub ikp-bleed__track" ref={ghostSub}>
                {subRow(false)}
              </div>
            </div>
            <div className="ikp-bleed__row ikp-bleed__row--best">
              <div className="ikp-best ikp-bleed__track" ref={ghostBest}>
                {cardRow(false)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
