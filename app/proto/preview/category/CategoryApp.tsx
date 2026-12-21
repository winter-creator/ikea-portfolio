"use client";

import Image from "next/image";
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { StatusBar, TabBar } from "../../_app/IkeaHomeApp";
import { icons } from "../../_app/data";

/* Section 06 · Preview — Category Page live app (2026-12-18, exploration; NOT adopted).
   Source: original Figma section 7 "06 Preview" (54:933) — Category design 01 (60:116 / 54:1929, 제품 tab, product
   wheel), 02 (54:1931, 침대/매트리스 expanded into its subcategory card, the image of annotation 60:188) and 03 (60:117 /
   54:1935, 공간별 쇼핑 tab, room wheel). The originals are flattened phone mockups only, so the icons, subcategory
   thumbnails and room photos were cut out of them (.qa/preview/cat/extract.js → public/preview/category).
   Geometry measured on the 1419 px raws (≈ 3.015 px per app px): header promo row 50–98, tabs centre 114, underline
   131.5; product wheel line y 427 (pill 44 tall, pitch 52, width 358 − 23.5·|d|, fill 255/255/219/160/96/56/46);
   expanded card 359 × 356 (title + 4 × 3 grid, rows 97, columns 82); room wheel line y 462 (card 240 × 141, gap 12,
   ±1 101 / ±2 60.5 / ±3 40 tall, far edge narrower, dimmed 1 / 1 / .84 / .63). */

export type CatTab = "prod" | "room" | "promo";
export type CatApi = {
  /** centre a product category on the wheel line */
  center: (key: string, dur?: number) => Promise<void>;
  /** defaults = the confirmed demo; the PLP hand-off passes a shorter centring lead / open time */
  expand: (lead?: number, dur?: number) => Promise<void>;
  collapse: () => Promise<void>;
  /** centre room i (2–4) */
  room: (i: number, dur?: number, ease?: (t: number) => number) => Promise<void>;
  /** room index currently on the line */
  roomAt: () => number;
  /** product key currently on the line */
  prodAt: () => string;
  /** cancel running tweens */
  stop: () => void;
  open: () => string | null;
};

const F = "/preview/category";
export const PRODUCTS = [
  { key: "plant", label: "화분/식물" },
  { key: "light", label: "조명" },
  { key: "smart", label: "홈스마트" },
  { key: "storage", label: "수납/정리" },
  { key: "desk", label: "책상/책상의자" },
  { key: "bed", label: "침대/매트리스" },
  { key: "outdoor", label: "아웃도어/야외용품" },
  { key: "sofa", label: "소파 / 암체어" },
  { key: "rug", label: "러그/매트/데크" },
  { key: "deco", label: "홈데코/장식품" },
] as const;
const SUBS = [
  ["bed", "침대"], ["mattress", "매트리스"], ["bedding", "침구"], ["nightstand", "침대협탁"],
  ["bedstorage", "침대수납"], ["headboard", "침대헤드"], ["base", "매트리스\n베이스"], ["slats", "침대갈빗살"],
  ["legs", "침대다리"], ["bedset", "매트리스 포함\n침대"], ["headcover", "침대헤드커버"], ["bedroomset", "침실가구세트"],
] as const;
/* Room cards (fixed 2026-12-18 after an original-vs-render comparison): in 54:1935 every card is a WINDOW onto a photo
   at one constant scale — the label is 14 px on the 40 px card and on the 141 px card alike. So the photo is never
   stretched to the card: it keeps its own ratio (w × h = the native size cut from the mockup, app px), is centred,
   and is only enlarged uniformly when the card is bigger than the cut. The label is live text (Noto Sans KR 600 14,
   #fff, measured on the mockup), removed from the photos (.qa/preview/cat/extract-rooms2.js). */
export const ROOMS = [
  { key: "gaming", label: "게이밍룸", w: 176.8, h: 38.8 },
  { key: "kitchen", label: "주방", w: 208, h: 59.4 },
  { key: "kids", label: "어린이 IKEA", w: 237.8, h: 99.8 },
  { key: "living", label: "거실", w: 240.5, h: 139.6 },
  { key: "balcony", label: "베란다/야외공간", w: 237.8, h: 99.5 },
  { key: "bath", label: "화장실", w: 208, h: 59.4 },
  { key: "dining", label: "다이닝룸", w: 176.8, h: 39.5 },
] as const;
/* only these rooms can sit on the line: the others exist only as heavily compressed mockup crops (≤ 60 px tall),
   too soft at the centre size — open until the original room photos are available */
export const ROOM_MIN = 2;
export const ROOM_MAX = 4;

const COPIES = 3;
const N = PRODUCTS.length;
const PITCH = 52; // pill 44 + gap 8
const LINE = 427 - 140; // wheel line in the pane (pane top = 140)
const CARD_H = 356;
const FILL = [255, 255, 219, 160, 96, 56, 46];
const R_PITCH = 152;
const R_LINE = 462 - 140;
const R_H = [141, 101, 60.5, 40, 28];
const R_Y = [0, 133, 225.75, 288, 334];
const R_NEAR = [240, 237, 207, 176, 150];
const R_FAR = [240, 214, 193, 166, 140];
const R_DIM = [1, 1, 0.84, 0.63, 0.5];

/* snap-off flag with an owner token (fix 2026-12-18): a tween that replaced another used to have its flag deleted by
   the old tween's late `.then` (a microtask after the new one set it), so mandatory snap came back mid-tween and
   every scrollTop write snapped to the next card — a 152 px jump per frame. Only the latest owner clears it now. */
let freeSeq = 0;
const freeOn = (el: HTMLElement) => (el.dataset.free = String(++freeSeq));
const freeOff = (el: HTMLElement, tok: string) => {
  if (el.dataset.free === tok) delete el.dataset.free;
};

const lerpT = (t: number[], a: number) => {
  const i = Math.min(t.length - 2, Math.floor(a));
  const f = Math.min(1, a - i);
  return t[i] + (t[i + 1] - t[i]) * f;
};
export const sineIO = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const drawer = (t: number) => 1 - Math.pow(1 - t, 3.2);

/** rounded trapezoid (top width wt, bottom width wb, centred in w) as an SVG path for clip-path */
function trap(w: number, h: number, wt: number, wb: number, r: number) {
  const p = [
    [(w - wt) / 2, 0],
    [(w + wt) / 2, 0],
    [(w + wb) / 2, h],
    [(w - wb) / 2, h],
  ];
  r = Math.min(r, h / 2 - 0.5);
  let d = "";
  for (let i = 0; i < 4; i++) {
    const [x0, y0] = p[(i + 3) % 4];
    const [x1, y1] = p[i];
    const [x2, y2] = p[(i + 1) % 4];
    const l1 = Math.hypot(x1 - x0, y1 - y0);
    const l2 = Math.hypot(x2 - x1, y2 - y1);
    const a = [x1 + ((x0 - x1) / l1) * r, y1 + ((y0 - y1) / l1) * r];
    const b = [x1 + ((x2 - x1) / l2) * r, y1 + ((y2 - y1) / l2) * r];
    d += `${i ? "L" : "M"}${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${x1.toFixed(1)} ${y1.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  return `path("${d}Z")`;
}

/** one rAF tween per key; a new one on the same key cancels the old (its promise resolves) */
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

export default function CategoryApp({
  tab: tabProp,
  onTab,
  fixedTab,
  tr = "slide",
  apiRef,
  reduced = false,
  label,
  style,
}: {
  tab?: CatTab;
  onTab?: (t: CatTab) => void;
  /** pair layout: the device shows one tab only */
  fixedTab?: boolean;
  tr?: "slide" | "fade";
  apiRef?: RefObject<CatApi | null>;
  reduced?: boolean;
  label: string;
  style?: CSSProperties;
}) {
  const [tabState, setTabState] = useState<CatTab>(tabProp ?? "prod");
  const tab = tabProp ?? tabState;
  const pickTab = (t: CatTab) => {
    if (fixedTab) return;
    setTabState(t);
    onTab?.(t);
  };
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const say = (text: string) => setToast({ id: Date.now(), text });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  const wheel = useRef<HTMLDivElement>(null);
  const rooms = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const open = useRef<{ i: number; h: number } | null>(null); // expanded pill (index in the 3 copies) + its height
  const { tween, stop } = useTweens(reduced);

  /* ── product wheel: width / fill by the distance (in items) from the line ── */
  const paint = useCallback(() => {
    const w = wheel.current;
    if (!w) return;
    const o = open.current;
    const items = w.querySelectorAll<HTMLElement>(".ikc-pill");
    let oc = 0;
    if (o) {
      const e = items[o.i];
      oc = e.offsetTop + e.offsetHeight / 2 - w.scrollTop - LINE;
    }
    items.forEach((el, i) => {
      let delta = el.offsetTop + el.offsetHeight / 2 - w.scrollTop - LINE;
      if (o && i !== o.i) delta -= oc + Math.sign(i - o.i) * ((o.h - 44) / 2);
      const a = Math.abs(delta) / PITCH;
      const fill = Math.round(lerpT(FILL, Math.min(6, a)));
      el.style.setProperty("--w", `${Math.max(150, 358 - 23.5 * a).toFixed(1)}px`);
      el.style.setProperty("--f", `rgb(${fill} ${fill} ${fill})`);
    });
  }, []);
  /** index (in the copies) whose centre is nearest the line */
  const nearest = () => {
    const w = wheel.current!;
    let best = 0;
    let bd = Infinity;
    w.querySelectorAll<HTMLElement>(".ikc-pill").forEach((el, i) => {
      const d = Math.abs(el.offsetTop + el.offsetHeight / 2 - w.scrollTop - LINE);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  };
  const centreTop = (i: number) => {
    const el = wheel.current!.querySelectorAll<HTMLElement>(".ikc-pill")[i];
    return el.offsetTop + el.offsetHeight / 2 - LINE;
  };
  const scrollWheel = useCallback(
    (to: number, dur: number) => {
      const w = wheel.current!;
      const from = w.scrollTop;
      const tok = freeOn(w); // snap off while the tween drives the scroll
      return tween("wheel", dur, sineIO, (v) => {
        w.scrollTop = from + (to - from) * v;
        paint();
      }).then(() => {
        freeOff(w, tok);
      });
    },
    [tween, paint],
  );
  // start: 침대/매트리스 of the middle copy on the line (design 01)
  useLayoutEffect(() => {
    const w = wheel.current;
    if (!w) return;
    w.scrollTop = centreTop(N + 5);
    paint();
  }, [paint]);
  // loop: after the scroll settles in the 1st / 3rd copy, jump one copy (invisible: identical content)
  const idle = useRef(0);
  const onWheelScroll = () => {
    paint();
    clearTimeout(idle.current);
    idle.current = window.setTimeout(() => {
      const w = wheel.current;
      if (!w || open.current || w.dataset.free) return;
      const c = nearest();
      if (c < N) w.scrollTop += N * PITCH;
      else if (c >= 2 * N) w.scrollTop -= N * PITCH;
      paint();
    }, 160);
  };

  const setOpenH = (h: number) => {
    const o = open.current;
    if (!o) return;
    o.h = h;
    wheel.current?.querySelectorAll<HTMLElement>(".ikc-pill")[o.i]?.style.setProperty("height", `${h.toFixed(1)}px`);
  };
  /** expand the pill on the line into its subcategory card, keeping its centre on the line (one clock) */
  const expand = useCallback(async (lead = 220, dur = 560) => {
    const w = wheel.current;
    if (!w || open.current) return;
    const i = nearest();
    const key = PRODUCTS[i % N].key;
    if (key !== "bed") {
      say("하위 카테고리는 ‘침대/매트리스’로 시연해요");
      return;
    }
    if (lead > 0) await scrollWheel(centreTop(i), lead);
    open.current = { i, h: 44 };
    setOpenKey(`${i}`);
    const tok = freeOn(w);
    const top0 = w.scrollTop;
    await tween("open", dur, drawer, (v) => {
      setOpenH(44 + (CARD_H - 44) * v);
      w.scrollTop = top0 + ((CARD_H - 44) * v) / 2;
      paint();
    });
    freeOff(w, tok);
  }, [scrollWheel, tween, paint]);
  const collapse = useCallback(async () => {
    const w = wheel.current;
    const o = open.current;
    if (!w || !o) return;
    w.dataset.closing = "1";
    const tok = freeOn(w);
    const top0 = w.scrollTop;
    const h0 = o.h;
    await tween("open", 420, drawer, (v) => {
      setOpenH(h0 + (44 - h0) * v);
      w.scrollTop = top0 - ((h0 - 44) * v) / 2;
      paint();
    });
    const el = w.querySelectorAll<HTMLElement>(".ikc-pill")[o.i];
    if (el) el.style.height = "";
    open.current = null;
    setOpenKey(null);
    delete w.dataset.closing;
    freeOff(w, tok);
    paint();
  }, [tween, paint]);
  const center = useCallback(
    async (key: string, dur = 700) => {
      if (open.current) await collapse();
      const c = nearest();
      // the copy of `key` nearest to the current centre
      let best = c;
      let bd = Infinity;
      for (let i = 0; i < N * COPIES; i++)
        if (PRODUCTS[i % N].key === key && Math.abs(i - c) < bd) {
          bd = Math.abs(i - c);
          best = i;
        }
      await scrollWheel(centreTop(best), dur);
    },
    [collapse, scrollWheel],
  );
  /* Wheel with a card open (fix 2026-12-19). Cause of the snap-back: the wheel was left to native scroll + mandatory
     snap while the card was open. The open card (356 px) is one snap area (`scroll-snap-align: center`), and the next
     snap point is 208 px away (card half 178 + gap 8 + pill half 22), more than a wheel notch (100 px). Measured with a
     real wheel: the list moved +100 px, then the snap pulled it back (to −156 px), and the card stayed open. The wheel
     could not move on from an open card.
     Now a wheel gesture on an open card closes it (the existing 420 ms close, centre kept on the line) and then moves
     one category in the wheel's direction (420 ms Sine, the click speed) — one gesture = one move, the rest of the
     gesture (inertia, < 160 ms gaps) is swallowed. A closed wheel keeps its native scroll + snap, unchanged. */
  const pStep = useRef(false);
  useEffect(() => {
    const w = wheel.current;
    if (!w) return;
    let last = -Infinity;
    let held = false;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      if (now - last > 160) {
        held = false;
        acc = 0;
      }
      last = now;
      if (!held && !open.current) return; // closed: native scroll + snap
      e.preventDefault();
      if (held) return;
      acc += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      if (Math.abs(acc) < 24) return; // trackpad noise
      held = true;
      pStep.current = true;
      const d = Math.sign(acc);
      void (async () => {
        await collapse();
        const i = Math.min(N * COPIES - 1, Math.max(0, nearest() + d));
        await scrollWheel(centreTop(i), 420);
        pStep.current = false;
      })();
    };
    w.addEventListener("wheel", onWheel, { passive: false });
    return () => w.removeEventListener("wheel", onWheel);
  }, [collapse, scrollWheel]);

  const onPill = (i: number) => {
    const o = open.current;
    if (o && o.i === i) return void collapse();
    if (o) return void collapse();
    if (nearest() !== i) return void scrollWheel(centreTop(i), 420);
    void expand();
  };

  /* ── room wheel (virtual: the cards are laid out from the continuous centre index) ── */
  const paintRooms = useCallback(() => {
    const sc = rooms.current;
    if (!sc) return;
    const p = ROOM_MIN + sc.scrollTop / R_PITCH;
    ROOMS.forEach((rm, i) => {
      const el = cards.current[i];
      if (!el) return;
      const d = i - p;
      const a = Math.min(4, Math.abs(d));
      const h = lerpT(R_H, a);
      const y = R_LINE + Math.sign(d) * lerpT(R_Y, a);
      const near = lerpT(R_NEAR, a);
      const far = lerpT(R_FAR, a);
      const wt = d < 0 ? far : near;
      const wb = d < 0 ? near : far;
      el.style.transform = `translate(${((390 - near) / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px)`; // the layer is sticky: viewport coordinates
      el.style.width = `${near.toFixed(1)}px`;
      el.style.height = `${h.toFixed(1)}px`;
      el.style.clipPath = trap(near, h, wt, wb, a < 0.5 ? 16 : 14);
      const k = Math.max(1, h / rm.h, near / rm.w); // uniform: the photo is cropped by the card, never stretched
      el.style.backgroundSize = `${(rm.w * k).toFixed(1)}px ${(rm.h * k).toFixed(1)}px`;
      el.style.filter = a < 1 ? "" : `brightness(${lerpT(R_DIM, a).toFixed(3)})`;
      el.style.opacity = Math.abs(d) > 4.2 ? "0" : "1";
      el.dataset.d = String(Math.round(d));
    });
  }, []);
  useLayoutEffect(() => {
    const sc = rooms.current;
    if (!sc) return;
    sc.scrollTop = (3 - ROOM_MIN) * R_PITCH; // 거실 on the line (design 03)
    paintRooms();
  }, [paintRooms]);
  const room = useCallback(
    (i: number, dur = 700, ease: (t: number) => number = sineIO) => {
      const sc = rooms.current!;
      const from = sc.scrollTop;
      const to = (Math.min(ROOM_MAX, Math.max(ROOM_MIN, i)) - ROOM_MIN) * R_PITCH;
      const tok = freeOn(sc);
      return tween("rooms", dur, ease, (v) => {
        sc.scrollTop = from + (to - from) * v;
        paintRooms();
      }).then(() => {
        freeOff(sc, tok);
      });
    },
    [tween, paintRooms],
  );
  /* Manual wheel on the room wheel (fix 2026-12-18). Before: native scroll + mandatory snap — a wheel notch (100 px)
     moved 100 of the 152 px pitch and the snap then animated the rest, a two-phase stutter unlike the demo's one Sine
     move per card. Now a wheel input steps one card with the same Sine as the demo (420 ms, the click speed): the
     first step starts on the first ≥ 24 px of a gesture (no wait), each further 100 px of the same gesture adds one
     card; input during a move retargets from the current position (ease-out, so it never stops dead); against the
     move it reverses there. Touch keeps native scroll + snap (finger-follow). The event is prevented, so the page
     stage drive treats it as consumed (one gesture never also moves a portfolio stage); at the range ends it is
     swallowed, as before (overscroll-behavior: contain). */
  const rTarget = useRef<number | null>(null);
  useEffect(() => {
    const sc = rooms.current;
    if (!sc) return;
    let acc = 0;
    let last = -Infinity;
    let first = true;
    let gdir = 0; // direction of the current gesture
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * 704 : e.deltaY;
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
      const cur = rTarget.current ?? Math.round(ROOM_MIN + sc.scrollTop / R_PITCH);
      const to = Math.min(ROOM_MAX, Math.max(ROOM_MIN, cur + d));
      const toTop = (to - ROOM_MIN) * R_PITCH;
      if (to === rTarget.current || Math.abs(sc.scrollTop - toTop) < 0.5) return;
      const moving = rTarget.current != null;
      rTarget.current = to;
      const dist = Math.abs(toTop - sc.scrollTop) / R_PITCH;
      const out = (t: number) => Math.sin((Math.PI * t) / 2);
      void room(to, Math.max(240, 420 * Math.min(1.4, dist)), moving ? out : sineIO).then(() => {
        if (rTarget.current === to) rTarget.current = null;
      });
    };
    sc.addEventListener("wheel", onWheel, { passive: false });
    return () => sc.removeEventListener("wheel", onWheel);
  }, [room]);

  /* Hand-over (fix 2026-12-18): any direct input in the device stops the running scroll tweens at once (the demo
     tween used to overwrite the visitor's scroll on the next frame) and announces `ikc:user`, so the Live Demo pauses
     and later resumes from where the visitor left it. The open/close card tween is left to finish (no half card). */
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const take = (e: Event) => {
      if (e.type === "keydown" && !/^(Arrow|Page|Home|End| |Enter|Tab)/.test((e as KeyboardEvent).key)) return;
      if (e.type === "wheel" && (e as WheelEvent).ctrlKey) return;
      if (!pStep.current) stop("wheel"); // the visitor's own close-and-step move (open card + wheel) is not stopped
      // a wheel on the room wheel is the visitor's own stepping (its tween replaces the demo's on the same key)
      const own = e.type === "wheel" && e.target instanceof Node && rooms.current?.contains(e.target);
      if (!own) {
        stop("rooms");
        rTarget.current = null;
      }
      el.dispatchEvent(new CustomEvent("ikc:user", { bubbles: true }));
    };
    const evs = ["wheel", "pointerdown", "touchstart", "keydown"] as const;
    evs.forEach((t) => el.addEventListener(t, take, { capture: true, passive: true }));
    return () => evs.forEach((t) => el.removeEventListener(t, take, { capture: true }));
  }, [stop]);

  const onRoom = (i: number) => {
    const p = Math.round(ROOM_MIN + rooms.current!.scrollTop / R_PITCH);
    if (i !== p && i >= ROOM_MIN && i <= ROOM_MAX) return void room(i, 420);
    say(`‘${ROOMS[i].label}’ 공간의 제품은 이번 프로토타입 범위 밖이에요`);
  };

  useImperativeHandle(
    apiRef,
    () => ({
      center,
      expand,
      collapse,
      room,
      roomAt: () => Math.round(ROOM_MIN + (rooms.current?.scrollTop ?? 0) / R_PITCH),
      prodAt: () => (wheel.current ? PRODUCTS[nearest() % N].key : "bed"),
      stop: () => stop(),
      open: () => (open.current ? "bed" : null),
    }),
    [center, expand, collapse, room, stop],
  );

  const tabs: { id: CatTab; label: string }[] = [
    { id: "prod", label: "제품" },
    { id: "room", label: "공간별 쇼핑" },
    { id: "promo", label: "프로모션" },
  ];
  const ti = tabs.findIndex((t) => t.id === tab);
  // underline under the active label (+8 px each side, measured): x / width from the rendered labels
  const tabRow = useRef<HTMLDivElement>(null);
  const [ul, setUl] = useState({ x: 16, w: 47 });
  useLayoutEffect(() => {
    const b = tabRow.current?.querySelectorAll<HTMLElement>(".ikc-tab")[ti];
    if (b) setUl({ x: b.offsetLeft - 8, w: b.offsetWidth + 16 });
  }, [ti]);

  return (
    <div className="ika ikc" ref={rootRef} data-tr={tr} style={style} role="region" aria-label={label}>
      <div className="ika-device">
        <div className="ika-screen ikc-screen">
          <div className="ika-top ikc-top" data-mod="gnb">
            <StatusBar />
            <div className="ikc-gnb">
              <p className="ikc-promo">어린이날 선물 15% off</p>
              <div className="ikc-gnb__actions">
                <button type="button" className="ika-iconbtn" aria-label="카메라 검색">
                  <Image src={icons.camera} alt="" width={24} height={24} unoptimized />
                </button>
                <button type="button" className="ika-iconbtn" aria-label="장바구니">
                  <Image src={icons.cart} alt="" width={24} height={24} unoptimized />
                </button>
              </div>
            </div>
            <div className="ikc-tabs" role="tablist" aria-label="카테고리 보기" ref={tabRow}>
              {tabs.map((t, i) => (
                <span key={t.id} className="ikc-tabwrap">
                  {i > 0 && <span className="ikc-tabsep" aria-hidden="true" />}
                  <button type="button" role="tab" className="ikc-tab" aria-selected={t.id === tab} onClick={() => pickTab(t.id)}>
                    {t.label}
                  </button>
                </span>
              ))}
              <span className="ikc-ul" style={{ transform: `translateX(${ul.x}px)`, width: ul.w }} aria-hidden="true" />
            </div>
          </div>

          <div className="ikc-panes" data-tr={tr} data-tab={tab} style={{ "--ti": ti } as CSSProperties}>
            <div className="ikc-track">
              <div className="ikc-pane" data-pane="prod" aria-hidden={tab !== "prod"} inert={tab !== "prod"}>
                <div className="ikc-wheel" ref={wheel} onScroll={onWheelScroll} role="list" aria-label="상위 카테고리">
                  {Array.from({ length: N * COPIES }, (_, i) => {
                    const p = PRODUCTS[i % N];
                    const isOpen = openKey === `${i}`;
                    const copy = Math.floor(i / N) === 1;
                    return (
                      <div key={i} className="ikc-pill" role="listitem" data-key={p.key} data-open={isOpen || undefined} aria-hidden={!copy || undefined}>
                        <button type="button" className="ikc-pill__btn" tabIndex={copy ? 0 : -1} aria-expanded={p.key === "bed" ? isOpen : undefined} onClick={() => onPill(i)}>
                          <Image className="ikc-pill__icon" src={`${F}/icon-${p.key}.png`} alt="" width={61} height={44} unoptimized />
                          <span>{p.label}</span>
                        </button>
                        {isOpen && (
                          <ul className="ikc-sub" aria-label={`${p.label} 하위 카테고리`}>
                            {SUBS.map(([k, l]) => (
                              <li key={k}>
                                <button type="button" onClick={() => say(`‘${l.replace("\n", " ")}’ 제품 목록(PLP)은 다음 Part에서 이어져요`)}>
                                  <Image src={`${F}/sub-${k}.png`} alt="" width={66} height={62} unoptimized />
                                  <span>{l}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="ikc-pane" data-pane="room" aria-hidden={tab !== "room"} inert={tab !== "room"}>
                <div className="ikc-rooms" ref={rooms} onScroll={paintRooms} aria-label="공간별 쇼핑">
                  <div className="ikc-rooms__layer">
                    {ROOMS.map((r, i) => (
                      <button
                        key={r.key}
                        type="button"
                        className="ikc-room"
                        ref={(e) => void (cards.current[i] = e)}
                        aria-label={r.label}
                        style={{ backgroundImage: `url(${F}/room-${r.key}.jpg)` }}
                        onClick={() => onRoom(i)}
                      >
                        <span className="ikc-room__label" aria-hidden="true">{r.label}</span>
                      </button>
                    ))}
                  </div>
                  {Array.from({ length: ROOM_MAX - ROOM_MIN + 1 }, (_, k) => (
                    <div key={k} className="ikc-rooms__snap" />
                  ))}
                </div>
              </div>
              <div className="ikc-pane" data-pane="promo" aria-hidden={tab !== "promo"} inert={tab !== "promo"}>
                <p className="ikc-empty">프로모션은 이번 프로토타입 범위 밖이에요.</p>
              </div>
            </div>
            {/* callout slots outside the sliding track: layout-stable targets (the wheel line / the repeated card above
                it / the card on the line); the content passing through them changes, the point does not */}
            <span className="ikc-slot ikc-slot--prod" aria-hidden="true" />
            <span className="ikc-slot ikc-slot--list" aria-hidden="true" />
            <span className="ikc-slot ikc-slot--room" aria-hidden="true" />
            <span className="ikc-slot ikc-slot--icon" aria-hidden="true" />
          </div>

          <div className="ika-bottom" data-mod="tabbar">
            <TabBar tab="category" onTab={(t) => t !== "category" && say("이 Part에서는 카테고리 화면을 시연해요")} onSearch={() => say("검색은 이번 프로토타입 범위 밖이에요")} />
          </div>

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
