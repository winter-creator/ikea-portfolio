"use client";

import Image from "next/image";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { StatusBar } from "../../_app/IkeaHomeApp";
import { icons } from "../../_app/data";

/* Section 06 · Preview — Payment Page live app (exploration 2026-12-19; NOT adopted).
   Source (corrected by the user 2026-12-19) = Figma frame 69:744 "Payment design(preview)" (390 × 1169, live layers),
   NOT 69:556 "Payment design" (390 × 844: the same top, everything below 734 hidden under the fixed bottom). Section 7
   shows 69:744 under the phone as the crop 69:865 (its lower 65.1 %, page y 408–1169, scale 0.8923) — that is where
   annotations 20–24 land. Assets come from the frame (public/preview/pay: product.png, ic-minus / ic-plus.svg,
   divider.svg); text is set live and verbatim. Geometry (page y, app px, from the frame's boxes):
   top bar (shared PLP / PDP bar) · product card 118–396 (photo 134–294, IDANÄS 이다네스 298, option line 319, stepper
   348–380, 총 금액 ₩139,900 353–375) · form card 416–872: 수령인 432 · 연락처 488 · 이메일 544 · address 600 (+ 주소검색
   295–358) · 상세 주소 656 · 배송 방법 선택 712 (value 132–358) · 출고 예정일 선택 768 (value 144–358) · 비대면 배송 서비스
   824 (check box 32 / 830) · 주문 요약 892 (제품 933 · 배송 서비스 955 · 부가세 977 · divider 1003 · 총 주문금액 1015) ·
   fixed bottom 1059–1169 = screen 734–844 (IKEA Family row 746, 총 결제금액 775, home indicator 831).
   The page scrolls inside the screen (P7): 1169 long, max 325 — at the end the summary sits 24 px above the bottom.
   Simulation only (portfolio): nothing is sent or stored; 결제 never pays; the demo never types or clicks.
   Quantity (approved interaction): 제품 = ₩139,900 × n (derived). 배송 서비스 ₩40,000, 부가세 ₩13,910 and the Family
   discount ₩11,000 (= 193,810 − 182,810) are the original's values for n = 1 and are KEPT as they are for n > 1 — the
   frame gives no rule for them (assumption, reported; one place: PRICE). 비대면 배송 서비스 is a real check box. The
   delivery method (user decision 2026-12-19): a demo-only option list — the original's 택배 배송 plus two options
   marked 시연 that exist only in this prototype (no fee, no rule, the amounts do not change). The dispatch date shows
   the original's single value. */

export type PayApi = {
  vs: (y: number, dur?: number) => Promise<void>;
  y: () => number;
  max: () => number;
  stop: () => void;
  /** Live Demo (22): open / close the delivery menu as a tap would, without moving keyboard focus into the device */
  shipMenu: (open: boolean) => void;
};

const F = "/preview/pay";
export const PAY_PAGE_H = 1169;
const PRICE = { unit: 139900, ship: 40000, vat: 13910, family: 11000, max: 9 } as const;
const won = (v: number) => v.toLocaleString("ko-KR");
const ROWS = [
  { k: "name", label: "수령인", type: "text" },
  { k: "tel", label: "연락처", type: "tel" },
  { k: "mail", label: "이메일", type: "email", ph: "example@email.com" },
] as const;
const sineIO = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
/* delivery method: the original's value + demo-only options (NOT real IKEA delivery options; no fee, no rule) */
const SHIPS = [
  { v: "택배 배송", demo: false },
  { v: "일반 배송", demo: true },
  { v: "희망일 배송", demo: true },
] as const;

const Chevron = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 4.5 7.5 12 15 19.5" />
  </svg>
);
const Won = ({ v, s }: { v: number; s?: string }) => (
  <span className={s}>
    <small>￦</small>
    {won(v)}
  </span>
);

export default function PayApp({
  apiRef,
  reduced = false,
  guide = false,
  from,
  label,
  style,
}: {
  apiRef?: RefObject<PayApi | null>;
  reduced?: boolean;
  /** guide demo: structure guides are rendered (row markers, same-style outlines); shown via data-g */
  guide?: boolean;
  /** push entry: the screen the Payment page is pushed over (the PDP screen at the 구매하기 tap) */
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
  const [vals, setVals] = useState<Record<string, string>>({ name: "김현준", tel: "010 - 1234 - 5678", mail: "", addr: "", addr2: "" });
  const set = (k: string, v: string) => setVals((p) => ({ ...p, [k]: v }));
  const [qty, setQty] = useState(1);
  const [contactless, setContactless] = useState(false);
  const prod = PRICE.unit * qty;
  const total = prod + PRICE.ship + PRICE.vat;
  const opt = () => say("원본에 다른 선택지가 없어, 이번 시연은 원본 값으로 보여 드려요");
  const [ship, setShip] = useState(0);
  const [menu, setMenu] = useState(false);
  const shipBtn = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const demoMenu = useRef(false); // opened by the Live Demo: focus stays on the page (keyboard scroll keeps working)
  useEffect(() => {
    if (!menu) return;
    if (!demoMenu.current) menuRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
    const out = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !shipBtn.current?.contains(e.target as Node)) setMenu(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      shipBtn.current?.focus();
    };
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("keydown", key);
    };
  }, [menu]);
  const pick = (i: number) => {
    setShip(i);
    setMenu(false);
    shipBtn.current?.focus();
    if (SHIPS[i].demo) say("시연용 선택지예요 · 실제 배송 옵션이 아니고 금액은 바뀌지 않아요");
  };

  /* page scroll (P7): the demo's tween + the visitor's own native scroll */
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
        const a = el.scrollTop;
        const b = Math.min(el.scrollHeight - el.clientHeight, Math.max(0, y));
        if (Math.abs(b - a) < 0.5) return res();
        if (reduced || dur <= 0) {
          el.scrollTop = b;
          return res();
        }
        const t0 = performance.now();
        const run = { raf: 0, done: res };
        const step = (now: number) => {
          const t = Math.min(1, (now - t0) / dur);
          el.scrollTop = a + (b - a) * sineIO(t);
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
  useImperativeHandle(
    apiRef,
    () => ({
      vs: vsTo,
      y: () => page.current?.scrollTop ?? 0,
      max: () => (page.current ? page.current.scrollHeight - page.current.clientHeight : 0),
      stop,
      shipMenu: (open: boolean) => {
        demoMenu.current = open;
        setMenu(open);
      },
    }),
    [vsTo, stop],
  );

  /* hand-over (the PLP / PDP rule): direct input stops the demo's page tween and announces pv:user (the demo resumes
     after 3 s); a vertical wheel on the fixed chrome is consumed so it never moves a portfolio stage */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const take = (e: Event) => {
      if (e.type === "keydown" && !/^(Arrow|Page|Home|End| |Enter|Tab)/.test((e as KeyboardEvent).key) && !(e.target instanceof HTMLInputElement)) return;
      if (e.type === "wheel" && (e as WheelEvent).ctrlKey) return;
      stop();
      el.dispatchEvent(new CustomEvent("pv:user", { bubbles: true }));
    };
    const eat = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      if (e.target instanceof Node && page.current?.contains(e.target)) return;
      e.preventDefault();
    };
    const evs = ["wheel", "pointerdown", "touchstart", "keydown", "input"] as const;
    evs.forEach((t) => el.addEventListener(t, take, { capture: true, passive: true }));
    el.addEventListener("wheel", eat, { passive: false });
    return () => {
      evs.forEach((t) => el.removeEventListener(t, take, { capture: true }));
      el.removeEventListener("wheel", eat);
    };
  }, [stop]);

  return (
    <div className="ika ikq" ref={rootRef} data-guide={guide || undefined} style={style} role="region" aria-label={label}>
      <div className="ika-device">
        <div className="ika-screen ikq-screen">
          <div className="ikq-page">
            <div className="ika-scroll ikq-scroll" ref={page}>
              <div className="ikq-len" style={{ height: PAY_PAGE_H }} aria-hidden="true" />
              {/* step markers for the callout engine: device scroll = offsetTop − 104 (clamped to the page end 325) */}
              <span className="ikq-mod" data-mod="q-top" style={{ top: 104 }} aria-hidden="true" />
              <span className="ikq-mod" data-mod="q-sum" style={{ top: 429 }} aria-hidden="true" />

              <section className="ikq-card ikq-card--prod" aria-label="주문 상품">
                <Image className="ikq-photo" src={`${F}/product.png`} alt="IDANÄS 이다네스 침대프레임" width={160} height={160} unoptimized priority />
                <h4 className="ikq-name">IDANÄS 이다네스</h4>
                <p className="ikq-opt">쿠션형 침대프레임,비슬레 다크그레이, 120x200 cm</p>
                <div className="ikq-step" role="group" aria-label="수량">
                  <button type="button" aria-label="수량 줄이기" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>
                    <Image src={`${F}/ic-minus.svg`} alt="" width={32} height={32} unoptimized />
                  </button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" aria-label="수량 늘리기" disabled={qty >= PRICE.max} onClick={() => setQty((q) => Math.min(PRICE.max, q + 1))}>
                    <Image src={`${F}/ic-plus.svg`} alt="" width={32} height={32} unoptimized />
                  </button>
                </div>
                <p className="ikq-total">
                  <span>총 금액</span>
                  <b>
                    <small>￦</small>
                    {won(prod)}
                  </b>
                </p>
              </section>

              <form className="ikq-card ikq-card--form" aria-label="배송 정보" onSubmit={(e) => e.preventDefault()} autoComplete="off">
                {ROWS.map((r) => (
                  <div key={r.k} className={`ikq-row ikq-row--${r.k}`}>
                    <label className="ikq-lab" htmlFor={`ikq-${r.k}`}>
                      {r.label}
                    </label>
                    <input
                      id={`ikq-${r.k}`}
                      className="ikq-f"
                      type={r.type}
                      autoComplete="off"
                      value={vals[r.k]}
                      placeholder={"ph" in r ? r.ph : undefined}
                      onChange={(e) => set(r.k, e.target.value)}
                    />
                  </div>
                ))}
                <div className="ikq-row ikq-row--addr">
                  <input className="ikq-f" aria-label="주소" value={vals.addr} placeholder="도로명, 지번, 건물명 검색" onChange={(e) => set("addr", e.target.value)} autoComplete="off" />
                  <button type="button" className="ikq-lab ikq-btn" onClick={() => say("주소 검색은 이번 프로토타입 범위 밖이에요")}>
                    주소검색
                  </button>
                </div>
                <div className="ikq-row ikq-row--addr2">
                  <input className="ikq-f" aria-label="상세 주소" value={vals.addr2} placeholder="상세 주소" onChange={(e) => set("addr2", e.target.value)} autoComplete="off" />
                </div>
                <div className="ikq-row ikq-row--ship">
                  <button
                    ref={shipBtn}
                    type="button"
                    className="ikq-lab ikq-btn ikq-ship"
                    aria-haspopup="listbox"
                    aria-expanded={menu}
                    aria-controls="ikq-ships"
                    onClick={() => {
                      demoMenu.current = false;
                      setMenu((m) => !m);
                    }}
                  >
                    배송 방법 선택
                  </button>
                  <span className="ikq-val">{SHIPS[ship].v}</span>
                </div>
                {menu && (
                  <div className="ikq-menu" ref={menuRef}>
                    <p className="ikq-menu__note">시연용 선택지 · 실제 배송 옵션과 무관해요</p>
                    <div id="ikq-ships" role="listbox" aria-label="배송 방법 (시연용)">
                      {SHIPS.map((o, i) => (
                        <button
                          key={o.v}
                          type="button"
                          role="option"
                          aria-selected={ship === i}
                          className="ikq-menu__opt"
                          onClick={() => pick(i)}
                          onKeyDown={(e) => {
                            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                            e.preventDefault();
                            const n = (i + (e.key === "ArrowDown" ? 1 : SHIPS.length - 1)) % SHIPS.length;
                            (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
                          }}
                        >
                          <span>{o.v}</span>
                          <em>{o.demo ? "시연" : "원본"}</em>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="ikq-row ikq-row--date">
                  <button type="button" className="ikq-lab ikq-btn ikq-date" onClick={opt}>
                    출고 예정일 선택
                  </button>
                  <span className="ikq-val">2025/06/17 14:00 ~ 20:00</span>
                </div>
                <label className="ikq-row ikq-row--check">
                  <input type="checkbox" className="ikq-check" checked={contactless} onChange={(e) => setContactless(e.target.checked)} />
                  <span>비대면 배송 서비스</span>
                </label>
              </form>

              <section className="ikq-sum" aria-label="주문 요약">
                <h4>주문 요약</h4>
                <dl>
                  <div>
                    <dt>제품</dt>
                    <dd>
                      <Won v={prod} />
                    </dd>
                  </div>
                  <div>
                    <dt>배송 서비스</dt>
                    <dd>
                      <Won v={PRICE.ship} />
                    </dd>
                  </div>
                  <div>
                    <dt>부가세</dt>
                    <dd>
                      <Won v={PRICE.vat} />
                    </dd>
                  </div>
                </dl>
                <Image className="ikq-div" src={`${F}/divider.svg`} alt="" width={326} height={1} unoptimized />
                <p className="ikq-sum__total">
                  <b>총 주문금액</b>
                  <Won v={total} s="ikq-sum__amt" />
                </p>
              </section>

              {/* guide layer (dm = guide / flow), page coordinates */}
              <div className="ikq-guides" aria-hidden="true">
                {[454, 510, 566, 622, 678].map((y, i) => (
                  <span key={y} className="ikq-mark" data-k={i + 1} style={{ top: y - 7 }} />
                ))}
              </div>
              {/* callout slots: the left gutter beside each target row (the PDP convention: x 8, never across text) */}
              <span className="ikq-slot ikq-slot--name" aria-hidden="true" />
              <span className="ikq-slot ikq-slot--tel" aria-hidden="true" />
              <span className="ikq-slot ikq-slot--addr2" aria-hidden="true" />
              <span className="ikq-slot ikq-slot--sum" aria-hidden="true" />
            </div>

            <div className="ikq-bottom" data-float="">
              <button type="button" className="ikq-fam" onClick={() => say("IKEA Family 가입은 이번 프로토타입 범위 밖이에요")}>
                <span className="ikq-fam__join">IKEA Family에 가입 시</span>
                <span className="ikq-fam__lab">할인 적용 금액</span>
                <Won v={total - PRICE.family} s="ikq-fam__amt" />
              </button>
              <button type="button" className="ikq-pay" onClick={() => say("포트폴리오 시연 화면이에요 · 실제 결제는 진행되지 않아요")}>
                <b>총 결제금액</b>
                <Won v={total} />
              </button>
              <i className="ikq-home" aria-hidden="true" />
              <span className="ikq-slot ikq-slot--fam" aria-hidden="true" />
            </div>
            <div className="ika-top ikq-top">
              <StatusBar />
              <div className="ikp-bar">
                <button type="button" className="ikp-back" aria-label="뒤로 (상품 상세)" onClick={() => say("상품 상세로 돌아가기는 이번 시연 범위 밖이에요")}>
                  <Chevron />
                </button>
                <div className="ikp-caps">
                  <button type="button" className="ika-iconbtn" aria-label="카메라 검색" onClick={() => say("이번 프로토타입 범위 밖이에요")}>
                    <Image src={icons.camera} alt="" width={32} height={32} unoptimized />
                  </button>
                  <button type="button" className="ika-iconbtn" aria-label="장바구니" onClick={() => say("이번 프로토타입 범위 밖이에요")}>
                    <Image src={icons.cart} alt="" width={32} height={32} unoptimized />
                  </button>
                </div>
              </div>
            </div>
          </div>
          {/* after the page in DOM order (z-index puts it under): the callout engine takes the FIRST .ika-scroll */}
          {from && (
            <div className="ikq-from" aria-hidden="true" inert>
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
