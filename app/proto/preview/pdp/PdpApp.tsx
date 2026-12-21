"use client";

import Image from "next/image";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { StatusBar, TabBar } from "../../_app/IkeaHomeApp";
import { icons } from "../../_app/data";

/* Section 06 · Preview — Product Detail Page live app (exploration 2026-12-19; NOT adopted).
   Source = the To-Be in Figma section 7 "06 Preview" (54:933): phone 61:1343 "Category design 05-portrait 3" (raw
   1419 × 2796, 3.023 px per app px, screen left 120 / top 122) and the full-page capture 61:1606 "Category design 05
   (preview) 1" (raw 818 × 4096 = 390 × 1953 app px, k 2.097; the node shows its lower 65% under the phone).
   Page 2 (54:1884) holds the As-Is app captures (KakaoTalk_…) and the same To-Be mockups; nothing newer exists.
   The originals are flattened mockups: photos and the 3 icons without a library match were cut out of them
   (.qa/preview/pdp/cut.js → public/preview/pdp), every text is set live and verbatim. Geometry (page y, app px, ink):
   hero photo 181–397 · carousel dots 450–454 (5, first active) · 3D / 공간에서 보기 pills 469–500 · name 512–528 ·
   3 bullets 548 / 566 / 584 · price 622–638, rating 5 stars (4.5) + (53) · divider 671 · 사이즈 옵션 705 · options
   734–781 (3 × 102, first selected) · divider 814 · 제품 설명 | 치수 848 · description 881 / 902 / 923 (3 lines, cut
   with …) · divider 970 · 상품평 997 · 3 photos 1032–1152 (the 3rd runs off the screen) · divider 1170 · 이용 가능한
   서비스 1203 · 조립 서비스 1240 / 1264 (the 2nd service is cut by the screen edge: only 「수거 서비」「기존 매트」 are
   known → kept as the cut image) · divider 1317 · IKEA에서 누리는 더 많은 혜택 1346 · 마음을 바꿔도 괜찮아요 1386 /
   1413 · divider 1464 · accessory card 1489–1703 (3 products, the 3rd cut by the card: kept as the cut image) · 관련 제품
   card from 1720 (photos only: names and prices sit under the floating bar in the original and are not legible) ·
   floating 구매하기 bar 720–764 (fixed) + cart/like circle 18–62. Nothing outside these is drawn; lists that would
   reveal unknown content (photos, services, accessories) do not scroll sideways. */

export type PdpApi = {
  /** scroll the page (vertical) to y (Sine) */
  vs: (y: number, dur?: number) => Promise<void>;
  /** page scrollTop / max */
  y: () => number;
  max: () => number;
  stop: () => void;
};

const F = "/preview/pdp";
export const PDP_PAGE_H = 1953; // the original capture, app px
const BULLETS = ["쿠션형 침대프레임", "비슬레 다크그레이", "120×200 cm"] as const;
const SIZES = [
  { s: "120×200 cm", p: "₩139,900" },
  { s: "140×200 cm", p: "₩149,900" },
  { s: "160×200 cm", p: "₩159,900" },
] as const;
/* verbatim, set in the original's own 3 rows (61:1606 breaks inside words: 「침대헤 / 드가」, 「만 / 한」), so the
   rows never depend on font metrics; the screen reader gets the sentence whole (aria-label) */
const DESC_ROWS = [
  "SLATTUM 슬라툼 침대프레임은 부드러운 쿠션형의 패딩 처리된 침대헤",
  "드가 있어 스타일리시하고 심플한 라인을 완성해 줍니다. 누구나 좋아할 만",
  "한 제품으로 전체 프레임이 한 패키지로 제공되기 때문에 집에 가져가기...",
] as const;
const DESC = DESC_ROWS.join("");
const ACC = [
  { key: "acc-1", name: ["ISRANUNKEL", "이스라눙켈"], price: "₩49,900" },
  { key: "acc-2", name: ["LAPPTÅTEL 랍토텔"], price: "₩6,900" },
] as const;

const sineIO = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

function Stars() {
  return (
    <span className="ikd-stars" aria-label="평점 4.5">
      {[0, 1, 2, 3].map((i) => (
        <Image key={i} src={icons.star} alt="" width={16} height={16} unoptimized />
      ))}
      {/* the original's half-filled star (the library starHalf is an outline only) */}
      <Image src={`${F}/star-half.svg`} alt="" width={16} height={16} unoptimized />
    </span>
  );
}
const Chevron = ({ d = "right", size = 20, w = 2.2 }: { d?: "left" | "right" | "down"; size?: number; w?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    <path d={d === "left" ? "M15 4.5 7.5 12 15 19.5" : d === "down" ? "M4.5 8.5 12 16l7.5-7.5" : "M9 4.5 16.5 12 9 19.5"} />
  </svg>
);

export default function PdpApp({
  apiRef,
  reduced = false,
  guide = false,
  from,
  label,
  style,
}: {
  apiRef?: RefObject<PdpApi | null>;
  reduced?: boolean;
  /** guide demo: structure guides are rendered (order markers, spacing bands, card outline); shown via data-g */
  guide?: boolean;
  /** push entry: the screen the PDP is pushed over (the PLP screen at the tap) */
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
  const out = () => say("이번 프로토타입 범위 밖이에요");
  const [size, setSize] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const tw = useRef<{ raf: number; done: () => void } | null>(null);
  const stop = useCallback(() => {
    if (!tw.current) return;
    cancelAnimationFrame(tw.current.raf);
    tw.current.done();
    tw.current = null;
  }, []);
  useEffect(() => stop, [stop]);
  const vsTo = useCallback(
    (y: number, dur = 760) =>
      new Promise<void>((res) => {
        stop();
        const el = page.current;
        if (!el) return res();
        const from = el.scrollTop;
        const to = Math.min(el.scrollHeight - el.clientHeight, Math.max(0, y));
        if (Math.abs(to - from) < 0.5) return res();
        if (reduced || dur <= 0) {
          el.scrollTop = to;
          return res();
        }
        const t0 = performance.now();
        const run = { raf: 0, done: res };
        const step = (now: number) => {
          const t = Math.min(1, (now - t0) / dur);
          el.scrollTop = from + (to - from) * sineIO(t);
          if (t < 1) run.raf = requestAnimationFrame(step);
          else {
            tw.current = null;
            res();
          }
        };
        run.raf = requestAnimationFrame(step);
        tw.current = run;
      }),
    [reduced, stop],
  );

  /* hand-over (the PLP rule): direct input stops the demo's page tween and announces pv:user; the page scrolls natively
     (overscroll contained), a vertical wheel on the fixed chrome is consumed so it never moves a portfolio stage */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const take = (e: Event) => {
      if (e.type === "keydown" && !/^(Arrow|Page|Home|End| |Enter|Tab)/.test((e as KeyboardEvent).key)) return;
      if (e.type === "wheel" && (e as WheelEvent).ctrlKey) return;
      stop();
      el.dispatchEvent(new CustomEvent("pv:user", { bubbles: true }));
    };
    const eat = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      if (e.target instanceof Node && page.current?.contains(e.target)) return;
      e.preventDefault();
    };
    const evs = ["wheel", "pointerdown", "touchstart", "keydown"] as const;
    evs.forEach((t) => el.addEventListener(t, take, { capture: true, passive: true }));
    el.addEventListener("wheel", eat, { passive: false });
    return () => {
      evs.forEach((t) => el.removeEventListener(t, take, { capture: true }));
      el.removeEventListener("wheel", eat);
    };
  }, [stop]);

  useImperativeHandle(
    apiRef,
    () => ({
      vs: vsTo,
      y: () => page.current?.scrollTop ?? 0,
      max: () => (page.current ? page.current.scrollHeight - page.current.clientHeight : 0),
      stop,
    }),
    [vsTo, stop],
  );

  return (
    <div className="ika ikd" ref={rootRef} data-guide={guide || undefined} style={style} role="region" aria-label={label}>
      <div className="ika-device">
        <div className="ika-screen ikd-screen">
          <div className="ikd-page">
            <div className="ika-scroll ikd-scroll" ref={page}>
              <div className="ikd-len" style={{ height: PDP_PAGE_H }} aria-hidden="true" />
              {/* step markers for the callout engine: device scroll = offsetTop − 104 */}
              <span className="ikd-mod" data-mod="d-top" style={{ top: 104 }} aria-hidden="true" />
              <span className="ikd-mod" data-mod="d-gap" style={{ top: 488 }} aria-hidden="true" />
              <span className="ikd-mod" data-mod="d-rv" style={{ top: 766 }} aria-hidden="true" />
              <span className="ikd-mod" data-mod="d-acc" style={{ top: 1270 }} aria-hidden="true" />

              <div className="ikd-hero">
                <Image src={`${F}/hero.png`} alt="IDANÄS 이다네스 침대프레임" width={390} height={245} unoptimized priority />
              </div>
              <div className="ikd-dots" aria-label="이미지 1 / 5">
                <i data-on="" />
                <i />
                <i />
                <i />
                <i />
              </div>
              <button type="button" className="ikd-pill ikd-pill--3d" onClick={out}>
                <Image src={`${F}/ic-3d.png`} alt="" width={26} height={28} unoptimized />
                3D로 보기
              </button>
              <button type="button" className="ikd-pill ikd-pill--ar" onClick={out}>
                <Image src={`${F}/ic-ar.png`} alt="" width={26} height={28} unoptimized />
                공간에서 보기
              </button>

              <div className="ikd-info" data-sec="info">
                <h4 className="ikd-name">IDANÄS 이다네스</h4>
                <ul className="ikd-bul">
                  {BULLETS.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <p className="ikd-price">
                  <small>₩</small>
                  {SIZES[size].p.slice(1)}
                </p>
                <p className="ikd-rate">
                  <Stars />
                  <span>(53)</span>
                </p>
              </div>
              <hr className="ikd-hr" style={{ top: 671 }} />
              <h5 className="ikd-h" style={{ top: 701 }} data-sec="size">
                사이즈 옵션
              </h5>
              <div className="ikd-sizes" role="radiogroup" aria-label="사이즈 옵션">
                {SIZES.map((o, i) => (
                  <button key={o.s} type="button" role="radio" aria-checked={size === i} className="ikd-size" onClick={() => setSize(i)}>
                    <span>{o.s}</span>
                    <b>{o.p}</b>
                  </button>
                ))}
              </div>
              <hr className="ikd-hr" style={{ top: 814 }} />
              <div className="ikd-dhead" data-sec="desc">
                <h5>제품 설명</h5>
                <i aria-hidden="true" />
                <button type="button" onClick={out}>
                  치수
                </button>
                <button type="button" className="ikd-more" aria-label="제품 설명 펼치기" onClick={out}>
                  <Chevron d="down" size={22} />
                </button>
              </div>
              <p className="ikd-desc">
                <span className="ikd-sr">{DESC}</span>
                {DESC_ROWS.map((r) => (
                  <span key={r} aria-hidden="true">
                    {r}
                  </span>
                ))}
              </p>
              <hr className="ikd-hr" style={{ top: 970 }} />
              <button type="button" className="ikd-rhead" data-sec="rv" onClick={out}>
                <b>상품평</b>
                <Stars />
                <span>(53)</span>
                <Chevron size={22} />
              </button>
              <div className="ikd-rv" role="list" aria-label="사진 후기">
                {[1, 2, 3].map((k) => (
                  <button key={k} type="button" className="ikd-rv__img" role="listitem" aria-label={`사진 후기 ${k}`} onClick={out}>
                    <Image src={`${F}/rv-${k}.png`} alt="" width={k === 3 ? 118 : 121} height={124} unoptimized />
                  </button>
                ))}
              </div>
              <hr className="ikd-hr" style={{ top: 1170 }} />
              <h5 className="ikd-h" style={{ top: 1199 }}>
                이용 가능한 서비스
              </h5>
              <div className="ikd-svc" style={{ top: 1236 }}>
                <Image src={`${F}/ic-asm.png`} alt="" width={24} height={24} unoptimized />
                <b>조립 서비스</b>
                <span>IDANÄS 이다네스 조립을 전문적으로 받아보세요.</span>
              </div>
              <Image className="ikd-svc2" src={`${F}/svc-2.png`} alt="" width={72} height={50} unoptimized />
              <hr className="ikd-hr" style={{ top: 1317 }} />
              <h5 className="ikd-h" style={{ top: 1342 }}>
                IKEA에서 누리는 더 많은 혜택
              </h5>
              <div className="ikd-svc" style={{ top: 1383 }}>
                <Image src={`${F}/ic-ret.png`} alt="" width={24} height={24} unoptimized />
                <b>마음을 바꿔도 괜찮아요.</b>
                <span>365일 이내에 반품하면 전액 환불해 드립니다.</span>
              </div>
              <hr className="ikd-hr" style={{ top: 1464 }} />
              <div className="ikd-card ikd-card--acc" data-sec="acc">
                <button type="button" className="ikd-card__head" onClick={out}>
                  IDANÄS 이다네스와 어울리는 악세서리 제품들
                  <Chevron size={20} w={2.4} />
                </button>
                <div className="ikd-acc">
                  {ACC.map((p) => (
                    <button key={p.key} type="button" className="ikd-acc__item" onClick={out} aria-label={`${p.name.join(" ")}, ${p.price}`}>
                      <Image src={`${F}/${p.key}.png`} alt="" width={100} height={60} unoptimized />
                      <span className="ikd-acc__name">
                        {p.name.map((n) => (
                          <span key={n}>{n}</span>
                        ))}
                      </span>
                      <b>{p.price}</b>
                    </button>
                  ))}
                  <Image className="ikd-acc__cut" src={`${F}/acc-3.png`} alt="" width={77} height={138} unoptimized />
                </div>
              </div>
              <div className="ikd-card ikd-card--rel">
                <button type="button" className="ikd-card__head" onClick={out}>
                  관련 제품
                  <Chevron size={20} w={2.4} />
                </button>
                <Image className="ikd-rel" src={`${F}/rel.png`} alt="" width={364} height={68} unoptimized />
              </div>

              {/* callout slots + guide layer, inside the page scroller (they ride the page scroll) */}
              <span className="ikd-slot ikd-slot--info" aria-hidden="true" />
              <span className="ikd-slot ikd-slot--gap" aria-hidden="true" />
              <span className="ikd-slot ikd-slot--rv" aria-hidden="true" />
              <span className="ikd-slot ikd-slot--card" aria-hidden="true" />
              <span className="ikd-slot ikd-slot--prod" aria-hidden="true" />
              <div className="ikd-guides" aria-hidden="true">
                {/* 15 · the order the annotation names: 주요정보 → 제품설명 → 상품평 → 관련상품 */}
                <span className="ikd-order" data-k="1" />
                <span className="ikd-order" data-k="2" />
                <span className="ikd-order" data-k="3" />
                <span className="ikd-order" data-k="4" />
                {/* 16 · the even gaps between the information groups (measured) */}
                {[
                  [638, 705],
                  [781, 848],
                  [936, 997],
                  [1152, 1203],
                  [1279, 1346],
                  [1426, 1489],
                ].map(([a, b]) => (
                  <span key={a} className="ikd-gap" style={{ top: a, height: b - a }} />
                ))}
                {/* 18 · the card outline */}
                <span className="ikd-outline" />
              </div>
            </div>
            <div className="ikd-buy" data-sec="buy" data-float="">
              <button type="button" className="ikd-buy__like" aria-label="장바구니 · 위시리스트" onClick={out}>
                <Image src={`${F}/ic-cartlike.svg`} alt="" width={28} height={28} unoptimized />
              </button>
              <button type="button" className="ikd-buy__cta" onClick={out}>
                구매하기 <span>{SIZES[size].p}</span>
              </button>
            </div>
            <div className="ika-top ikd-top">
              <StatusBar />
              <div className="ikp-bar">
                <button type="button" className="ikp-back" aria-label="뒤로 (상품 목록)" onClick={() => say("상품 목록으로 돌아가기는 이번 시연 범위 밖이에요")}>
                  <Chevron d="left" size={24} />
                </button>
                <div className="ikp-caps">
                  <button type="button" className="ika-iconbtn" aria-label="카메라 검색" onClick={out}>
                    <Image src={icons.camera} alt="" width={32} height={32} unoptimized />
                  </button>
                  <button type="button" className="ika-iconbtn" aria-label="장바구니" onClick={out}>
                    <Image src={icons.cart} alt="" width={32} height={32} unoptimized />
                  </button>
                </div>
              </div>
            </div>
            <div className="ika-bottom" data-mod="tabbar">
              <TabBar tab="category" onTab={(t) => t !== "category" && say("이 Part에서는 상품 상세 화면을 시연해요")} onSearch={out} />
            </div>
          </div>
          {/* after the page in DOM order (z-index puts it under): the callout engine takes the FIRST .ika-scroll of the
              part, which must be the PDP's own, not the inert PLP's */}
          {from && (
            <div className="ikd-from" aria-hidden="true" inert>
              {from}
            </div>
          )}
          <div className="ika-toast-wrap" aria-live="polite">
            {toast && (
              <p key={toast.id} className="ika-toast">
                {toast.text}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
