"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cover } from "../../_app/data";
import { useMedia, useReducedMotion } from "../../_app/hooks";
import OverviewPendant from "../../showcase/OverviewPendant";
import ShowcaseClient from "../../showcase/ShowcaseClient";

/* Section 03 · Overview — design-direction comparison (temporary, NOT adopted).
   Cover + Showcase are the confirmed /proto/showcase, rendered unchanged (ShowcaseClient). Its own Overview stays in the
   DOM as a zero-height, hidden box right where the variant starts (overview-refinement.css), so the confirmed
   Showcase→Overview crossfade (--r on .sc-b, Spotlight (1−r)²) keeps reading the same position. Each variant runs the
   same r formula on itself and paints the same sRGB mix, so the two backgrounds stay identical frame by frame.
   Copy: original Figma section 02 (30:2624), verbatim, same as ShowcaseClient's OVERVIEW. The three sentences are only
   split where the authored text already breaks (line 2 + 3 form one sentence); no words are added or changed. */
const OVERVIEW = {
  number: "01",
  title: "Overview",
  heading: "IKEA RE-Design",
  body: "IKEA App은 상품 탐색과 구매를 지원하는 공식 애플리케이션으로, 멤버십 연동과 AR 시뮬레이션 등 다양한 기능을 제공하고 있습니다.\n그러나 실제 사용자 평가는 상품 이미지와 정보 접근성은 비교적 우수하다는 평가를 받지만, \n탐색 과정의 직관성이 부족하고 구매 절차가 길며 반복적이라는 점이 주요 불편 요소로 지적되고 있습니다.\n따라서 IKEA App의 VOC 조사를 바탕으로 한 탐색 구조 단순화와 구매 과정 최적화를 위한 리디자인을 진행하였습니다.",
};
const L = OVERVIEW.body.split("\n");
/** [context, evaluation, purpose] */
const S = [L[0], `${L[1].trimEnd()} ${L[2]}`, L[3]] as const;
const SPAN = 0.6; // confirmed crossfade length (viewports)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type Key = "original" | "editorial" | "brand" | "image" | "narrative" | "na-a" | "na-b" | "na-c" | "nx-a" | "nx-b" | "nx-c" | "g-a" | "g-b" | "g-c" | "rx-a" | "rx-b" | "rx-c" | "rx-d" | "rx-e" | "pd-0" | "pd-a" | "pd-ap" | "pd-f" | "pd-b" | "pd-c" | "pd-d" | "pd-e";
const OPTS: { key: Key; label: string; desc: string }[] = [
  { key: "original", label: "Original", desc: "확정본 /proto/showcase의 Overview 그대로 (원본 Figma 30:2624)." },
  { key: "editorial", label: "01 Editorial", desc: "타이포그래피 우선 2단. 큰 제목 → 배경 → 평가 → 목적(강조). 사진은 원본 해상도 이하의 보조 도판." },
  { key: "brand", label: "02 Brand-led", desc: "IKEA 매장 사인 문법의 Blue 패널 하나에 제목과 본문. 사진은 IKEA 로고 사인이 보이도록 패널 안에 크롭." },
  { key: "image", label: "03 Image-led", desc: "매장 사진을 원본 해상도(1.05×)로 크게, 화면 왼쪽 끝까지. 진입 시 한 번 Image Reveal + 미세 Parallax." },
  { key: "narrative", label: "04 Narrative", desc: "배경 → 평가 → 목적을 Cover의 Route Line 문법으로 잇는 3단. 사진은 제목 옆 도판. 진입 시 선이 한 번 그려짐." },
  { key: "na-a", label: "04-A Editorial Narrative", desc: "04의 구조 유지, 하나의 3단 Grid로 정렬. 사진은 '배경' 단 위의 도판, 제목은 사진 하단선에 맞춤. 목적 단 강조. Overview가 자리 잡은 뒤 선이 한 번 그려짐." },
  { key: "na-b", label: "04-B Connected Narrative", desc: "Cover Route Line(수평 → 둥근 코너 → 수직)을 축소 재해석. 선이 사진에서 나와 세 문장을 위에서 아래로 연결. 넓은 한 단 읽기 폭. 읽는 순서대로 선이 그려지고 목적 정류장이 채워짐." },
  { key: "na-c", label: "04-C Objective-focused", desc: "배경·평가는 작은 보조 단, 선의 종착점인 목적 문장은 큰 Statement. 크기 비율 3 : 3 : 6. 정적인 Route Line(모션 없음)." },
  { key: "nx-a", label: "05-A 중앙 Spine", desc: "Showcase Heading 자리(중앙 상단)에서 시작. 중앙 축을 따라 내려오는 선 왼쪽에 과정(배경+평가) 한 묶음, 오른쪽에 매장 사진과 그 아래 목적. 선은 목적에서 끝남." },
  { key: "nx-b", label: "05-B 중앙 Process 그룹", desc: "배경+평가를 화면 중앙의 한 읽기 블록으로. 제목은 블록 바로 위, 사진은 블록 왼쪽(배경 단과 같은 높이). 선은 과정 옆을 내려와 오른쪽으로 꺾여 중앙선에서 시작하는 목적에 도착." },
  { key: "g-a", label: "06-A Flatpack Module", desc: "05-B 구조. 매장 사진 대신 조립 설명서식 분해도(Blue · Grey · Yellow 판 3장, 점선 조립 가이드). Route Line이 맨 위 판의 꼭짓점에서 출발해 과정을 지나 중앙선의 목적에 도착. 정적 그래픽(SVG)." },
  { key: "g-b", label: "06-B Abstract Interface", desc: "제목 아래 중앙에 추상 UI 블록 7개: 바깥일수록 흩어지고 중앙의 Blue 블록으로 정렬(Showcase 대칭 구도의 추상화). 선이 Blue 블록에서 내려와 과정을 지나 다시 중앙축의 목적으로. 정적 그래픽(SVG)." },
  { key: "g-c", label: "06-C Route Graphic", desc: "별도 이미지 없음. Showcase 중심(섹션 상단 중앙)에서 들어오는 4px Route Line이 그래픽 역할. 목적 문장은 Showcase Stage 색(#F5F5F5) 면 위의 종착점. 선과 면, 여백으로 균형." },
  { key: "rx-a", label: "07-A Continuous Route", desc: "06-C 발전. 선이 중앙축으로 들어와 과정 묶음을 왼쪽으로 감싸 돌고 다시 중앙축으로 돌아와 목적에 도착. 목적은 중앙축에서 시작(05-A). 별도 그래픽·면 없음." },
  { key: "rx-b", label: "07-B Route to Surface", desc: "과정은 선으로 잇고, 과정 뒤에서 꺾인 선이 그대로 목적 면의 윗변이 되어 화면 오른쪽 끝까지. 면은 선 끝을 따라 펼쳐짐. 과정=선, 결과=면." },
  { key: "rx-c", label: "07-C Assembly Blueprint", desc: "06-C + 과정 왼쪽에 선으로만 그린 조립 분해도(판 윤곽 3장, 점선 가이드, 다월). 맨 위 부품(Blue 윤곽)에서 점선 지시선이 Route Line으로 이어짐. 정적 그래픽." },
  { key: "rx-d", label: "07-D Sculptural Object", desc: "중앙축 위 단일 오브젝트: 받침 판에 세로 판이 끼워지기 직전(다월 1개). Route Line이 상단 중앙에서 오브젝트 뒤를 지나 과정으로. 목적은 06-C 면. 30° 아이소메트릭, SVG." },
  { key: "rx-e", label: "07-E Typographic Structure", desc: "중앙축 = Grid의 거터. 두 줄로 쌓은 제목이 축에 오른쪽 정렬, 과정과 목적은 축에서 시작. 꺾임 없는 한 줄의 선: 진입 → 과정 노드 2 → 종착점." },
  { key: "pd-0", label: "08-0 Figma 수정본 (조명 없음)", desc: "사용자가 Figma(46:676)에서 수정한 07-E 그대로: 본문 16/160%, 단락 간격 32, 작성자 줄바꿈, 목적 20/150%, 제목 행간 100%, 제목 y +35. 08 시안의 비교 기준." },
  { key: "pd-a", label: "08-A Photorealistic", desc: "Route Line = 실제 검정 패브릭 전선(3.3px). 끝에 사실적 사진의 무광 Warm White 돔 펜던트(Figma AI 생성 이미지, 실제 제품 아님). 노드 없음. 도착 시 Warm White 빛이 목적 위로." },
  { key: "pd-ap", label: "08-A+ Refinement (조명 폭 · 본문 모션)", desc: "08-A 조명 그대로(같은 사진·비율·전선), 폭만 축소. 본문은 조명 위치에 연동: 조명 갓이 단락을 완전히 지난 뒤 그 단락이 나타나고, 목적 문장은 조명 도착 후 등장. 모두 실제 스크롤 위치 기준(별도 시계 없음). 조명 폭(&lw=)과 본문 모션(&pm=)은 아래에서 비교." },
  { key: "pd-f", label: "08-A+ Final (확정 · ON/OFF)", desc: "확정본 /proto/showcase와 같은 구현(OverviewPendant). 갓 88px, Light Reveal, 조명 이동 종료 85%, 실제 OFF → ON 사진 전환. 비교 패널 설정과 무관하게 승인값만 사용." },
  { key: "pd-b", label: "08-B 2D Graphic", desc: "Blue 4px Route Line 그대로 전선. 평면 원뿔 갓(IKEA Blue) + Yellow 발광 테두리. 도착 시 평면 Yellow 빛기둥이 목적 문장을 비춤. 과정 노드 유지." },
  { key: "pd-c", label: "08-C Stylized 3D", desc: "아래에서 살짝 올려다본 무광 Warm White 종 모양 갓, 부드러운 명암, 흑연색 전선. 과정 노드 = 무광 전선 그립. 도착 시 갓 안쪽과 아래로 Warm White 빛." },
  { key: "pd-d", label: "08-D Assembly Blueprint", desc: "별도 오브젝트 없음. Blue Route Line이 그대로 내려와 갓의 윤곽을 그림(조립 설명서 선화). 07-E의 종착점이 전구가 되어 도착 시 Yellow로 점등, 점선 빛 2개." },
  { key: "pd-e", label: "08-E Overhead Light (레이아웃)", desc: "조명을 본문 위 중앙축 높이에 크게. 겹친 판 3장(2D와 3D 사이). 빛이 Overview 전체에 은은하게: Showcase Yellow Spotlight가 꺼지며 이 조명이 켜짐. 노드 없음, 본문 위치는 Figma 그대로." },
  { key: "nx-c", label: "05-C 중앙에서 확장", desc: "Showcase 중앙의 Home 화면 자리에 매장 사진. 제목은 그 위. 과정은 왼쪽, 목적은 오른쪽 아래. 선은 과정을 내려와 사진 아래를 지나 목적으로 올라감(Cover Route Line의 감싸는 경로)." },
];
const KEYS = OPTS.map((o) => o.key);

/* ── shared pieces ── */
function Index({ id }: { id: string }) {
  return (
    <h2 id={id} className="ovr-index">
      <span>{OVERVIEW.number}</span>
      <span className="ovr-index__title">{OVERVIEW.title}</span>
    </h2>
  );
}
function Photo({ sizes, priority = false }: { sizes: string; priority?: boolean }) {
  return <Image src={cover.store} alt="IKEA 매장 내부" fill sizes={sizes} priority={priority} />;
}

/** Reveal once on entry. Content is visible without JS / under Reduced Motion; only a box that is still below the
 *  viewport when it mounts is armed (data-reveal="armed"), so nothing visible ever flashes or hides. */
function useRevealOnce(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !enabled || reduced) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    el.dataset.reveal = "armed";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.reveal = "in";
        el.dataset.revealAt = String(Math.round(performance.now()));
        io.disconnect();
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.reveal;
    };
  }, [ref, enabled, reduced]);
}

/** Reveal once the Overview has settled: its top is within the top 15% of the viewport (last ~300ms of the Auto Complete
 *  drive), or the whole route is in view (normal scroll), so the line never finishes while the section is still sliding in. Armed only
 *  if the section is below that point at mount; text is never hidden; Reduced Motion shows the finished state. */
function useSettleReveal(ref: React.RefObject<HTMLElement | null>, settle = 0.15, afterDrive = false) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const el = ref.current;
    const sec = el?.closest<HTMLElement>("[data-ovr]");
    if (!el || !sec || reduced) return;
    if (sec.getBoundingClientRect().top <= window.innerHeight * settle) return;
    el.dataset.reveal = "armed";
    const drive = document.querySelector<HTMLElement>(".sc .ov"); // Showcase → Overview Auto Complete state
    let wait: MutationObserver | null = null;
    const go = () => {
      el.dataset.reveal = "in";
      el.dataset.revealAt = String(Math.round(performance.now()));
    };
    const fire = (es: IntersectionObserverEntry[]) => {
      if (!es.some((e) => e.isIntersecting)) return;
      settled.disconnect();
      whole.disconnect();
      // 05: never start while the section is still being driven in; begin when the drive ends (CSS adds 150ms)
      if (afterDrive && drive?.dataset.autoState === "running") {
        wait = new MutationObserver(() => {
          if (drive.dataset.autoState === "running") return;
          wait?.disconnect();
          go();
        });
        wait.observe(drive, { attributes: true, attributeFilter: ["data-auto-state"] });
        return;
      }
      go();
    };
    // settled (top within the top 15%) …
    const settled = new IntersectionObserver(fire, { rootMargin: `0px 0px -${Math.round((1 - settle) * 100)}% 0px` });
    // … or, under normal scroll, the whole route already in view (the reader may stop before the section reaches the top)
    const whole = new IntersectionObserver(fire, { threshold: 1 });
    settled.observe(sec);
    whole.observe(el);
    return () => {
      settled.disconnect();
      whole.disconnect();
      wait?.disconnect();
      delete el.dataset.reveal;
    };
  }, [ref, reduced, settle, afterDrive]);
}

/* ── 05 · Narrative refinement: measured Route Line ──
   The line and its stops are one SVG drawn over the content box from the real text positions (first-line centres), so
   the route follows the reading order at every viewport. Process stops: small hollow circles; terminus: filled + ring.
   Computed after layout (empty on the server, so no hydration mismatch); recomputed on resize / font load. */
type Pt = [number, number];
type Stop = { x: number; y: number; goal?: boolean };
type Plane = { x: number; y: number; w: number; h: number };
type RouteGeo = { pts: Pt[]; stops: Stop[]; plane?: Plane; surface?: Plane; guides?: Pt[][]; r?: number }; // r: corner radius override (08-D lamp outline)
const RADIUS = 28; // corner radius (the Cover route's rounded turns, scaled down)
function roundedPath(pts: Pt[], r: number) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const d1 = Math.hypot(x1 - x0, y1 - y0);
    const d2 = Math.hypot(x2 - x1, y2 - y1);
    const rr = Math.min(r, d1 / 2, d2 / 2);
    d += ` L${x1 - ((x1 - x0) / d1) * rr} ${y1 - ((y1 - y0) / d1) * rr} Q${x1} ${y1} ${x1 + ((x2 - x1) / d2) * rr} ${y1 + ((y2 - y1) / d2) * rr}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L${lx} ${ly}`;
}
/** helpers handed to a variant's geometry: rect relative to the box, first-line centre of a text block */
type Measure = { rect: (sel: string) => DOMRect; line: (sel: string) => number; w: number; h: number; sec: number; right: number };
function useRoute(box: React.RefObject<HTMLElement | null>, geo: (m: Measure) => RouteGeo) {
  const [r, setR] = useState<{ d: string; stops: Stop[]; plane?: Plane; surface?: Plane; guides?: Pt[][]; w: number; h: number } | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      const b = el.getBoundingClientRect();
      const q = (sel: string) => el.querySelector<HTMLElement>(sel);
      const rect = (sel: string) => {
        const n = q(sel)?.getBoundingClientRect();
        return new DOMRect((n?.left ?? b.left) - b.left, (n?.top ?? b.top) - b.top, n?.width ?? 0, n?.height ?? 0);
      };
      const line = (sel: string) => {
        const n = q(sel);
        return rect(sel).top + (n ? parseFloat(getComputedStyle(n).lineHeight) / 2 : 0);
      };
      const sec = (el.closest("[data-ovr]")?.getBoundingClientRect().top ?? b.top) - b.top;
      const g = geo({ rect, line, w: b.width, h: b.height, sec, right: window.innerWidth - b.left });
      setR({ d: roundedPath(g.pts, g.r ?? RADIUS), stops: g.stops, plane: g.plane, surface: g.surface, guides: g.guides, w: b.width, h: b.height });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    const ro = new ResizeObserver(on);
    ro.observe(el);
    document.fonts?.ready.then(on);
    on();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [box, geo]);
  if (!r) return null;
  return (
    <svg className="nx__route" width={r.w} height={r.h} viewBox={`0 0 ${r.w} ${r.h}`} aria-hidden="true">
      {r.plane && <rect className="nx__plane" x={r.plane.x} y={r.plane.y} width={r.plane.w} height={r.plane.h} />}
      {r.surface && (
        <path
          className="rx__surface"
          data-x={r.surface.x}
          data-y={r.surface.y}
          data-w={r.surface.w}
          d={`M${r.surface.x} ${r.surface.y + RADIUS} Q${r.surface.x} ${r.surface.y} ${r.surface.x + RADIUS} ${r.surface.y} H${r.surface.x + r.surface.w} V${r.surface.y + r.surface.h} H${r.surface.x} Z`}
        />
      )}
      {r.guides?.map((g, i) => <path key={i} className="rx__guide" d={g.map(([x, y], j) => `${j ? "L" : "M"}${x} ${y}`).join(" ")} />)}
      <path className="nx__line" d={r.d} pathLength={1} />
      {r.stops.map((s, i) =>
        s.goal ? (
          <g key={i} className="nx__end">
            <circle className="nx__ring" cx={s.x} cy={s.y} r={12} />
            <circle className="nx__dot" cx={s.x} cy={s.y} r={7} />
          </g>
        ) : (
          <circle key={i} className="nx__stop" cx={s.x} cy={s.y} r={5.5} />
        ),
      )}
    </svg>
  );
}
const STEP = 28; // distance from the line to the text it marks

/** Section shell: same crossfade maths as the confirmed Overview (r = (vh − top) / (0.6 vh)), written on itself. */
function Shell({ k, children, onR }: { k: Key; children: ReactNode; onR?: (r: number, el: HTMLElement) => void }) {
  const ref = useRef<HTMLElement>(null);
  const cb = useRef(onR);
  useEffect(() => {
    cb.current = onR;
  }, [onR]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = clamp01((vh - el.getBoundingClientRect().top) / (vh * SPAN));
      el.style.setProperty("--r", r.toFixed(4));
      cb.current?.(r, el);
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
    };
  }, []);
  return (
    <section ref={ref} className={`ovr ovr--${k}`} aria-labelledby={`ovr-h-${k}`} data-ovr>
      {children}
    </section>
  );
}

/* ── Original (copy of the confirmed markup; .ov styles come from showcase.css) ── */
function Original() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      el.style.setProperty("--r", clamp01((vh - el.getBoundingClientRect().top) / (vh * SPAN)).toFixed(4));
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
    };
  }, []);
  return (
    <section ref={ref} className="ov" aria-labelledby="ovr-h-original" data-ovr>
      <h2 id="ovr-h-original" className="ov__index">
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

/* ── 01 Editorial: type-first asymmetric spread ── */
function Editorial() {
  return (
    <Shell k="editorial">
      <div className="ovr-ed">
        <div className="ovr-ed__lead">
          <Index id="ovr-h-editorial" />
          <h3 className="ovr-ed__title">{OVERVIEW.heading}</h3>
          <div className="ovr-ed__fig">
            <Photo sizes="(max-width: 900px) 92vw, 36vw" />
          </div>
        </div>
        <div className="ovr-ed__body">
          <p>{S[0]}</p>
          <p>{S[1]}</p>
          <p className="ovr-ed__goal">{S[2]}</p>
        </div>
      </div>
    </Shell>
  );
}

/* ── 02 Brand-led: one IKEA-blue sign panel ── */
function Brand() {
  return (
    <Shell k="brand">
      <Index id="ovr-h-brand" />
      <div className="ovr-br">
        <div className="ovr-br__fig">
          <Photo sizes="(max-width: 900px) 92vw, 42vw" />
        </div>
        <div className="ovr-br__sign">
          <h3 className="ovr-br__title">{OVERVIEW.heading}</h3>
          <p>{S[0]}</p>
          <p>{S[1]}</p>
          <p className="ovr-br__goal">{S[2]}</p>
        </div>
      </div>
    </Shell>
  );
}

/* ── 03 Image-led: photograph at (near) native size, bleeding off the left edge ── */
function ImageLed() {
  const fig = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useRevealOnce(fig, true);
  // micro parallax: image moves ≤ ±14px against the frame while the section crosses the viewport (transform only)
  const onR = useCallback(
    (_r: number, el: HTMLElement) => {
      const img = fig.current?.querySelector<HTMLElement>("img");
      if (!img || reduced || window.innerWidth <= 900) return;
      const b = el.getBoundingClientRect();
      const t = clamp01((window.innerHeight - b.top) / (window.innerHeight + b.height)); // 0 → 1 across the pass
      img.style.transform = `translate3d(0, ${((0.5 - t) * 28).toFixed(1)}px, 0) scale(1.04)`;
    },
    [reduced],
  );
  return (
    <Shell k="image" onR={onR}>
      <div className="ovr-im">
        <div ref={fig} className="ovr-im__fig">
          <Photo sizes="(max-width: 900px) 100vw, 1080px" />
        </div>
        <div className="ovr-im__text">
          <Index id="ovr-h-image" />
          <h3 className="ovr-im__title">{OVERVIEW.heading}</h3>
          <p>{S[0]}</p>
          <p>{S[1]}</p>
          <p className="ovr-im__goal">{S[2]}</p>
        </div>
      </div>
    </Shell>
  );
}

/* ── 04 Narrative: context → evaluation → purpose on one route line ── */
function Narrative() {
  const route = useRef<HTMLDivElement>(null);
  useRevealOnce(route, true);
  return (
    <Shell k="narrative">
      <header className="ovr-na__head">
        <div className="ovr-na__label">
          <Index id="ovr-h-narrative" />
          <h3 className="ovr-na__title">{OVERVIEW.heading}</h3>
        </div>
        <div className="ovr-na__fig">
          <Photo sizes="(max-width: 900px) 92vw, 36vw" />
        </div>
      </header>
      <div ref={route} className="ovr-na">
        <span className="ovr-na__line" aria-hidden="true" />
        <ol className="ovr-na__steps">
          <li className="ovr-na__step">
            <span className="ovr-na__stop" aria-hidden="true" />
            <p>{S[0]}</p>
          </li>
          <li className="ovr-na__step">
            <span className="ovr-na__stop" aria-hidden="true" />
            <p>{S[1]}</p>
          </li>
          <li className="ovr-na__step ovr-na__step--goal">
            <span className="ovr-na__stop" aria-hidden="true" />
            <p>{S[2]}</p>
          </li>
        </ol>
      </div>
    </Shell>
  );
}

/* ── 04-A Editorial Narrative: 04's structure on one 3-column grid ── */
function NarrativeA() {
  const route = useRef<HTMLDivElement>(null);
  useSettleReveal(route);
  return (
    <Shell k="na-a">
      <div className="ovr-a">
        <div className="ovr-a__fig">
          <Photo sizes="(max-width: 900px) 92vw, 30vw" />
        </div>
        <div className="ovr-a__label">
          <Index id="ovr-h-na-a" />
          <h3 className="ovr-a__title">{OVERVIEW.heading}</h3>
        </div>
        <div ref={route} className="ovr-a__route">
          <span className="ovr-a__line" aria-hidden="true" />
          <ol className="ovr-a__steps">
            <li>
              <span className="ovr-a__stop" aria-hidden="true" />
              <p>{S[0]}</p>
            </li>
            <li>
              <span className="ovr-a__stop" aria-hidden="true" />
              <p>{S[1]}</p>
            </li>
            <li className="ovr-a__goal">
              <span className="ovr-a__stop" aria-hidden="true" />
              <p>{S[2]}</p>
            </li>
          </ol>
        </div>
      </div>
    </Shell>
  );
}

/* ── 04-B Connected Narrative: the route leaves the photo and runs down through the three sentences ── */
function NarrativeB() {
  const route = useRef<HTMLOListElement>(null);
  useSettleReveal(route);
  return (
    <Shell k="na-b">
      <div className="ovr-b">
        <div className="ovr-b__lead">
          <Index id="ovr-h-na-b" />
          <h3 className="ovr-b__title">{OVERVIEW.heading}</h3>
          <div className="ovr-b__fig">
            <Photo sizes="(max-width: 900px) 92vw, 34vw" />
          </div>
        </div>
        <ol ref={route} className="ovr-b__steps">
          <li>
            <span className="ovr-b__turn" aria-hidden="true" />
            <span className="ovr-b__stop" aria-hidden="true" />
            <p>{S[0]}</p>
          </li>
          <li>
            <span className="ovr-b__stop" aria-hidden="true" />
            <p>{S[1]}</p>
          </li>
          <li className="ovr-b__goal">
            <span className="ovr-b__stop" aria-hidden="true" />
            <p>{S[2]}</p>
          </li>
        </ol>
      </div>
    </Shell>
  );
}

/* ── 04-C Objective-focused Narrative: two small supporting stops, the purpose as the statement the line ends on ── */
function NarrativeC() {
  return (
    <Shell k="na-c">
      <div className="ovr-c">
        <div className="ovr-c__label">
          <Index id="ovr-h-na-c" />
          <h3 className="ovr-c__title">{OVERVIEW.heading}</h3>
        </div>
        <div className="ovr-c__fig">
          <Photo sizes="(max-width: 900px) 92vw, 30vw" />
        </div>
        <div className="ovr-c__route">
          <span className="ovr-c__line" aria-hidden="true" />
          <ol className="ovr-c__steps">
          <li>
            <span className="ovr-c__stop" aria-hidden="true" />
            <p>{S[0]}</p>
          </li>
          <li>
            <span className="ovr-c__stop" aria-hidden="true" />
            <p>{S[1]}</p>
          </li>
          <li className="ovr-c__goal">
            <span className="ovr-c__stop" aria-hidden="true" />
            <p>{S[2]}</p>
          </li>
          </ol>
        </div>
      </div>
    </Shell>
  );
}

/* 05-A: centre spine. Heading where the Showcase heading was; the line runs down the centre axis, process on its left,
   photo + purpose on its right, ending on the purpose. */
const geoA = ({ rect, line, w }: Measure): RouteGeo => {
  const x = Math.round(w / 2);
  const top = rect(".nx-a__head").bottom + 24;
  const p1 = line(".nx-p1");
  const p2 = line(".nx-p2");
  const g = line(".nx__goal p");
  return { pts: [[x, top], [x, g]], stops: [{ x, y: p1 }, { x, y: p2 }, { x, y: g, goal: true }] };
};
function NarrativeXA() {
  const box = useRef<HTMLDivElement>(null);
  useSettleReveal(box, 0.02, true);
  const route = useRoute(box, geoA);
  return (
    <Shell k="nx-a">
      <div ref={box} className="nx nx-a">
        {route}
        <header className="nx-a__head">
          <Index id="ovr-h-nx-a" />
          <h3 className="nx__title">{OVERVIEW.heading}</h3>
        </header>
        <div className="nx-a__grid">
          <div className="nx__process">
            <p className="nx-p1">{S[0]}</p>
            <p className="nx-p2">{S[1]}</p>
          </div>
          <div className="nx-a__side">
            <div className="nx-a__fig">
              <Photo sizes="(max-width: 900px) 92vw, 25vw" />
            </div>
            <div className="nx__goal">
              <p>{S[2]}</p>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* 05-B: the process is the centred reading block; the line comes down beside it and turns right onto the purpose,
   which starts on the centre line. */
const geoB = ({ rect, line }: Measure): RouteGeo => {
  const x = rect(".nx-p1").left - STEP;
  const p1 = line(".nx-p1");
  const p2 = line(".nx-p2");
  const g = line(".nx__goal p");
  const gx = rect(".nx__goal p").left - STEP;
  return { pts: [[x, p1], [x, g], [gx, g]], stops: [{ x, y: p1 }, { x, y: p2 }, { x: gx, y: g, goal: true }] };
};
function NarrativeXB() {
  const box = useRef<HTMLDivElement>(null);
  useSettleReveal(box, 0.02, true);
  const route = useRoute(box, geoB);
  return (
    <Shell k="nx-b">
      <div ref={box} className="nx nx-b">
        {route}
        <header className="nx-b__label">
          <Index id="ovr-h-nx-b" />
          <h3 className="nx__title">{OVERVIEW.heading}</h3>
        </header>
        <div className="nx-b__fig">
          <Photo sizes="(max-width: 900px) 92vw, 22vw" />
        </div>
        <div className="nx__process">
          <p className="nx-p1">{S[0]}</p>
          <p className="nx-p2">{S[1]}</p>
        </div>
        <div className="nx__goal">
          <p>{S[2]}</p>
        </div>
      </div>
    </Shell>
  );
}

/* 05-C: the store photo takes the Home screen's centre; heading above it. Process left, purpose right (bottom). The
   line runs down the process, under the photo and up into the purpose: the Cover route wrapping its subject. */
const geoC = ({ rect, line }: Measure): RouteGeo => {
  const x = rect(".nx-p1").left - STEP;
  const p1 = line(".nx-p1");
  const p2 = line(".nx-p2");
  const g = line(".nx__goal p");
  const gx = rect(".nx__goal p").left - STEP;
  const y = rect(".nx-c__fig").bottom + 32;
  return { pts: [[x, p1], [x, y], [gx, y], [gx, g]], stops: [{ x, y: p1 }, { x, y: p2 }, { x: gx, y: g, goal: true }] };
};
function NarrativeXC() {
  const box = useRef<HTMLDivElement>(null);
  useSettleReveal(box, 0.02, true);
  const route = useRoute(box, geoC);
  return (
    <Shell k="nx-c">
      <div ref={box} className="nx nx-c">
        {route}
        <header className="nx-c__head">
          <Index id="ovr-h-nx-c" />
          <h3 className="nx__title">{OVERVIEW.heading}</h3>
        </header>
        <div className="nx-c__row">
          <div className="nx__process">
            <p className="nx-p1">{S[0]}</p>
            <p className="nx-p2">{S[1]}</p>
          </div>
          <div className="nx-c__fig">
            <Photo sizes="(max-width: 900px) 92vw, 32vw" />
          </div>
          <div className="nx__goal">
            <p>{S[2]}</p>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ── 06 · visual element replacing the store photo (05-B structure; route timing from the QA panel) ── */

/* 06-A graphic: assembly-instruction exploded view of three flat panels (isometric 30°, like the Cover's exploded
   layers): blue top, grey (#F5F5F5, the Showcase stage colour) middle, yellow bottom, dashed assembly guides.
   viewBox 340×330; the route leaves the top panel's right vertex (290, 89.3). */
const ISO = { a: 120, b: 69.3, t: 10 };
function Panel3({ y, top, left, right }: { y: number; top: string; left: string; right: string }) {
  const { a, b, t } = ISO;
  const c = 170;
  return (
    <g>
      <path d={`M${c - a} ${y + b} L${c} ${y + 2 * b} L${c} ${y + 2 * b + t} L${c - a} ${y + b + t} Z`} fill={left} />
      <path d={`M${c} ${y + 2 * b} L${c + a} ${y + b} L${c + a} ${y + b + t} L${c} ${y + 2 * b + t} Z`} fill={right} />
      <path d={`M${c} ${y} L${c + a} ${y + b} L${c} ${y + 2 * b} L${c - a} ${y + b} Z`} fill={top} />
    </g>
  );
}
function FlatpackGraphic() {
  const { a, b, t } = ISO;
  return (
    <svg className="gx-a__svg" viewBox="0 0 340 330" aria-hidden="true">
      <g className="gx-a__guides">
        <path d={`M${170 - a} ${20 + b + t} V${180 + b}`} />
        <path d={`M${170 + a} ${20 + b + t} V${180 + b}`} />
        <path d={`M170 ${20 + 2 * b + t} V${180 + 2 * b}`} />
      </g>
      <Panel3 y={180} top="#ffdb00" left="#e8c600" right="#d6b600" />
      <Panel3 y={100} top="#f5f5f5" left="#e2e2e2" right="#d3d3d3" />
      <Panel3 y={20} top="#0058a3" left="#004b8c" right="#003e72" />
    </svg>
  );
}
const geoGA = ({ rect, line }: Measure): RouteGeo => {
  const svg = rect(".gx-a__svg");
  const vx = svg.left + (290 / 340) * svg.width; // top panel's right vertex
  const vy = svg.top + (89.3 / 330) * svg.height;
  const x = rect(".nx-p1").left - STEP;
  const p1 = line(".nx-p1");
  const p2 = line(".nx-p2");
  const g = line(".nx__goal p");
  const gx = rect(".nx__goal p").left - STEP;
  return { pts: [[vx, vy], [x, vy], [x, g], [gx, g]], stops: [{ x, y: p1 }, { x, y: p2 }, { x: gx, y: g, goal: true }] };
};
function GraphicA() {
  const box = useRef<HTMLDivElement>(null);
  useSettleReveal(box, 0.02, true);
  const route = useRoute(box, geoGA);
  return (
    <Shell k="g-a">
      <div ref={box} className="nx gx gx-a">
        {route}
        <header className="gx__label">
          <Index id="ovr-h-g-a" />
          <h3 className="nx__title">{OVERVIEW.heading}</h3>
        </header>
        <div className="gx-a__fig">
          <FlatpackGraphic />
        </div>
        <div className="nx__process">
          <p className="nx-p1">{S[0]}</p>
          <p className="nx-p2">{S[1]}</p>
        </div>
        <div className="nx__goal">
          <p>{S[2]}</p>
        </div>
      </div>
    </Shell>
  );
}

/* 06-B graphic: seven abstract UI blocks, more scattered (rotation, offset) the further they sit from the centre, aligned
   on the centre blue block — the Showcase's symmetric formation, abstracted (no screens, no before/after split).
   viewBox 560×120; the route leaves the blue block's bottom centre (280, 84). */
const BLOCKS = [
  { x: 14, w: 52, h: 30, r: -9, dy: 16 },
  { x: 92, w: 60, h: 46, r: 6, dy: -12 },
  { x: 176, w: 64, h: 40, r: -3, dy: 5 },
  { x: 252, w: 56, h: 48, r: 0, dy: 0 },
  { x: 320, w: 64, h: 40, r: 2, dy: -4 },
  { x: 408, w: 60, h: 46, r: -6, dy: 11 },
  { x: 494, w: 52, h: 30, r: 9, dy: -15 },
];
function InterfaceGraphic() {
  return (
    <svg className="gx-b__svg" viewBox="0 0 560 120" aria-hidden="true">
      {BLOCKS.map((k, i) => {
        const cx = k.x + k.w / 2;
        const cy = 60 + k.dy;
        const mid = i === 3;
        return (
          <g key={i} transform={`rotate(${k.r} ${cx} ${cy})`}>
            <rect className={mid ? "gx-b__key" : "gx-b__blk"} x={k.x} y={cy - k.h / 2} width={k.w} height={k.h} rx={6} />
            <path className={mid ? "gx-b__key-ln" : "gx-b__ln"} d={`M${k.x + 10} ${cy - k.h / 2 + 12} h${k.w * 0.5} M${k.x + 10} ${cy - k.h / 2 + 20} h${k.w * 0.32}`} />
          </g>
        );
      })}
    </svg>
  );
}
const geoGB = ({ rect, line, w }: Measure): RouteGeo => {
  const svg = rect(".gx-b__svg");
  const cx = Math.round(w / 2);
  const by = svg.top + (84 / 120) * svg.height; // blue block bottom
  const x = rect(".nx-p1").left - STEP;
  const p1 = line(".nx-p1");
  const p2 = line(".nx-p2");
  const turn = rect(".nx__process").top - 32;
  const g = line(".nx__goal p");
  const gx = rect(".nx__goal p").left - STEP;
  return { pts: [[cx, by], [cx, turn], [x, turn], [x, g], [gx, g]], stops: [{ x, y: p1 }, { x, y: p2 }, { x: gx, y: g, goal: true }] };
};
function GraphicB() {
  const box = useRef<HTMLDivElement>(null);
  useSettleReveal(box, 0.02, true);
  const route = useRoute(box, geoGB);
  return (
    <Shell k="g-b">
      <div ref={box} className="nx gx gx-b">
        {route}
        <header className="gx-b__head">
          <Index id="ovr-h-g-b" />
          <h3 className="nx__title">{OVERVIEW.heading}</h3>
        </header>
        <div className="gx-b__fig">
          <InterfaceGraphic />
        </div>
        <div className="nx__process">
          <p className="nx-p1">{S[0]}</p>
          <p className="nx-p2">{S[1]}</p>
        </div>
        <div className="nx__goal">
          <p>{S[2]}</p>
        </div>
      </div>
    </Shell>
  );
}

/* 06-C: no picture. A 4px route enters from the section's top centre (where the Showcase's centre was), turns to the
   process, runs down past both paragraphs and ends on the purpose, which sits on a #F5F5F5 plane (the Showcase stage
   colour) bleeding to the right edge. */
const geoGC = ({ rect, line, w, sec }: Measure): RouteGeo => {
  const cx = Math.round(w / 2);
  const x = rect(".nx-p1").left - STEP;
  const head = rect(".gx__label").top - 36;
  const p1 = line(".nx-p1");
  const p2 = line(".nx-p2");
  const g = line(".nx__goal p");
  const goal = rect(".nx__goal");
  const gx = goal.left - STEP;
  const pad = 44;
  return {
    pts: [[cx, sec], [cx, head], [x, head], [x, g], [gx, g]],
    stops: [{ x, y: p1 }, { x, y: p2 }, { x: gx, y: g, goal: true }],
    plane: { x: gx - pad, y: goal.top - pad, w: 4000, h: goal.height + pad * 2 },
  };
};
function GraphicC() {
  const box = useRef<HTMLDivElement>(null);
  useSettleReveal(box, 0.02, true);
  const route = useRoute(box, geoGC);
  return (
    <Shell k="g-c">
      <div ref={box} className="nx gx gx-c">
        {route}
        <header className="gx__label">
          <Index id="ovr-h-g-c" />
          <h3 className="nx__title">{OVERVIEW.heading}</h3>
        </header>
        <div className="nx__process">
          <p className="nx-p1">{S[0]}</p>
          <p className="nx-p2">{S[1]}</p>
        </div>
        <div className="nx__goal">
          <p>{S[2]}</p>
        </div>
      </div>
    </Shell>
  );
}

/* ── 07 · the route as the layout (06-C developed) ──────────────────────────────────────────────────────────────
   Shared: 05 tokens, 4px route entering from the section's top centre (where the Showcase's centre axis meets the
   Overview), process nodes visible from the start, text never depends on the line.
   Motion (comparison panel, host data-line): static | draw (After Arrival) | overlap (Overlapping) | scroll
   (Scroll-linked). One controller per variant (useRouteMotion) owns the line: time modes run their own rAF clock,
   scroll mode reads scroll only, so no two drivers ever touch the same path. */
const sine = (u: number) => 0.5 - Math.cos(Math.PI * clamp01(u)) / 2; // = cubic-bezier(.37,0,.63,1), the Section ease
/** drive time progress for a position progress of the confirmed 1200ms Sine drive */
const timeAt = (s: number) => Math.acos(1 - 2 * clamp01(s)) / Math.PI;
const DRIVE = 1200;
const OVERLAP_T: Record<string, number> = { "50": 0.5, "65": 0.65, "80": 0.8 };

/** Position progress s at which an Overlapping drawing starts. Expressed as a scroll position (not a timer) so the
    same rule holds for the drive and for normal scrolling: during the drive s = sine(t). "geo": the first process
    node reaches 90% of the viewport height. */
function overlapStart(ot: string, el: HTMLElement, sec: HTMLElement) {
  if (OVERLAP_T[ot]) return sine(OVERLAP_T[ot]);
  const stop = el.querySelector<SVGCircleElement>(".nx__stop");
  const y = stop ? +(stop.getAttribute("cy") ?? 0) + el.getBoundingClientRect().top - sec.getBoundingClientRect().top : 0;
  return clamp01(0.1 + y / window.innerHeight);
}

/* 08-A+ lamp profile, measured on public/overview/pendant-photo.png (408×258): visible shade x 14–394 (381px = 93.4% of
   the image width), y 0–248; cord x 199–208 (10px, centred); the shade's shoulder (where it becomes wider than the cap)
   at y ≈ 100; rim at y ≈ 240. */
const PD_SHADE = 100 / 258;
const PD_RIM = 240 / 258;
const PD_FEATHER = 96; // soft edge of the purpose's light reveal
/** 08-A+: share of the Showcase → Overview scroll at which the lamp comes to rest (1 = 08-A, rest only at arrival). The
    last 15% reveals the purpose: 0.85 = 896ms into the 1200ms Sine drive, so every reveal ends inside the drive. */
const PD_LEAD = 0.85;
/** layout position (offsetTop/Left chain): ignores transforms, so a sliding paragraph never moves its own start point */
function absPos(n: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let c: HTMLElement | null = n; c; c = c.offsetParent as HTMLElement | null) {
    x += c.offsetLeft;
    y += c.offsetTop;
  }
  return { x, y };
}

function useRouteMotion(box: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = box.current;
    const host = el?.closest<HTMLElement>(".ovr-host");
    const sec = el?.closest<HTMLElement>("[data-ovr]");
    if (!el || !host || !sec) return;
    const ov = document.querySelector<HTMLElement>(".sc .ov"); // confirmed drive state (read only)
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const N = 160;
    let raf = 0;
    let last = 0;
    let u = 0; // linear time progress of a time-based drawing
    let started = false;
    let sStart = 0;
    let wait = 0;
    let hold = false; // drive cancelled before arrival → pause until the Overview is reached again
    let wasRunning = false;
    let lastDone = ov?.dataset.autoDone ?? "";
    let lastMode = "";
    let cacheD = "";
    let pref: number[] = [];

    const visibleShare = (path: SVGPathElement, limit: number) => {
      const d = path.getAttribute("d") ?? "";
      if (d !== cacheD) {
        cacheD = d;
        const L = path.getTotalLength();
        let m = -Infinity;
        pref = [];
        for (let i = 0; i <= N; i++) pref.push((m = Math.max(m, path.getPointAtLength((L * i) / N).y)));
      }
      let k = -1;
      while (k < N && pref[k + 1] <= limit) k++;
      return Math.max(0, k) / N;
    };
    /* 08-A+: the paragraphs follow the lamp. v = the lamp's top (cord tip) in box px. After arrival v keeps running with
       the scroll (the visible-range limit), so the purpose's reveal stays on the same scroll clock; v = ∞ = final state.
       Start points come from the live layout (never fixed progress values), so they hold for any size / viewport. */
    let rg: { d: string; vh: number; lh: number; rmax: number; items: { n: HTMLElement; a: number; w: number; goal: boolean }[] } | null = null;
    const reveal = (path: SVGPathElement, v: number) => {
      const d = path.getAttribute("d") ?? "";
      const vh = window.innerHeight;
      const lh = el.querySelector<HTMLElement>(".pd__photo")?.offsetHeight ?? 0;
      if (!rg || rg.d !== d || rg.vh !== vh || rg.lh !== lh) {
        const T = path.getPointAtLength(path.getTotalLength()).y; // lamp top at rest
        const cx = path.getPointAtLength(0).x;
        const b = absPos(el);
        const items: { n: HTMLElement; a: number; w: number; goal: boolean }[] = [];
        for (const sel of [".nx-p1", ".nx-p2"]) {
          const n = el.querySelector<HTMLElement>(sel);
          // clear = the shade's shoulder (the part wider than the cord gap) has passed the paragraph's last line
          if (n) items.push({ n, a: absPos(n).y - b.y + n.offsetHeight - PD_SHADE * lh, w: 0.1 * vh, goal: false });
        }
        const g = el.querySelector<HTMLElement>(".nx__goal p");
        let rmax = 0;
        if (g) {
          // the purpose takes 80% of the scroll left after rest (virtual tip px), so it is complete before arrival
          items.push({ n: g, a: T, w: Math.max(40, (1 / PD_LEAD - 1) * path.getTotalLength() * 0.8), goal: true });
          const gp = absPos(g);
          const bx = cx - (gp.x - b.x);
          const by = T + PD_RIM * lh - (gp.y - b.y); // light source: centre of the shade's rim
          rmax = Math.hypot(Math.max(bx, g.offsetWidth - bx), g.offsetHeight - by);
          g.style.setProperty("--bx", `${bx.toFixed(1)}px`);
          g.style.setProperty("--by", `${by.toFixed(1)}px`);
        }
        rg = { d, vh, lh, rmax, items };
      }
      for (const it of rg.items) {
        const k = clamp01((v - it.a) / it.w);
        const e = 1 - (1 - k) ** 3; // ease-out: settles, never snaps at the end
        it.n.style.setProperty("--e", e.toFixed(3));
        if (it.goal) {
          it.n.style.setProperty("--rad", `${(e * (rg.rmax + PD_FEATHER)).toFixed(1)}px`);
          el.style.setProperty("--lit", (1 - (1 - clamp01(k * 1.6)) ** 3).toFixed(3)); // light leads the text it falls on
        }
      }
      el.dataset.v = Number.isFinite(v) ? v.toFixed(1) : "end"; // QA read-out
    };
    const paint = (path: SVGPathElement, f: number, v?: number) => {
      path.style.strokeDashoffset = String(1 - f);
      const lamp = el.querySelector<HTMLElement>(".pd__body");
      if (lamp) {
        // 08 pendant: the lamp hangs from the tip of the cord, so it can never arrive before (or apart from) its cord
        const L = path.getTotalLength();
        const dy = f >= 0.999 ? 0 : path.getPointAtLength(f * L).y - path.getPointAtLength(L).y;
        lamp.style.transform = `translateY(${dy.toFixed(1)}px)`;
        if (el.classList.contains("pd-ap")) reveal(path, f >= 0.999 ? (v ?? Infinity) : path.getPointAtLength(f * L).y);
      }
      el.dataset.goal = f >= 0.999 ? "on" : "off";
      const surf = el.querySelector<SVGPathElement>(".rx__surface");
      if (surf) {
        // the surface unrolls under the tip once the tip runs along its top edge
        let k = 1;
        if (f < 0.999) {
          const tip = path.getPointAtLength(f * path.getTotalLength());
          const x0 = +(surf.dataset.x ?? 0);
          const w = +(surf.dataset.w ?? 1);
          k = tip.y >= +(surf.dataset.y ?? 0) - 1 ? clamp01((tip.x - x0) / w) : 0;
        }
        surf.style.clipPath = `inset(0 ${((1 - k) * 100).toFixed(2)}% 0 0)`;
      }
      el.dataset.f = f.toFixed(4); // QA read-out
    };

    const tick = (now: number) => {
      raf = 0;
      const path = el.querySelector<SVGPathElement>(".nx__line");
      if (!path) return;
      const mode = host.dataset.line ?? "draw";
      const vh = window.innerHeight;
      const top = sec.getBoundingClientRect().top;
      const s = clamp01(1 - top / vh);
      const running = ov?.dataset.autoState === "running";
      const done = ov?.dataset.autoDone ?? "";
      if (wasRunning && !running && done === lastDone) hold = true; // stopped by upward input / scrollbar
      if (running) hold = false;
      wasRunning = running;
      lastDone = done;
      if (mode !== lastMode) {
        lastMode = mode;
        u = 0;
        started = false;
        hold = false;
      }
      if (rm.matches || mode === "static") return paint(path, 1);

      if (mode === "scroll") {
        // scroll is the only clock: 1:1 (f = s) or capped by the part of the path that is on screen
        // 08-A+: the lamp comes to rest at PD_LEAD of the same scroll, so the purpose can be revealed by the rest of it
        const lead = el.classList.contains("pd-ap") ? PD_LEAD : 1;
        let f = Math.min(1, s / lead);
        if (host.dataset.map !== "linear") {
          const lampH = el.querySelector<HTMLElement>(".pd__body")?.offsetHeight ?? 0; // 08: the lamp below the tip must be on screen too
          f = Math.min(f, visibleShare(path, vh - el.getBoundingClientRect().top - 0.06 * vh - lampH));
        }
        // past rest, v runs on along the cord at the same rate (virtual tip), so the reveal stays on the scroll clock
        const L = path.getTotalLength();
        const v = s >= 0.995 ? Infinity : path.getPointAtLength(L).y + Math.max(0, s / lead - 1) * L;
        return paint(path, s >= 0.995 ? 1 : f, v);
      }

      const dur = parseFloat(host.style.getPropertyValue("--draw-dur")) || 900;
      const delay = parseFloat(host.style.getPropertyValue("--draw-delay")) || 0;
      const sTh = mode === "overlap" ? overlapStart(host.dataset.ot ?? "geo", el, sec) : 0.98;
      const qp = host.dataset.qp;
      if (qp != null && qp !== "") {
        // QA freeze: the state this position would show during an uninterrupted drive
        const sp = +qp / 100;
        const uu = mode === "overlap" ? clamp01(((timeAt(sp) - timeAt(sTh)) * DRIVE - delay) / dur) : 0;
        return paint(path, sine(uu));
      }
      if (top >= vh - 1) {
        // Overview left the viewport (back at the Showcase): the next entry replays
        u = 0;
        started = false;
        hold = false;
      }
      const b = el.getBoundingClientRect();
      const arrived = mode === "overlap" ? s >= sTh : !running && (s >= 0.98 || (b.top >= 0 && b.bottom <= vh));
      if (s >= 0.98 && !running) hold = false;
      if (!started && arrived && !hold) {
        started = true;
        sStart = s;
        wait = now + delay;
      }
      const paused = hold || (started && s < Math.min(sStart, sTh) - 0.05);
      if (started && !paused && u < 1) {
        if (last && now >= wait) u = Math.min(1, u + (now - last) / dur);
        last = now;
        paint(path, sine(u));
        raf = requestAnimationFrame(tick);
        return;
      }
      last = 0;
      paint(path, sine(u));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const mo = new MutationObserver(on);
    mo.observe(host, { attributes: true, attributeFilter: ["data-line", "data-ot", "data-map", "data-qp", "style"] });
    mo.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["d"] });
    if (ov) mo.observe(ov, { attributes: true, attributeFilter: ["data-auto-state", "data-auto-done"] });
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    rm.addEventListener("change", on);
    on();
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      rm.removeEventListener("change", on);
    };
  }, [box]);
}

const sides = (m: Measure) => ({
  cx: Math.round(m.w / 2),
  x: m.rect(".nx-p1").left - STEP,
  p1: m.line(".nx-p1"),
  p2: m.line(".nx-p2"),
  g: m.line(".nx__goal p"),
  gx: m.rect(".nx__goal p").left - STEP,
});
const PLANE_PAD = 44;
const plane06 = (m: Measure, gx: number): Plane => {
  const goal = m.rect(".nx__goal");
  return { x: gx - PLANE_PAD, y: goal.top - PLANE_PAD, w: 4000, h: goal.height + PLANE_PAD * 2 };
};
function Body() {
  return (
    <>
      <div className="nx__process">
        <p className="nx-p1">{S[0]}</p>
        <p className="nx-p2">{S[1]}</p>
      </div>
      <div className="nx__goal">
        <p>{S[2]}</p>
      </div>
    </>
  );
}
function Label({ k }: { k: Key }) {
  return (
    <header className="rx__label">
      <Index id={`ovr-h-${k}`} />
      <h3 className="nx__title">{OVERVIEW.heading}</h3>
    </header>
  );
}
function RouteShell({ k, geo, children, cls }: { k: Key; geo: (m: Measure) => RouteGeo; children: ReactNode; cls?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useRouteMotion(box);
  const route = useRoute(box, geo);
  return (
    <Shell k={k}>
      <div ref={box} className={`nx rx ${cls ?? k}`}>
        {route}
        {children}
      </div>
    </Shell>
  );
}

/* 07-A Continuous Route: in on the centre axis, around the process group, back out on the axis into the purpose. */
const geoRA = (m: Measure): RouteGeo => {
  const { cx, x, p1, p2, g, gx } = sides(m);
  const head = m.rect(".rx__label").top - 40;
  const turn = (m.rect(".nx__process").bottom + m.rect(".nx__goal").top) / 2;
  return {
    pts: [[cx, m.sec], [cx, head], [x, head], [x, turn], [gx, turn], [gx, g]],
    stops: [{ x, y: p1 }, { x, y: p2 }, { x: gx, y: g, goal: true }],
  };
};
function RouteA() {
  return (
    <RouteShell k="rx-a" geo={geoRA}>
      <Label k="rx-a" />
      <Body />
    </RouteShell>
  );
}

/* 07-B Route to Surface: after the process the line turns and becomes the top edge of the purpose's surface, which
   unrolls under the tip to the right edge. No terminus dot: the surface is the arrival. */
const SURF_PAD = 40;
const geoRB = (m: Measure): RouteGeo => {
  const { cx, x, p1, p2 } = sides(m);
  const head = m.rect(".rx__label").top - 40;
  const goal = m.rect(".nx__goal");
  const y = goal.top - SURF_PAD;
  return {
    pts: [[cx, m.sec], [cx, head], [x, head], [x, y], [m.right, y]],
    stops: [{ x, y: p1 }, { x, y: p2 }],
    surface: { x, y, w: m.right - x, h: goal.height + SURF_PAD * 2 },
  };
};
function RouteB() {
  return (
    <RouteShell k="rx-b" geo={geoRB}>
      <Label k="rx-b" />
      <Body />
    </RouteShell>
  );
}

/* 07-C Assembly Blueprint: line-only exploded view (three panel outlines, dashed guides, dowels) beside the process;
   a dashed leader ties the part being placed (blue outline) to the route. viewBox 300×300. */
const BP = { a: 110, b: 63.5, t: 8 };
function bpPanel(y: number) {
  const { a, b, t } = BP;
  const c = 150;
  return {
    top: `M${c} ${y} L${c + a} ${y + b} L${c} ${y + 2 * b} L${c - a} ${y + b} Z`,
    edge: `M${c - a} ${y + b} V${y + b + t} L${c} ${y + 2 * b + t} L${c + a} ${y + b + t} V${y + b} M${c} ${y + 2 * b} V${y + 2 * b + t}`,
  };
}
const BP_Y = [8, 98, 188];
function BlueprintGraphic() {
  const { a, b, t } = BP;
  return (
    <svg className="rx-c__svg" viewBox="0 0 300 340" aria-hidden="true">
      <g className="rx-c__guides">
        {[150 - a, 150 + a].map((x) => (
          <path key={x} d={`M${x} ${BP_Y[0] + b + t + 6} V${BP_Y[2] + b - 6}`} />
        ))}
        <path d={`M150 ${BP_Y[0] + 2 * b + t + 6} V${BP_Y[2] + 2 * b - 6}`} />
      </g>
      {BP_Y.map((y, i) => {
        const p = bpPanel(y);
        return (
          <g key={y} className={i === 0 ? "rx-c__part rx-c__part--on" : "rx-c__part"}>
            <path d={p.top} />
            <path d={p.edge} />
          </g>
        );
      })}
      {[0, 1].map((i) => (
        <g key={i} className="rx-c__dowel">
          {[150 - a / 2, 150 + a / 2].map((x) => (
            <ellipse key={x} cx={x} cy={BP_Y[i] + b * 1.5 + t + 30} rx={5} ry={3} />
          ))}
        </g>
      ))}
    </svg>
  );
}
const geoRC = (m: Measure): RouteGeo => {
  const { cx, x, p1, p2, g, gx } = sides(m);
  const head = m.rect(".rx__label").top - 40;
  const svg = m.rect(".rx-c__svg");
  const vx = svg.left + ((150 + BP.a) / 300) * svg.width; // top part's right vertex
  const vy = svg.top + ((BP_Y[0] + BP.b) / 340) * svg.height;
  return {
    pts: [[cx, m.sec], [cx, head], [x, head], [x, g], [gx, g]],
    stops: [{ x, y: p1 }, { x, y: p2 }, { x: gx, y: g, goal: true }],
    plane: plane06(m, gx),
    guides: [[[vx + 8, vy], [x - 14, vy]]],
  };
};
function RouteC() {
  return (
    <RouteShell k="rx-c" geo={geoRC}>
      <Label k="rx-c" />
      <div className="rx-c__fig">
        <BlueprintGraphic />
      </div>
      <Body />
    </RouteShell>
  );
}

/* 07-D Sculptural Object: one object on the centre axis — a board about to be seated on a base (4 units apart), the
   moment before assembly. The route enters from the top centre and runs behind it. Isometric 30°, flat faces. */
type Cuboid = { o: [number, number, number]; s: [number, number, number]; c: [string, string, string] };
const OBJ: Cuboid[] = [
  { o: [0, 0, 0], s: [96, 64, 10], c: ["#ffffff", "#e4e4e4", "#d0d0d0"] },
  { o: [30, 26, 10], s: [6, 12, 6], c: ["#ffdb00", "#e8c600", "#d6b600"] },
  { o: [0, 0, 18], s: [12, 64, 70], c: ["#0a64b4", "#0058a3", "#004b8c"] },
];
function iso([x, y, z]: [number, number, number]): Pt {
  return [120 + (x - y) * 0.866, 120 + (x + y) * 0.5 - z];
}
function ObjectGraphic() {
  return (
    <svg className="rx-d__svg" viewBox="40 20 160 160" aria-hidden="true">
      {OBJ.map(({ o: [x, y, z], s: [w, d, h], c }, i) => {
        const P = (a: number, b: number, e: number) => iso([x + a, y + b, z + e]).join(" ");
        return (
          <g key={i}>
            <path fill={c[0]} d={`M${P(0, 0, h)} L${P(w, 0, h)} L${P(w, d, h)} L${P(0, d, h)} Z`} />
            <path fill={c[1]} d={`M${P(0, d, 0)} L${P(w, d, 0)} L${P(w, d, h)} L${P(0, d, h)} Z`} />
            <path fill={c[2]} d={`M${P(w, 0, 0)} L${P(w, d, 0)} L${P(w, d, h)} L${P(w, 0, h)} Z`} />
          </g>
        );
      })}
    </svg>
  );
}
const geoRD = (m: Measure): RouteGeo => {
  const { cx, x, p1, p2, g, gx } = sides(m);
  const head = m.rect(".rx__label").top - 40;
  return {
    pts: [[cx, m.sec], [cx, head], [x, head], [x, g], [gx, g]],
    stops: [{ x, y: p1 }, { x, y: p2 }, { x: gx, y: g, goal: true }],
    plane: plane06(m, gx),
  };
};
function RouteD() {
  return (
    <RouteShell k="rx-d" geo={geoRD}>
      <div className="rx-d__fig">
        <ObjectGraphic />
      </div>
      <Label k="rx-d" />
      <Body />
    </RouteShell>
  );
}

/* 07-E Typographic Structure: the centre axis is the grid's gutter. The heading, set in two lines, is right-aligned to
   it; process and purpose read from it. One straight line, no turns: entry, two process nodes, terminus. */
const geoRE = (m: Measure): RouteGeo => {
  const { cx, p1, p2, g } = sides(m);
  return {
    pts: [[cx, m.sec], [cx, g]],
    stops: [{ x: cx, y: p1 }, { x: cx, y: p2 }, { x: cx, y: g, goal: true }],
  };
};
function RouteE() {
  return (
    <RouteShell k="rx-e" geo={geoRE}>
      <header className="rx-e__head">
        <Index id="ovr-h-rx-e" />
        <h3 className="nx__title">
          <span>IKEA</span> <span>RE-Design</span>
        </h3>
      </header>
      <Body />
    </RouteShell>
  );
}

/* ── 08 · Pendant Lighting Narrative (exploration, NOT adopted) ──
   Base = the user's edited Figma 07-E (Design Refinement 46:676, read 2026-12-11): body 16 / 500 / 160% / −0.4992px,
   paragraphs 32 apart with the author's own line breaks, purpose 20 / 700 / 150% / −0.72px, heading 63.936 / 100%,
   index → heading 54.8, process → purpose 94.4, block 12.6px above centre. 08-0 shows that base unchanged (no lamp).
   08-A…E read the centre line as the cord of a pendant lamp: the cord is the Route Line (same path, same scroll-linked
   draw), the lamp body is a separate layer that hangs from the cord's tip (useRouteMotion → .pd__body), and its light
   is a third layer that only comes on at arrival (data-goal, or the panel's lit toggle). */
const PD_P1 = ["IKEA App은 상품 탐색과 구매를 지원하는 공식 애플리케이션으로, 멤버십 연동과", "AR 시뮬레이션 등 다양한 기능을 제공하고 있습니다."];
const PD_P2 = ["그러나 실제 사용자 평가는 상품 이미지와 정보 접근성은 비교적 우수하다는 평가를 받지만,", "탐색 과정의 직관성이 부족하고 구매 절차가 길며 반복적이라는 점이", "주요 불편 요소로 지적되고 있습니다."];
const PD_GOAL = ["따라서 IKEA App의 VOC 조사를 바탕으로 한", "탐색 구조 단순화와 구매 과정 최적화를 위한", "리디자인을 진행하였습니다."];
const lines = (ls: string[]) => ls.map((l, i) => (i ? [<br key={i} />, l] : l));
function PdText({ k }: { k: Key }) {
  return (
    <>
      <header className="rx-e__head">
        <Index id={`ovr-h-${k}`} />
        <h3 className="nx__title">
          <span>IKEA</span> <span>RE-Design</span>
        </h3>
      </header>
      <div className="nx__process">
        <p className="nx-p1">{lines(PD_P1)}</p>
        <p className="nx-p2">{lines(PD_P2)}</p>
      </div>
      <div className="nx__goal">
        <p>{lines(PD_GOAL)}</p>
      </div>
    </>
  );
}
/** cord: section top → the lamp's anchor (top of the lamp layer, never transformed) */
const cord = (m: Measure) => ({ cx: Math.round(m.w / 2), top: m.rect(".pd__lamp").top, p1: m.line(".nx-p1"), p2: m.line(".nx-p2") });
const geoP0 = (m: Measure): RouteGeo => {
  const { cx, p1, p2, g } = sides(m);
  return { pts: [[cx, m.sec], [cx, g]], stops: [{ x: cx, y: p1 }, { x: cx, y: p2 }, { x: cx, y: g, goal: true }] };
};
const geoPCord = (m: Measure): RouteGeo => {
  const { cx, top } = cord(m);
  return { pts: [[cx, m.sec], [cx, top]], stops: [] };
};
const geoPNodes = (m: Measure): RouteGeo => {
  const { cx, top, p1, p2 } = cord(m);
  return { pts: [[cx, m.sec], [cx, top]], stops: [{ x: cx, y: p1 }, { x: cx, y: p2 }] };
};
/* 08-D: the route itself draws the lamp: down the axis, around the cap and the shade, back to the cap. Bulb = terminus. */
const geoPD = (m: Measure): RouteGeo => {
  const { cx, top: t, p1, p2 } = cord(m);
  const rim = t + 70;
  return {
    pts: [[cx, m.sec], [cx, t], [cx - 8, t], [cx - 8, t + 12], [cx - 50, rim], [cx + 50, rim], [cx + 8, t + 12], [cx + 8, t], [cx, t]],
    stops: [{ x: cx, y: p1 }, { x: cx, y: p2 }, { x: cx, y: rim + 11, goal: true }],
    guides: [
      [[cx - 46, rim + 8], [cx - 74, rim + 30]],
      [[cx + 46, rim + 8], [cx + 74, rim + 30]],
    ],
    r: 3,
  };
};
function Lamp({ children }: { children: ReactNode }) {
  return (
    <div className="pd__lamp" aria-hidden="true">
      <div className="pd__body">{children}</div>
    </div>
  );
}
function Pendant0() {
  return (
    <RouteShell k="pd-0" cls="rx-e pd pd-0" geo={geoP0}>
      <PdText k="pd-0" />
    </RouteShell>
  );
}
/* 08-A Photorealistic: a generated product photograph (Figma AI, gpt-image-2.5-flare; no real product, no logo). Its
   own black cord continues the drawn cord at the same width (3.3px) and x; white background removed with multiply. */
function PendantA() {
  return (
    <RouteShell k="pd-a" cls="rx-e pd pd-a" geo={geoPCord}>
      <Lamp>
        <span className="pd__light pd__lit" />
        <Image className="pd__photo" src="/overview/pendant-photo.png" alt="" width={408} height={258} />
      </Lamp>
      <PdText k="pd-a" />
    </RouteShell>
  );
}
/* 08-A+ Refinement: 08-A's photo, cord and light unchanged in kind; only scaled (host --sw = visible shade width, the
   cord width follows the photo's own cord, 10/381 of it). The text reveal is driven by useRouteMotion (host data-pm). */
function PendantAPlus() {
  return (
    <RouteShell k="pd-ap" cls="rx-e pd pd-a pd-ap" geo={geoPCord}>
      <Lamp>
        <span className="pd__light pd__lit" />
        <Image className="pd__photo" src="/overview/pendant-photo.png" alt="" width={408} height={258} />
      </Lamp>
      <PdText k="pd-ap" />
    </RouteShell>
  );
}
/* 08-A+ Final: the confirmed Overview content itself (shared with /proto/showcase), inside this page's section shell */
function PendantFinal() {
  return (
    <Shell k="pd-f">
      <OverviewPendant headingId="ovr-h-pd-f" />
    </Shell>
  );
}
/* 08-B 2D Graphic: flat cone shade in IKEA Blue on the Blue 4px route, a Yellow emitting rim and a flat Yellow beam that
   falls across the purpose (the Showcase spotlight's colour, now as a lamp). Process nodes kept as in 07-E. */
function PendantB() {
  return (
    <RouteShell k="pd-b" cls="rx-e pd pd-b" geo={geoPNodes}>
      <Lamp>
        <span className="pd__beam pd__lit" />
        <svg className="pd__svg" viewBox="0 0 140 84">
          <rect className="pd-b__cap" x="63" y="0" width="14" height="11" />
          <path className="pd-b__shade" d="M52 10 H88 L136 68 H4 Z" />
          <path className="pd-b__bulb" d="M58 70 A12 12 0 0 0 82 70 Z" />
          <path className="pd-b__bulb pd__lit" d="M58 70 A12 12 0 0 0 82 70 Z" />
          <rect className="pd-b__rim" x="4" y="66" width="132" height="4" />
        </svg>
      </Lamp>
      <PdText k="pd-b" />
    </RouteShell>
  );
}
/* 08-C Stylized 3D: a matte warm-white bell seen slightly from below (open ellipse, sphere bulb), soft gradient shading,
   graphite cord; process nodes become matte cord grips. Warm-white pool, not yellow. */
function PendantC() {
  return (
    <RouteShell k="pd-c" cls="rx-e pd pd-c" geo={geoPNodes}>
      <Lamp>
        <span className="pd__light pd__lit" />
        <svg className="pd__svg" viewBox="0 0 128 112">
          <defs>
            <linearGradient id="pdc-cap" x1="0" x2="1">
              <stop offset="0" stopColor="#5b5b5b" />
              <stop offset="0.45" stopColor="#2c2c2c" />
              <stop offset="1" stopColor="#454545" />
            </linearGradient>
            <linearGradient id="pdc-shade" x1="0" x2="1">
              <stop offset="0" stopColor="#d6d0c5" />
              <stop offset="0.32" stopColor="#f7f4ee" />
              <stop offset="0.62" stopColor="#ebe5da" />
              <stop offset="1" stopColor="#b9b2a6" />
            </linearGradient>
            <radialGradient id="pdc-open-off" cx="0.5" cy="0.3" r="0.7">
              <stop offset="0" stopColor="#cfc9be" />
              <stop offset="1" stopColor="#a9a296" />
            </radialGradient>
            <radialGradient id="pdc-open-on" cx="0.5" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#fffbea" />
              <stop offset="0.6" stopColor="#ffe9b3" />
              <stop offset="1" stopColor="#f4cf7c" />
            </radialGradient>
            <radialGradient id="pdc-bulb" cx="0.4" cy="0.35" r="0.65">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#ffe6a3" />
            </radialGradient>
          </defs>
          <rect x="58" y="0" width="12" height="15" rx="2" fill="url(#pdc-cap)" />
          <path d="M64 12 C42 12 36 30 32 52 C28 74 16 84 6 92 H122 C112 84 100 74 96 52 C92 30 86 12 64 12 Z" fill="url(#pdc-shade)" />
          <path d="M40 30 C38 40 36 52 34 62" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.7" fill="none" />
          <ellipse cx="64" cy="92" rx="58" ry="10" fill="url(#pdc-open-off)" />
          <ellipse className="pd__lit" cx="64" cy="92" rx="58" ry="10" fill="url(#pdc-open-on)" />
          <circle className="pd__lit" cx="64" cy="94" r="9" fill="url(#pdc-bulb)" />
        </svg>
      </Lamp>
      <PdText k="pd-c" />
    </RouteShell>
  );
}
/* 08-D Assembly Blueprint: no separate object. The 4px Blue route draws the lamp in outline (cap, cone, rim) and the
   07-E terminus becomes the bulb, filled Yellow on arrival; two dashed rays appear when it is lit. */
function PendantD() {
  return (
    <RouteShell k="pd-d" cls="rx-e pd pd-d" geo={geoPD}>
      <div className="pd__lamp" aria-hidden="true" />
      <PdText k="pd-d" />
    </RouteShell>
  );
}
/* 08-E Overhead Light (layout variant): the lamp hangs high on the axis, above the text block, and its light falls
   over the whole Overview: the Showcase's yellow spotlight fades out as this one comes on. Layered discs, between
   flat and 3D. No nodes: the route ends at the lamp, the text keeps the edited Figma positions. */
function PendantE() {
  return (
    <RouteShell k="pd-e" cls="rx-e pd pd-e" geo={geoPCord}>
      <Lamp>
        <span className="pd__light pd__lit" />
        <svg className="pd__svg" viewBox="0 0 240 78">
          <defs>
            <linearGradient id="pde-plate" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#e6e1d7" />
            </linearGradient>
          </defs>
          <rect x="113" y="0" width="14" height="12" rx="2" fill="#1f1f1f" />
          <ellipse className="pd-e__glow pd__lit" cx="120" cy="72" rx="106" ry="5" />
          <ellipse className="pd-e__glow pd__lit" cx="120" cy="50" rx="56" ry="3.5" />
          <ellipse className="pd-e__glow pd__lit" cx="120" cy="32" rx="34" ry="2.5" />
          <path className="pd-e__plate" d="M86 32 Q120 6 154 32 Z" fill="url(#pde-plate)" />
          <path className="pd-e__plate" d="M64 50 Q120 20 176 50 Z" fill="url(#pde-plate)" />
          <path className="pd-e__plate" d="M12 72 Q120 30 228 72 Z" fill="url(#pde-plate)" />
        </svg>
      </Lamp>
      <PdText k="pd-e" />
    </RouteShell>
  );
}

const VIEWS: Record<Key, () => ReactNode> = {
  original: Original,
  editorial: Editorial,
  brand: Brand,
  image: ImageLed,
  narrative: Narrative,
  "na-a": NarrativeA,
  "na-b": NarrativeB,
  "na-c": NarrativeC,
  "nx-a": NarrativeXA,
  "nx-b": NarrativeXB,
  "nx-c": NarrativeXC,
  "g-a": GraphicA,
  "g-b": GraphicB,
  "g-c": GraphicC,
  "rx-a": RouteA,
  "rx-b": RouteB,
  "rx-c": RouteC,
  "rx-d": RouteD,
  "rx-e": RouteE,
  "pd-0": Pendant0,
  "pd-a": PendantA,
  "pd-ap": PendantAPlus,
  "pd-f": PendantFinal,
  "pd-b": PendantB,
  "pd-c": PendantC,
  "pd-d": PendantD,
  "pd-e": PendantE,
};

/* ── comparison panel ── */
type Trans = "auto" | "normal";
type Line = "draw" | "static" | "overlap" | "scroll";
const LINES: Line[] = ["draw", "static", "overlap", "scroll"];
const LINE_LABEL: Record<Line, string> = { static: "Static", draw: "A After Arrival", overlap: "B Overlapping", scroll: "C Scroll-linked" };
const OTS = ["geo", "50", "65", "80"];
const OT_LABEL: Record<string, string> = { geo: "실측 (첫 노드 90%)", "50": "주행 50%", "65": "주행 65%", "80": "주행 80%" };
const MAPS = ["visible", "linear"];
const QPS = [0, 25, 50, 75, 100];
type Motion = { ot: string; map: string; qp: number | null };
const DRAW_DURS = [500, 700, 900, 1200];
const DRAW_DELAYS = [0, 100, 150];
type Timing = { dur: number; delay: number };
type Lit = "auto" | "off" | "on";
const LITS: Lit[] = ["auto", "off", "on"];
const LIT_LABEL: Record<Lit, string> = { auto: "자동 (도착 시)", off: "끔", on: "켬" };
/* 08-A+ comparison: visible shade width at 1920 (128 = 08-A) and paragraph motion */
const LWS = [72, 88, 96, 104, 128];
type Pm = "static" | "fade" | "slide" | "light";
const PMS: Pm[] = ["static", "fade", "slide", "light"];
const PM_LABEL: Record<Pm, string> = { static: "정적 (08-A)", fade: "A Sequential Fade", slide: "B Slide & Fade", light: "C Light Reveal" };
const PD_DEFAULT = { lw: 88, pm: "light" as Pm }; // recommendation, not approved
function Panel({ opt, setOpt, jump, trans, setTrans, still, line, setLine, timing, setTiming, motion, setMotion, freeze, lit, setLit, pd, setPd }: { opt: Key; setOpt: (k: Key) => void; jump: () => void; trans: Trans; setTrans: (v: Trans) => void; still: boolean; line: Line; setLine: (v: Line) => void; timing: Timing; setTiming: (v: Timing) => void; motion: Motion; setMotion: (v: Partial<Motion>) => void; freeze: (p: number | null) => void; lit: Lit; setLit: (v: Lit) => void; pd: { lw: number; pm: Pm }; setPd: (v: Partial<{ lw: number; pm: Pm }>) => void }) {
  const rx = opt.startsWith("rx-") || opt.startsWith("pd-");
  const lamp = opt.startsWith("pd-") && opt !== "pd-0";
  const timed = rx ? line === "draw" || line === "overlap" : opt.startsWith("g-") && line !== "static";
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <button type="button" className="ovr-panel__show" onClick={() => setOpen(true)}>
        Overview 비교 열기
      </button>
    );
  return (
    <aside className="ovr-panel" aria-label="Overview 시안 비교">
      <div className="ovr-panel__head">
        <p className="ovr-panel__title">Overview 시안 비교 (임시)</p>
        <button type="button" className="ovr-panel__btn" onClick={() => setOpen(false)}>
          숨기기
        </button>
      </div>
      <div className="ovr-panel__list" role="group" aria-label="시안">
        {OPTS.map((o) => (
          <button key={o.key} type="button" aria-pressed={opt === o.key} onClick={() => setOpt(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
      <p className="ovr-panel__desc">{OPTS.find((o) => o.key === opt)?.desc}</p>
      <p className="ovr-panel__sub">Showcase → Overview 전환 (QA)</p>
      <div className="ovr-panel__list ovr-panel__list--row" role="group" aria-label="Showcase에서 Overview로 넘어가는 방식">
        <button type="button" aria-pressed={trans === "auto"} onClick={() => setTrans("auto")}>
          Auto Complete 1200ms
        </button>
        <button type="button" aria-pressed={trans === "normal"} onClick={() => setTrans("normal")}>
          일반 스크롤
        </button>
      </div>
      {rx && (
        <>
          <p className="ovr-panel__sub">Route Line 모션 (07 · 08)</p>
          <div className="ovr-panel__list ovr-panel__list--two" role="group" aria-label="Route Line 모션">
            {LINES.map((l) => (
              <button key={l} type="button" aria-pressed={line === l} onClick={() => setLine(l)}>
                {LINE_LABEL[l]}
              </button>
            ))}
          </div>
          {line === "overlap" && (
            <div className="ovr-panel__list ovr-panel__list--two" role="group" aria-label="Overlapping 시작 조건">
              {OTS.map((o) => (
                <button key={o} type="button" aria-pressed={motion.ot === o} onClick={() => setMotion({ ot: o })}>
                  시작 {OT_LABEL[o]}
                </button>
              ))}
            </div>
          )}
          {line === "scroll" && (
            <div className="ovr-panel__list ovr-panel__list--row" role="group" aria-label="Scroll-linked 매핑">
              {MAPS.map((m) => (
                <button key={m} type="button" aria-pressed={motion.map === m} onClick={() => setMotion({ map: m })}>
                  {m === "linear" ? "1:1 매핑" : "보이는 구간 재매핑"}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {lamp && (
        <>
          <p className="ovr-panel__sub">조명 점등 (08 QA)</p>
          <div className="ovr-panel__list ovr-panel__list--three" role="group" aria-label="조명 점등">
            {LITS.map((l) => (
              <button key={l} type="button" aria-pressed={lit === l} onClick={() => setLit(l)}>
                {LIT_LABEL[l]}
              </button>
            ))}
          </div>
        </>
      )}
      {opt === "pd-ap" && (
        <>
          <p className="ovr-panel__sub">조명 폭 (08-A+ · 1920 기준 갓 가시 폭)</p>
          <div className="ovr-panel__list ovr-panel__list--five" role="group" aria-label="조명 폭">
            {LWS.map((w) => (
              <button key={w} type="button" aria-pressed={pd.lw === w} onClick={() => setPd({ lw: w })}>
                {w}
              </button>
            ))}
          </div>
          <p className="ovr-panel__sub">본문 모션 (08-A+)</p>
          <div className="ovr-panel__list ovr-panel__list--two" role="group" aria-label="본문 모션">
            {PMS.map((m) => (
              <button key={m} type="button" aria-pressed={pd.pm === m} onClick={() => setPd({ pm: m })}>
                {PM_LABEL[m]}
              </button>
            ))}
          </div>
        </>
      )}
      {(opt.startsWith("nx-") || opt.startsWith("g-")) && (
        <>
          <p className="ovr-panel__sub">Route Line ({opt.startsWith("g-") ? "06" : "05"} 시안)</p>
          <div className="ovr-panel__list ovr-panel__list--row" role="group" aria-label="Route Line 표시 방식">
            <button type="button" aria-pressed={line !== "static"} onClick={() => setLine("draw")}>
              Drawing
            </button>
            <button type="button" aria-pressed={line === "static"} onClick={() => setLine("static")}>
              정적
            </button>
          </div>
        </>
      )}
      {timed && (
        <>
          <p className="ovr-panel__sub">Drawing 시간 · 대기 ({rx ? "07" : "06"})</p>
          <div className="ovr-panel__list ovr-panel__list--four" role="group" aria-label="Drawing 시간">
            {DRAW_DURS.map((d) => (
              <button key={d} type="button" aria-pressed={timing.dur === d} onClick={() => setTiming({ ...timing, dur: d })}>
                {d}ms
              </button>
            ))}
          </div>
          <div className="ovr-panel__list ovr-panel__list--three" role="group" aria-label="도착 후 대기">
            {DRAW_DELAYS.map((d) => (
              <button key={d} type="button" aria-pressed={timing.delay === d} onClick={() => setTiming({ ...timing, delay: d })}>
                대기 {d}ms
              </button>
            ))}
          </div>
          <p className="ovr-panel__note">종착점 채움 150ms. 05 시안은 기존 값(150 + 1200 + 200ms) 유지.</p>
        </>
      )}
      <p className="ovr-panel__sub">전환 진행도 고정 (QA · 스크롤 위치)</p>
      <div className="ovr-panel__list ovr-panel__list--five" role="group" aria-label="전환 진행도 고정">
        {QPS.map((p) => (
          <button key={p} type="button" aria-pressed={motion.qp === p} onClick={() => freeze(p)}>
            {p}%
          </button>
        ))}
      </div>
      {motion.qp != null && (
        <p className="ovr-panel__note">
          Showcase 완료 → Overview 도착 사이 위치를 고정. 시간 기반 선은 중단 없는 주행에서 그 위치가 보일 상태로 표시. 휠·키 입력 시 해제.
        </p>
      )}
      {still && <p className="ovr-panel__note">Reduced Motion 또는 900px 이하에서는 Auto Complete가 꺼집니다.</p>}
      <button type="button" className="ovr-panel__btn ovr-panel__btn--wide" onClick={jump}>
        Overview로 이동
      </button>
      <p className="ovr-panel__note">
        직접 접근: ?opt={opt}&amp;at=overview{trans === "normal" ? "&ov=normal" : ""}
        {rx ? `&line=${line}${line === "overlap" ? `&ot=${motion.ot}` : ""}${line === "scroll" ? `&map=${motion.map}` : ""}` : ""}
        {timed ? `&dd=${timing.dur}&dl=${timing.delay}` : ""}
        {lamp && lit !== "auto" ? `&lit=${lit}` : ""}
        {opt === "pd-ap" ? `&lw=${pd.lw}&pm=${pd.pm}` : ""}
      </p>
    </aside>
  );
}

export default function OverviewRefinementClient() {
  const [opt, setOpt] = useState<Key>("original");
  const [trans, setTransState] = useState<Trans>("auto");
  const [line, setLine] = useState<Line>("draw");
  const [timing, setTiming] = useState<Timing>({ dur: 900, delay: 0 }); // 900 / 0 approved as the time-based base
  const [motion, setMotionState] = useState<Motion>({ ot: "geo", map: "visible", qp: null });
  const [lit, setLitState] = useState<Lit>("auto");
  const setLit = useCallback((v: Lit) => {
    setLitState(v);
    const u = new URL(window.location.href);
    if (v === "auto") u.searchParams.delete("lit");
    else u.searchParams.set("lit", v);
    window.history.replaceState(null, "", u);
  }, []);
  const [pd, setPdState] = useState(PD_DEFAULT);
  const setPd = useCallback((v: Partial<{ lw: number; pm: Pm }>) => {
    setPdState((p) => ({ ...p, ...v }));
    const u = new URL(window.location.href);
    if (v.lw != null) u.searchParams.set("lw", String(v.lw));
    if (v.pm != null) u.searchParams.set("pm", v.pm);
    window.history.replaceState(null, "", u);
  }, []);
  const setMotion = useCallback((v: Partial<Motion>) => setMotionState((m) => ({ ...m, ...v })), []);
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow; // ShowcaseClient's Overview turns the drive off itself here; flag is for the panel note
  const setTrans = useCallback((v: Trans) => {
    setTransState(v);
    const u = new URL(window.location.href);
    if (v === "normal") u.searchParams.set("ov", "normal");
    else u.searchParams.delete("ov");
    window.history.replaceState(null, "", u);
  }, []);
  const keep = useRef<number | null>(null); // relative position inside the Overview, kept across option switches

  const section = () => host.current?.querySelector<HTMLElement>("[data-ovr]") ?? null;
  const jump = useCallback(() => {
    const el = host.current?.querySelector<HTMLElement>("[data-ovr]");
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
  }, []);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const o = u.get("opt") as Key | null;
    const at = u.get("at");
    const ov = u.get("ov");
    const dd = Number(u.get("dd"));
    const dl = Number(u.get("dl"));
    const ln = u.get("line") as Line | null;
    const ot = u.get("ot");
    const mp = u.get("map");
    const lt = u.get("lit") as Lit | null;
    const lw = Number(u.get("lw"));
    const pm = u.get("pm") as Pm | null;
    const id = requestAnimationFrame(() => {
      if (lt && LITS.includes(lt)) setLitState(lt);
      if (LWS.includes(lw) || (pm && PMS.includes(pm)))
        setPdState((p) => ({ lw: LWS.includes(lw) ? lw : p.lw, pm: pm && PMS.includes(pm) ? pm : p.pm }));
      if (o && KEYS.includes(o)) setOpt(o);
      if (ov === "normal") setTransState("normal");
      if (ln && LINES.includes(ln)) setLine(ln);
      if ((ot && OTS.includes(ot)) || (mp && MAPS.includes(mp)))
        setMotionState((m) => ({ ...m, ot: ot && OTS.includes(ot) ? ot : m.ot, map: mp && MAPS.includes(mp) ? mp : m.map }));
      if (DRAW_DURS.includes(dd) || DRAW_DELAYS.includes(dl))
        setTiming((v) => ({ dur: DRAW_DURS.includes(dd) ? dd : v.dur, delay: DRAW_DELAYS.includes(dl) ? dl : v.delay }));
    });
    // Cover device scale and Formation layout settle ~400ms after first paint (ShowcaseClient); jump after that
    const t = at === "overview" ? window.setTimeout(jump, 700) : 0;
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
    };
  }, [jump]);

  const choose = useCallback((k: Key) => {
    const el = host.current?.querySelector<HTMLElement>("[data-ovr]");
    if (el) {
      const b = el.getBoundingClientRect();
      const mid = window.innerHeight / 2;
      // only when the viewport centre is inside the Overview; otherwise the switch cannot move anything above it
      keep.current = b.top <= mid && b.bottom >= mid ? (mid - b.top) / b.height : null;
    }
    setOpt(k);
    const u = new URL(window.location.href);
    u.searchParams.set("opt", k);
    window.history.replaceState(null, "", u);
  }, []);

  useLayoutEffect(() => {
    const rel = keep.current;
    keep.current = null;
    const el = section();
    if (rel == null || !el) return;
    const b = el.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + b.top + rel * b.height - window.innerHeight / 2, behavior: "instant" });
  }, [opt]);

  /* QA freeze: park the page at a position between Showcase complete and Overview arrival (the drive's own from / to:
     .sc-b top → variant top). Plain scrollTo; the confirmed hook only reacts to wheel / key / touch input. */
  const freeze = useCallback(
    (p: number | null) => {
      setMotion({ qp: p });
      const sc = document.querySelector<HTMLElement>(".sc .sc-b");
      const el = host.current?.querySelector<HTMLElement>("[data-ovr]");
      if (p == null || !sc || !el) return;
      const from = Math.ceil(sc.getBoundingClientRect().top + window.scrollY);
      const to = Math.ceil(el.getBoundingClientRect().top + window.scrollY);
      window.scrollTo({ top: from + ((to - from) * p) / 100, behavior: "instant" });
    },
    [setMotion],
  );
  useEffect(() => {
    if (motion.qp == null) return;
    const off = (e: Event) => {
      if (e instanceof KeyboardEvent && !["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key)) return;
      setMotion({ qp: null });
    };
    window.addEventListener("wheel", off, { passive: true });
    window.addEventListener("touchstart", off, { passive: true });
    window.addEventListener("keydown", off);
    return () => {
      window.removeEventListener("wheel", off);
      window.removeEventListener("touchstart", off);
      window.removeEventListener("keydown", off);
    };
  }, [motion.qp, setMotion]);
  const chooseLine = useCallback((l: Line) => {
    setLine(l);
    const u = new URL(window.location.href);
    u.searchParams.set("line", l);
    window.history.replaceState(null, "", u);
  }, []);

  const View = VIEWS[opt];
  return (
    <>
      <div className="ovr-page">
        {/* the confirmed Showcase → Overview Auto Complete lives in ShowcaseClient; QA toggle = its prop (one instance) */}
        <ShowcaseClient overviewAuto={trans === "auto"} />
      </div>
      <div
        ref={host}
        className="hy ovr-host"
        data-line={line}
        data-ot={motion.ot}
        data-map={motion.map}
        data-qp={motion.qp ?? undefined}
        data-lit={lit}
        data-pm={pd.pm}
        style={{ "--draw-dur": `${timing.dur}ms`, "--draw-delay": `${timing.delay}ms`, "--sw": `${pd.lw}px` } as React.CSSProperties}
      >
        <View key={opt} />
      </div>
      <Panel opt={opt} setOpt={choose} jump={jump} trans={trans} setTrans={setTrans} still={still} line={line} setLine={chooseLine} timing={timing} setTiming={setTiming} motion={motion} setMotion={setMotion} freeze={freeze} lit={lit} setLit={setLit} pd={pd} setPd={setPd} />
    </>
  );
}
