"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { cover, screens } from "../../_app/data";
import { useMedia, useReducedMotion } from "../../_app/hooks";
import { Cover } from "../../hybrid/HybridClient";

/* Section 02 · App UI Showcase — art-direction comparison (temporary, not adopted).
   Formation geometry/interaction is the confirmed Option B, copied from ../ShowcaseClient.tsx unchanged
   (FACTOR, GAP, sizing, glide/spread maths). Only graphic layers, heading treatment, caption colour and
   the section-boundary colours differ per option. Copy follows the latest Figma (Design Refinement 19:666). */
const SHOTS = [
  { ...screens[0], role: "Category Page", cat: true },
  { ...screens[1], role: "Sub Category Page", cat: true },
  { ...screens[2], role: "Category Page", cat: true },
  { ...screens[3], role: "Main home", cat: false },
  { ...screens[4], role: "Product Listing Page", cat: false },
  { ...screens[5], role: "Product Detail Page", cat: false },
  { ...screens[6], role: "Payment Page", cat: false },
];
type Shot = (typeof SHOTS)[number];
const HEADING = "탐색부터 구매까지.";
const HOME = 3;
const RATIO = 768 / 390;
const FACTOR = [0.52, 0.64, 0.78, 1, 0.78, 0.64, 0.52];
const GAP = 20;
// card centres along the row, in units of Home width (+ k gaps) — used by the Gallery route ticks
const CENTRE = FACTOR.map((f, k) => FACTOR.slice(0, k).reduce((a, b) => a + b, 0) + f / 2);
const alt = (s: Shot, k: number) => `${s.role}${k === 0 || k === 2 ? ` ${k === 0 ? 1 : 2}` : ""} 화면`;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* ── Options ─────────────────────────────────────────────────────────────── */
type OptKey = "original" | "gallery" | "contrast" | "type" | "spot" | "spot2";
type Opt = { label: string; bg: [number, number, number]; props: [string, string][] };
const OPTS: Record<OptKey, Opt> = {
  original: {
    label: "Original",
    bg: [255, 219, 0],
    props: [
      ["배경", "#FFDB00"],
      ["Heading", "Noto Sans KR 900 · 48px · −0.05em · x280 좌측"],
      ["Caption", "#111 · 13/14px 700"],
      ["Accent", "없음"],
      ["Cover → Showcase", "동일 Yellow · 이음새 없음"],
      ["Showcase → Overview", "#FFDB00 → #FFF · 60svh"],
    ],
  },
  gallery: {
    label: "01 Minimal Gallery",
    bg: [250, 250, 250],
    props: [
      ["배경", "#FAFAFA"],
      ["Heading", "700 · 40px · −0.03em · 거터 좌측 정렬"],
      ["Caption", "#767676 500 · Home #111 700 + Yellow 바"],
      ["Accent", "Blue 1px 여정선(탐색→구매) · Yellow Home 점"],
      ["Cover → Showcase", "Yellow 커튼이 아래에서 위로 걷힘(45svh 경계) · q 0→0.6"],
      ["Showcase → Overview", "#FAFAFA → #FFF · 60svh"],
    ],
  },
  contrast: {
    label: "02 Brand Contrast",
    bg: [0, 88, 163],
    props: [
      ["배경", "#0058A3"],
      ["Heading", "#FFF 900 · 64px · −0.05em · 거터 좌측"],
      ["Caption", "#FFF 80% · Home #FFDB00"],
      ["Accent", "Yellow 가로 밴드(Home 높이 36%) · 확산과 함께 펼침"],
      ["Cover → Showcase", "Yellow | Blue 경계 그대로(명확한 대비)"],
      ["Showcase → Overview", "#0058A3 → #FFF · 60svh · 글자색 반전 연동"],
    ],
  },
  type: {
    label: "03 Typographic",
    bg: [255, 219, 0],
    props: [
      ["배경", "#FFDB00"],
      ["Heading", "900 · Home폭×0.4(1920: 141px) · −0.06em"],
      ["배치", "‘탐색부터’ 좌상단 White / ‘구매까지.’ 우하단 Ink — 대각선 여정"],
      ["Caption", "#111 · 13/14px 700"],
      ["Accent", "White(진행 중) → Ink(완료) 명도 대비"],
      ["Cover → Showcase", "동일 Yellow · 단어가 Home 뒤에서 양끝으로 이동"],
      ["Showcase → Overview", "#FFDB00 → #FFF · 60svh"],
    ],
  },
  spot: {
    label: "04 Soft Spotlight",
    bg: [245, 245, 245],
    props: [
      ["배경", "#F5F5F5 + Yellow 방사형(중심 60%)"],
      ["Heading", "700 · 36px · −0.03em · 가운데 정렬"],
      ["Caption", "#6B6B6B 500 · Home #111 700"],
      ["Accent", "Home 뒤 Radial (그림자·Glow 없음)"],
      ["Cover → Showcase", "Yellow 커튼 q 0.15→0.85 · Spotlight가 Home과 함께 Cover 위치→중앙"],
      ["Showcase → Overview", "#F5F5F5 → #FFF · Spotlight 함께 소멸 · 60svh"],
    ],
  },
  spot2: {
    label: "04+ Soft Spotlight · 개선",
    bg: [245, 245, 245],
    props: [
      ["배경", "#F5F5F5 + Yellow 방사형(중심 60%) · 04와 동일"],
      ["Heading", "700 · 36px · −0.03em · 가운데 정렬 · 04와 동일"],
      ["Caption", "제거(7개) · Viewer Caption·aria-label 유지"],
      ["세로 정렬", "이미지 단독 figure · 행 중심축에 7개 화면 중심 정렬"],
      ["Cover → Showcase", "Cover·Showcase 동일 배경색 1개 · qc 0.1→0.85 smoothstep · oklab #FFDB00→#F5F5F5"],
      ["Spotlight", "배경이 회색으로 바뀌며 Home 뒤에 남음 · Home과 같은 식으로 이동"],
      ["Showcase → Overview", "#F5F5F5 → #FFF(sRGB, 두 Section 동일 식) · Spotlight (1−r)² · 60svh"],
    ],
  },
};
const ORDER: OptKey[] = ["original", "gallery", "contrast", "type", "spot", "spot2"];

function Caption({ s }: { s: Shot }) {
  return (
    <figcaption className="sc-cap">
      <span>{s.role}</span>
    </figcaption>
  );
}

function Shot({ s, k, sizes, onOpen, priority = false }: { s: Shot; k: number; sizes: string; onOpen: (k: number) => void; priority?: boolean }) {
  return (
    <button type="button" className="sc-shot" onClick={() => onOpen(k)} aria-label={`${alt(s, k)} 크게 보기`}>
      <Image src={s.src} alt="" width={1419} height={2796} sizes={sizes} priority={priority} draggable={false} />
    </button>
  );
}

function Heading({ opt }: { opt: OptKey }) {
  if (opt === "type")
    return (
      <h2 id="sc-b-h" className="rf-h rf-h--type">
        <span className="rf-w rf-w--a">탐색부터</span> <span className="rf-w rf-w--b">구매까지.</span>
      </h2>
    );
  return (
    <h2 id="sc-b-h" className="sc-h rf-h">
      {HEADING}
    </h2>
  );
}

/* ── Formation (confirmed Option B maths, unchanged) + per-option graphic layers ── */
function Formation({ opt, onOpen }: { opt: OptKey; onOpen: (k: number) => void }) {
  const ref = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;

  useEffect(() => {
    const el = ref.current;
    const r = row.current;
    if (!el || !r) return;
    let raf = 0;
    const layout = () => {
      const items = [...r.querySelectorAll<HTMLElement>(".sc-f")];
      const dev = document.querySelector<HTMLElement>(".hy-cover__live .ika-device")?.getBoundingClientRect();
      const sum = FACTOR.reduce((a, b) => a + b, 0);
      const byW = (r.clientWidth - GAP * 6) / sum;
      const byVh = (window.innerHeight * 0.7) / RATIO;
      const byDev = dev ? dev.height / RATIO : byVh;
      const hw = Math.floor(Math.min(byW, byVh, byDev));
      el.style.setProperty("--hw", `${hw}px`);
      const home = items[HOME];
      // untransformed Home geometry (offsetParent = section) → anchors for band / spotlight / route
      el.style.setProperty("--hcy", `${(home.offsetTop + (hw * RATIO) / 2).toFixed(1)}px`);
      el.style.setProperty("--hb", `${(home.offsetTop + home.offsetHeight).toFixed(1)}px`);
      el.style.setProperty("--rowb", `${(r.offsetTop + r.offsetHeight).toFixed(1)}px`);
      if (still) return;
      const hc = home.offsetLeft + home.offsetWidth / 2;
      items.forEach((it) => it.style.setProperty("--ox", `${(hc - (it.offsetLeft + it.offsetWidth / 2)).toFixed(1)}px`));
      const base = el.getBoundingClientRect().left;
      el.style.setProperty("--dx", dev ? `${(dev.left + dev.width / 2 - (base + hc)).toFixed(1)}px` : "0px");
      el.style.setProperty("--hs0", dev ? (dev.height / (hw * RATIO)).toFixed(4) : "1");
    };
    const read = () => {
      raf = 0;
      const raw = clamp01((window.innerHeight - el.getBoundingClientRect().top) / window.innerHeight);
      el.style.setProperty("--q", (still ? 1 : raw).toFixed(4));
      el.style.setProperty("--qc", raw.toFixed(4)); // colour-only progress: also runs under Reduced Motion
      el.parentElement?.style.setProperty("--qc", raw.toFixed(4)); // 04+: Cover reads the same progress, so both sections share one colour
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    const onResize = () => {
      layout();
      onScroll();
    };
    layout();
    read();
    const late = window.setTimeout(onResize, 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [still]);

  useEffect(() => {
    const r = row.current;
    if (!narrow || !r) return;
    const home = r.querySelectorAll<HTMLElement>(".sc-f")[HOME];
    r.scrollLeft = home.offsetLeft + home.offsetWidth / 2 - r.clientWidth / 2;
  }, [narrow]);

  return (
    <section ref={ref} className="sc-b" aria-labelledby="sc-b-h" data-still={still || undefined}>
      <div className="rf-slot">
        <Heading opt={opt} />
      </div>
      {opt === "contrast" && <div className="rf-band" aria-hidden="true" />}
      {opt === "gallery" && (
        <div className="rf-route" aria-hidden="true">
          <span className="rf-route__end rf-route__end--a">탐색</span>
          {CENTRE.map((c, k) => (
            <i key={k} className="rf-route__tick" data-home={k === HOME || undefined} style={{ "--c": c, "--k": k, "--ad": Math.abs(k - HOME) } as CSSProperties} />
          ))}
          <span className="rf-route__end rf-route__end--b">구매</span>
        </div>
      )}
      <div ref={row} className="sc-b__row">
        {SHOTS.map((s, k) => (
          <figure key={s.id} className="sc-f" data-home={k === HOME || undefined} data-cat={s.cat || undefined} style={{ "--f": FACTOR[k], "--ad": Math.abs(k - HOME) } as CSSProperties}>
            <Shot s={s} k={k} onOpen={onOpen} sizes={k === HOME ? "(max-width: 900px) 62vw, 360px" : "(max-width: 900px) 46vw, 280px"} priority={k === HOME} />
            {opt !== "spot2" && <Caption s={s} />}
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ── Overview (Figma 30:2624 verbatim; not a final design) + Color Crossfade (60svh, scroll-linked).
   From-colour follows the active option's Showcase background; --r is written on both sections so
   option layers (spotlight fade, text inversion) can follow the same progress. ── */
const OVERVIEW = {
  number: "01",
  title: "Overview",
  heading: "IKEA RE-Design",
  body: "IKEA App은 상품 탐색과 구매를 지원하는 공식 애플리케이션으로, 멤버십 연동과 AR 시뮬레이션 등 다양한 기능을 제공하고 있습니다.\n그러나 실제 사용자 평가는 상품 이미지와 정보 접근성은 비교적 우수하다는 평가를 받지만, \n탐색 과정의 직관성이 부족하고 구매 절차가 길며 반복적이라는 점이 주요 불편 요소로 지적되고 있습니다.\n따라서 IKEA App의 VOC 조사를 바탕으로 한 탐색 구조 단순화와 구매 과정 최적화를 위한 리디자인을 진행하였습니다.",
};
const SPAN = 0.6;

function Overview({ from, paint = true }: { from: [number, number, number]; paint?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [fr, fg, fb] = from;
  useEffect(() => {
    const el = ref.current;
    const show = document.querySelector<HTMLElement>(".sc-b");
    if (!el || !show) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = clamp01((vh - el.getBoundingClientRect().top) / (vh * SPAN));
      const v = r.toFixed(4);
      el.style.setProperty("--r", v);
      show.style.setProperty("--r", v);
      if (!paint) return; // 04+: both backgrounds come from one CSS expression of --r (refinement.css)
      const c = [fr, fg, fb].map((x) => Math.round(x + (255 - x) * r)).join(", ");
      show.style.backgroundColor = el.style.backgroundColor = `rgb(${c})`;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      show.style.backgroundColor = el.style.backgroundColor = "";
    };
  }, [fr, fg, fb, paint]);
  return (
    <section ref={ref} className="ov" aria-labelledby="ov-h">
      <h2 id="ov-h" className="ov__index">
        <span>{OVERVIEW.number}</span>
        <span className="ov__title">{OVERVIEW.title}</span>
      </h2>
      <div className="ov__text">
        <h3>{OVERVIEW.heading}</h3>
        <p>{OVERVIEW.body}</p>
      </div>
      <div className="ov__img">
        <Image src={cover.store} alt="IKEA 매장 내부" fill sizes="(max-width: 1920px) 92vw, 1760px" />
      </div>
    </section>
  );
}

/* ── Viewer (same as /proto/showcase) ── */
function Viewer({ open, onClose, onStep }: { open: number | null; onClose: () => void; onStep: (d: number) => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open != null && !d.open) d.showModal();
    if (open == null && d.open) d.close();
  }, [open]);
  const s = open != null ? SHOTS[open] : null;
  return (
    <dialog
      ref={dlg}
      className="sc-viewer"
      aria-label={s && open != null ? alt(s, open) : "화면 보기"}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") onStep(1);
        if (e.key === "ArrowLeft") onStep(-1);
      }}
    >
      {s && (
        <div className="sc-viewer__body">
          <button type="button" className="sc-viewer__nav" onClick={() => onStep(-1)} aria-label="이전 화면">
            ‹
          </button>
          <figure className="sc-viewer__fig">
            <Image key={s.id} src={s.src} alt={alt(s, open!)} width={1419} height={2796} sizes="(max-height: 1100px) 46svh, 520px" />
            <Caption s={s} />
          </figure>
          <button type="button" className="sc-viewer__nav" onClick={() => onStep(1)} aria-label="다음 화면">
            ›
          </button>
          <button type="button" className="sc-viewer__close" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </div>
      )}
    </dialog>
  );
}

/* ── Comparison page ── */
type M = { vw: number; vh: number; q: string; r: string; bg: string };

export default function RefinementClient() {
  const [opt, setOpt] = useState<OptKey>("original");
  const [panel, setPanel] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const [m, setM] = useState<M | null>(null);
  const onOpen = useCallback((k: number) => setOpen(k), []);
  const onStep = useCallback((d: number) => setOpen((k) => (k == null ? k : (k + d + SHOTS.length) % SHOTS.length)), []);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("opt") as OptKey | null;
    if (!p || !(p in OPTS)) return;
    const id = requestAnimationFrame(() => setOpt(p)); // ?opt= deep link for QA (after hydration)
    return () => cancelAnimationFrame(id);
  }, []);

  // keep relative scroll progress across switches (layout heights are identical by design; this guards drift)
  const choose = useCallback((o: OptKey) => {
    const max0 = document.documentElement.scrollHeight - window.innerHeight;
    const p = max0 > 0 ? window.scrollY / max0 : 0;
    setOpt(o);
    const url = new URL(window.location.href);
    url.searchParams.set("opt", o);
    window.history.replaceState(null, "", url);
    requestAnimationFrame(() => {
      const max1 = document.documentElement.scrollHeight - window.innerHeight;
      if (Math.abs(max1 - max0) > 1) window.scrollTo(0, p * max1);
    });
  }, []);

  useEffect(() => {
    const read = () => {
      const show = document.querySelector<HTMLElement>(".sc-b");
      if (!show) return;
      setM({
        vw: window.innerWidth,
        vh: window.innerHeight,
        q: show.style.getPropertyValue("--q") || "—",
        r: show.style.getPropertyValue("--r") || "—",
        bg: getComputedStyle(show).backgroundColor,
      });
    };
    read();
    const id = window.setInterval(read, 150);
    return () => window.clearInterval(id);
  }, []);

  const o = OPTS[opt];
  return (
    <>
      <main className="hy sc rf" data-opt={opt}>
        <Cover auto={1200} />
        <Formation opt={opt} onOpen={onOpen} />
        <Overview from={o.bg} paint={opt !== "spot2"} />
      </main>
      <Viewer open={open} onClose={() => setOpen(null)} onStep={onStep} />

      {panel ? (
        <aside className="sc-panel rf-panel" aria-label="Showcase 시안 비교 패널">
          <div className="sc-panel__head">
            <p className="sc-panel__title">Showcase 아트 디렉션 (임시)</p>
            <button type="button" className="sc-panel__btn" onClick={() => setPanel(false)}>
              숨기기
            </button>
          </div>
          <div className="rf-seg" role="group" aria-label="시안 선택">
            {ORDER.map((k) => (
              <button key={k} type="button" aria-pressed={opt === k} onClick={() => choose(k)}>
                {OPTS[k].label}
              </button>
            ))}
          </div>
          <dl className="sc-panel__m rf-props">
            {o.props.map(([k, v]) => (
              <div key={k} className="rf-props__row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {m && (
            <dl className="sc-panel__m rf-metrics">
              <dt>Viewport</dt>
              <dd>
                {m.vw} × {m.vh}
              </dd>
              <dt>Formation q</dt>
              <dd>{m.q}</dd>
              <dt>Crossfade r</dt>
              <dd>{m.r}</dd>
              <dt>Showcase 배경</dt>
              <dd>{m.bg}</dd>
            </dl>
          )}
          <p className="sc-panel__note">화면 배치·크기·인터랙션은 확정안과 동일합니다. 화면을 누르면 크게 볼 수 있습니다.</p>
        </aside>
      ) : (
        <button type="button" className="sc-panel__show" onClick={() => setPanel(true)}>
          비교 패널 열기
        </button>
      )}
    </>
  );
}
