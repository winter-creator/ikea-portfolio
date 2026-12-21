"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useMedia, useReducedMotion } from "../../_app/hooks";
import ShowcaseClient from "../../showcase/ShowcaseClient";
import { BODY, FEATURED, GROUPS, HEADING, VOC, voc, type Voc } from "../user-data";
import { useAutoUser } from "../useAutoUser";
import { DIM0, DIM_BODY0, DIM_MOS, Index, pad2, Shell, useReveal, UserResearchCP, type Align, type Mo } from "../UserResearch";

/* Section 03 · User Research — design-direction comparison (temporary, NOT adopted; 2026-12-12).
   Cover → Showcase → Overview → Desk Research are the confirmed /proto/showcase, rendered unchanged
   (<ShowcaseClient desk />, every confirmed hook and setting included). The variant follows as the next section;
   Desk Research Stage 02 → User Research uses the common 1200ms Sine Auto Complete (useAutoUser).
   Content: user-data.ts (verbatim original, 12 VOC). One representative interaction per variant. */

type Key = "original" | "a" | "b" | "c" | "d" | "cp";
const OPTS: { key: Key; label: string; desc: string }[] = [
  { key: "original", label: "Original", desc: "원본 Figma 35:186 그대로. 2행 Glass Card(320×180), 본문 3줄 말줄임, 화면 밖 카드는 잘림(원본에 이동 방식 정의 없음 → 정적). 폰트만 프로젝트 폰트(Noto Sans KR)." },
  { key: "a", label: "A Voice Stream", desc: "2행 흐름 발전. 회색 무대 위 흰 카드(그림자·Glass 없음), 본문 전문. 두 행이 반대 방향으로 천천히 흐름(24px/s, 미확정). Hover·Focus 시 정지, 가로 스크롤·버튼으로 직접 이동, 정지 버튼." },
  { key: "b", label: "B VOC Clustering", desc: "실제 리뷰 내용 기준 분석 분류 4개(탐색 → 판단 → 구매 + 안정성, 빈도 아님). 그룹 머리글 + Divider + 리뷰 목록. 그룹 → 리뷰 순차 Reveal." },
  { key: "c", label: "C Editorial Voice", desc: "Overview·Desk 중앙 축. 왼쪽 Index·Heading·설명(Sticky), 오른쪽 12개 리뷰를 읽는 크기로 세로 나열(Long-form). 노출 시 리뷰 단위 Reveal." },
  { key: "d", label: "D Featured Voice", desc: "리뷰 하나를 크게(기본: VOC 02, 가장 구체적인 사용 맥락), 12개 목록에서 선택해 Focus 전환. 자동 재생 없음. 한 화면." },
  { key: "cp", label: "C+ Editorial Voice (선택안 개선)", desc: "C 선택 후 좌측 정렬 통일. Overview·Desk Stage 01과 같은 규칙: Index·Heading만 왼쪽(축 − 56에서 끝, 오른쪽 정렬, 간격 clamp(20, 5.07svh, 54.8)), 설명 문장은 오른쪽 축 + 28. 왼쪽은 화면 높이 Sticky 안에서 세로 가운데(Desk Stage 01과 같은 위치). 오른쪽 VOC는 C 그대로." },
];
const KEYS = OPTS.map((o) => o.key);
type Jump = "top" | "overview" | "s1" | "s2" | "ur";
const JUMPS: Jump[] = ["top", "overview", "s1", "s2", "ur"];


/* ── Original · 35:186 ── */
function Original() {
  return (
    <Shell k="original">
      <div className="uro">
        <Index id="ur-h-original" />
        <div className="uro-text">
          <h3>{HEADING}</h3>
          <p>{BODY}</p>
        </div>
        <div className="uro-rows">
          {([1, 2] as const).map((r) => (
            <ul key={r} className={`uro-row uro-row--${r}`} aria-label={`VOC ${r}행`}>
              {VOC.filter((v) => v.row === r).map((v) => (
                <li key={v.n} className="uro-card">
                  <p className="uro-card__t">
                    <span>{v.title}</span>
                  </p>
                  <div className="uro-card__bx">
                    <p className="uro-card__b">{v.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* ── A · Voice Stream ── */
const SPEED = 24; // px/s — exploration value, NOT final
const HOLD_MS = 2500; // after a manual move the row waits this long before flowing again
function Card({ v }: { v: Voc }) {
  return (
    <li className="ura-card">
      <p className="ur-num">VOC {pad2(v.n)}</p>
      <p className="ura-card__t">{v.title}</p>
      <p className="ura-card__b">{v.body}</p>
    </li>
  );
}
type RowApi = { step: (s: -1 | 1) => void };
function StreamRow({ items, dir, start, paused, label, apiRef }: { items: Voc[]; dir: 1 | -1; start: number; paused: boolean; label: string; apiRef: RefObject<RowApi | null> }) {
  const row = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    const el = row.current;
    const set = el?.querySelector<HTMLElement>(".ura-set");
    if (!el || !set) return;
    // three copies [clone][real][clone]; the position lives in the middle copy and wraps by one copy width
    let unit = set.offsetWidth;
    let pos = unit + start;
    let last = performance.now();
    let hold = 0;
    let hover = false;
    let focus = false;
    let seen = false;
    let raf = 0;
    const wrap = () => {
      if (pos < unit) pos += unit;
      else if (pos >= unit * 2) pos -= unit;
    };
    el.scrollLeft = pos;
    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (!pausedRef.current && !hover && !focus && seen && now > hold) {
        pos += (dir * SPEED * dt) / 1000;
        wrap();
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onScroll = () => {
      if (Math.abs(el.scrollLeft - pos) <= 2) return;
      pos = el.scrollLeft; // a manual move (trackpad, keyboard, buttons) wins
      hold = performance.now() + HOLD_MS;
      if (pos < unit || pos >= unit * 2) {
        wrap();
        el.scrollLeft = pos;
      }
    };
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    io.observe(el);
    const ro = new ResizeObserver(() => {
      const k = pos / unit;
      unit = set.offsetWidth;
      pos = unit * k;
      el.scrollLeft = pos;
    });
    ro.observe(set);
    const enter = () => (hover = true);
    const leave = () => (hover = false);
    const fin = () => (focus = true);
    const fout = (e: FocusEvent) => (focus = el.contains(e.relatedTarget as Node | null));
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", fin);
    el.addEventListener("focusout", fout);
    apiRef.current = {
      step: (s) => {
        const card = set.querySelector<HTMLElement>(".ura-card");
        const w = card ? card.offsetWidth + parseFloat(getComputedStyle(card).marginRight) : 400;
        hold = performance.now() + HOLD_MS;
        el.scrollTo({ left: pos + s * w, behavior: "smooth" });
      },
    };
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", fin);
      el.removeEventListener("focusout", fout);
      apiRef.current = null;
    };
  }, [dir, start, apiRef]);
  return (
    <div className="ura-row" ref={row} tabIndex={0} role="region" aria-label={label}>
      <ul className="ura-track">
        {[0, 1, 2].map((c) => (
          <li key={c} className="ura-set-wrap" aria-hidden={c !== 1 || undefined} inert={c !== 1 || undefined}>
            <ul className="ura-set">
              {items.map((v) => (
                <Card key={v.n} v={v} />
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
function VariantA({ still }: { still: boolean }) {
  const [paused, setPaused] = useState(false);
  const r1 = useRef<RowApi | null>(null);
  const r2 = useRef<RowApi | null>(null);
  const rows: [Voc[], 1 | -1, number, RefObject<RowApi | null>][] = [
    [VOC.filter((v) => v.row === 1), 1, 0, r1],
    [VOC.filter((v) => v.row === 2), -1, 240, r2],
  ];
  return (
    <Shell k="a" still={still}>
      <div className="ura">
        <header className="ur-head ur-head--center">
          <Index id="ur-h-a" />
          <h3 className="ur-heading">{HEADING}</h3>
          <p className="ur-body">{BODY}</p>
        </header>
        {still ? (
          <ul className="ura-grid" aria-label="VOC 12개">
            {VOC.map((v) => (
              <Card key={v.n} v={v} />
            ))}
          </ul>
        ) : (
          <>
            <div className="ura-rows">
              {rows.map(([items, dir, start, api], i) => (
                <StreamRow key={i} items={items} dir={dir} start={start} paused={paused} apiRef={api} label={`VOC ${i + 1}행 · 가로 스크롤`} />
              ))}
            </div>
            <div className="ura-ctrl">
              <button type="button" className="ur-btn" onClick={() => [r1, r2].forEach((r, i) => r.current?.step(i ? 1 : -1))} aria-label="이전 의견">
                ←
              </button>
              <button type="button" className="ur-btn ur-btn--text" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
                {paused ? "흐름 재생" : "흐름 멈춤"}
              </button>
              <button type="button" className="ur-btn" onClick={() => [r1, r2].forEach((r, i) => r.current?.step(i ? -1 : 1))} aria-label="다음 의견">
                →
              </button>
              <p className="ur-note">카드에 올리거나 포커스하면 멈춥니다 · 가로 스크롤로 직접 이동</p>
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}

/* ── B · VOC Clustering ── */
function VariantB({ still }: { still: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root, still);
  return (
    <Shell k="b" still={still}>
      <div className="urb" ref={root}>
        <header className="ur-axis">
          <div className="ur-axis__l">
            <Index id="ur-h-b" />
            <h3 className="ur-heading">{HEADING}</h3>
          </div>
          <div className="ur-axis__r">
            <p className="ur-body">{BODY}</p>
            <p className="ur-note">아래 분류는 원본 리뷰 12개의 내용을 기준으로 한 디자인 탐색용 분석 분류입니다. 구매 흐름 순서이며 빈도나 비율을 뜻하지 않습니다.</p>
          </div>
        </header>
        <div className="urb-groups">
          {GROUPS.map((g, gi) => (
            <section key={g.key} className="urb-group" aria-labelledby={`urb-${g.key}`}>
              <header className="urb-group__head" data-rv>
                <p className="ur-num">{pad2(gi + 1)}</p>
                <h4 id={`urb-${g.key}`}>{g.name}</h4>
                <p className="urb-group__note">{g.note}</p>
              </header>
              <ul className="urb-list">
                {g.items.map((n) => {
                  const v = voc(n);
                  return (
                    <li key={n} className="urb-item" data-rv>
                      <p className="urb-item__t">
                        <span className="ur-num">VOC {pad2(n)}</span>
                        {v.title}
                      </p>
                      <p className="urb-item__b">{v.body}</p>
                      {g.also?.[n] && <p className="urb-item__also">분석 메모 · {g.also[n]}</p>}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* ── C · Editorial Voice ── */
function VariantC({ still }: { still: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root, still);
  return (
    <Shell k="c" still={still}>
      <div className="urc" ref={root}>
        <header className="urc-head">
          <Index id="ur-h-c" />
          <h3 className="ur-heading">{HEADING}</h3>
          <p className="ur-body">{BODY}</p>
        </header>
        <ol className="urc-list">
          {VOC.map((v) => (
            <li key={v.n} className="urc-item" data-rv>
              <p className="ur-num">VOC {pad2(v.n)}</p>
              <p className="urc-item__t">{v.title}</p>
              <p className="urc-item__b">{v.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </Shell>
  );
}

const MOS: { key: Mo; label: string; desc: string }[] = [
  { key: "original", label: "Original Motion", desc: "기존 C+ 그대로. 리뷰 단위 Reveal: 마운트 시 화면 85% 아래 리뷰만 숨김, 상단이 85% 선을 지나면 480ms ease-out · 12px · 같은 프레임 70ms 간격. 좌측·설명 문장은 모션 없음." },
  { key: "reveal", label: "A Sequential Reveal", desc: "공통 Entrance(섹션 상단이 화면 30%에 오면 좌측 → 설명 → 첫 VOC, 480ms ease-out · 12px · 80ms 간격) + 리뷰 노출(상단 90% 선) 기준 Reveal. 같은 프레임 최대 2단계 60ms. 화면 위로 지나친 리뷰는 즉시 표시, 역스크롤 재숨김 없음." },
  { key: "focus", label: "B Reading Focus", desc: "A + 읽는 리뷰 Focus. 읽기 선(화면 42%, 섹션 끝에서 82%까지 이동)이 들어간 리뷰의 텍스트 구역이 Active(±24px 유지 여유). 나머지 제목·본문 opacity 0.7(본문 #707070 상당, 대비 4.9:1). 360ms." },
  { key: "highlight", label: "C Editorial Highlight", desc: "A + 읽는 리뷰 제목에 Desk Research와 같은 노란 Marker(#FFDB00 55%, 글자 하단 36%). 왼쪽 → 오른쪽 420ms, 이전 리뷰는 280ms에 걷힘. 본문 변화 없음. Active 판단은 B와 동일." },
  /* 2026-12-14 round 2 — stronger Active / non-active hierarchy (Active rule = B; dim value adjustable in the panel) */
  { key: "deep", label: "B+ Deep Focus", desc: "B 강화. 비활성 VOC의 번호·제목·본문 opacity 35%(패널에서 조절, 탐색값), Divider 유지, Marker 없음. 360ms. Hover(마우스 이동)·VOC 안 Keyboard Focus·텍스트 선택 중인 VOC는 선명." },
  { key: "focused", label: "C+ Focused Highlight", desc: "B+ + C. 비활성 번호·제목·본문 35%(조절 가능), Active 제목에 노란 Marker(420ms 등장 / 280ms 제거). 투명도 360ms." },
  { key: "selective", label: "C++ Selective Focus", desc: "C+와 같되 비활성 본문만 70%(조절 가능): 번호·제목으로 강한 위계, 본문은 읽을 수 있는 수준 유지. Marker·전환 시간 C+와 동일." },
];

const ALIGNS: { key: Align; label: string }[] = [
  { key: "original", label: "기존 (상단 여백)" },
  { key: "index", label: "A Index Alignment" },
  { key: "heading", label: "B Heading Alignment" },
];
const ALIGN_KEYS = ALIGNS.map((a) => a.key);
const MO_KEYS = MOS.map((m) => m.key);


/* ── D · Featured Voice ── */
function VariantD({ still }: { still: boolean }) {
  const [cur, setCur] = useState(FEATURED);
  const v = voc(cur);
  const go = (s: -1 | 1) => setCur((c) => ((c - 1 + s + VOC.length) % VOC.length) + 1);
  return (
    <Shell k="d" still={still}>
      <div className="urd">
        <header className="ur-head">
          <Index id="ur-h-d" />
          <h3 className="ur-heading">{HEADING}</h3>
          <p className="ur-body">{BODY}</p>
        </header>
        <div className="urd-main">
          <figure className="urd-focus" aria-live="polite">
            <div className="urd-quote" key={cur}>
              <p className="ur-num">VOC {pad2(v.n)}</p>
              <p className="urd-quote__t">{v.title}</p>
              <blockquote className="urd-quote__b">
                <p>{v.body}</p>
              </blockquote>
            </div>
            <figcaption className="urd-nav">
              <button type="button" className="ur-btn" onClick={() => go(-1)} aria-label="이전 의견">
                ←
              </button>
              <span className="urd-count">
                {pad2(cur)} <span aria-hidden="true">/</span> {VOC.length}
              </span>
              <button type="button" className="ur-btn" onClick={() => go(1)} aria-label="다음 의견">
                →
              </button>
            </figcaption>
          </figure>
          <ol className="urd-list" aria-label="VOC 12개">
            {VOC.map((x) => (
              <li key={x.n}>
                <button type="button" aria-pressed={x.n === cur} onClick={() => setCur(x.n)}>
                  <span className="ur-num">{pad2(x.n)}</span>
                  {x.title}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Shell>
  );
}

const VIEWS: Record<Key, (p: { still: boolean }) => ReactNode> = { original: Original, a: VariantA, b: VariantB, c: VariantC, d: VariantD, cp: UserResearchCP };

/* WCAG 2.x contrast of a text colour at opacity a composited on white (the section background) */
const lum = (rgb: number[]) => {
  const c = rgb.map((v) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const onWhite = (h: string, a: number) => hex(h).map((v) => a * v + (1 - a) * 255);
const ratio = (fg: number[], bg = [255, 255, 255]) => {
  const [x, y] = [lum(fg), lum(bg)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
function Contrast({ mo, dim, dimBody }: { mo: Mo; dim: number; dimBody: number }) {
  const b = mo === "selective" ? dimBody : dim;
  const rows: [string, string, number, number][] = [
    ["번호 12/700", "#0058a3", dim, 4.5],
    ["제목 26/700 (큰 텍스트)", "#111111", dim, 3],
    ["본문 18/500", "#333333", b, 4.5],
  ];
  return (
    <ul className="urr-panel__contrast" aria-label="비활성 VOC 텍스트 대비 (흰 배경)">
      {rows.map(([k, c, a, need]) => {
        const r = ratio(onWhite(c, a));
        return (
          <li key={k} data-fail={r < need || undefined}>
            {k} · {r.toFixed(2)}:1 {r >= need ? "통과" : "미달"} ({need}:1)
          </li>
        );
      })}
    </ul>
  );
}

type DimApi = { dim: number; dimBody: number; setDim: (v: number) => void; setDimBody: (v: number) => void };
function Panel({ opt, choose, mo, chooseMo, align, setAlign, dims, jump, replay, still }: { opt: Key; choose: (k: Key) => void; mo: Mo; chooseMo: (m: Mo) => void; align: Align; setAlign: (a: Align) => void; dims: DimApi; jump: (to: Jump) => void; replay: () => void; still: boolean }) {
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <button type="button" className="urr-panel__show" onClick={() => setOpen(true)}>
        시안 비교 열기
      </button>
    );
  return (
    <aside className="urr-panel" aria-label="User Research 시안 비교">
      <div className="urr-panel__head">
        <p className="urr-panel__title">User Research 시안 비교 (임시)</p>
        <button type="button" className="urr-panel__btn" onClick={() => setOpen(false)}>
          숨기기
        </button>
      </div>
      <div className="urr-panel__list" role="group" aria-label="시안">
        {OPTS.map((o) => (
          <button key={o.key} type="button" aria-pressed={opt === o.key} onClick={() => choose(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
      <p className="urr-panel__desc">{OPTS.find((o) => o.key === opt)?.desc}</p>
      {opt === "cp" && (
        <>
          <p className="urr-panel__sub">
            Motion · 현재 <b>{MOS.find((m) => m.key === mo)?.label}</b>
          </p>
          <div className="urr-panel__list" role="group" aria-label="C+ Motion">
            {MOS.map((m) => (
              <button key={m.key} type="button" aria-pressed={mo === m.key} onClick={() => chooseMo(m.key)}>
                {m.label}
              </button>
            ))}
          </div>
          <p className="urr-panel__desc">{MOS.find((m) => m.key === mo)?.desc}</p>
          <p className="urr-panel__sub">
            우측 수직 시작 · 현재 <b>{ALIGNS.find((a) => a.key === align)?.label}</b>
          </p>
          <div className="urr-panel__list" role="group" aria-label="우측 수직 시작 위치">
            {ALIGNS.map((a) => (
              <button key={a.key} type="button" aria-pressed={align === a.key} onClick={() => setAlign(a.key)}>
                {a.label}
              </button>
            ))}
          </div>
          {DIM_MOS.includes(mo) && (
            <div className="urr-panel__dim">
              <label>
                비활성 {mo === "selective" ? "번호·제목" : "번호·제목·본문"} 투명도 <b>{Math.round(dims.dim * 100)}%</b>
                <input type="range" min={0.15} max={1} step={0.05} value={dims.dim} onChange={(e) => dims.setDim(+e.target.value)} />
              </label>
              {mo === "selective" && (
                <label>
                  비활성 본문 투명도 <b>{Math.round(dims.dimBody * 100)}%</b>
                  <input type="range" min={0.15} max={1} step={0.05} value={dims.dimBody} onChange={(e) => dims.setDimBody(+e.target.value)} />
                </label>
              )}
              <button
                type="button"
                className="urr-panel__btn"
                onClick={() => {
                  dims.setDim(DIM0);
                  dims.setDimBody(DIM_BODY0);
                }}
              >
                초기값 (35% / 본문 70%)
              </button>
              <Contrast mo={mo} dim={dims.dim} dimBody={dims.dimBody} />
              <p className="urr-panel__note">Active VOC는 원래 대비 유지(본문 12.63:1, 제목 18.88:1, 번호 7.18:1, Marker 위 제목 15.65:1). Hover·Focus로 선명해지는 것은 기본 대비 미달을 보완하지 않음.</p>
            </div>
          )}
        </>
      )}
      <div className="urr-panel__row">
        <button type="button" className="urr-panel__btn" onClick={() => jump("top")}>
          Cover부터
        </button>
        <button type="button" className="urr-panel__btn" onClick={() => jump("overview")}>
          Overview
        </button>
      </div>
      <div className="urr-panel__row">
        <button type="button" className="urr-panel__btn" onClick={() => jump("s1")}>
          Desk 01
        </button>
        <button type="button" className="urr-panel__btn" onClick={() => jump("s2")}>
          Desk 02
        </button>
        <button type="button" className="urr-panel__btn" onClick={() => jump("ur")}>
          User Research
        </button>
      </div>
      <button type="button" className="urr-panel__btn urr-panel__btn--wide" onClick={replay}>
        Desk Stage 02부터 다시 보기 (시안 초기화)
      </button>
      {still && <p className="urr-panel__note">Reduced Motion 또는 900px 이하: Auto Complete·흐름·Reveal 꺼짐, 모든 VOC 정적 표시.</p>}
      <p className="urr-panel__note">
        직접 접근: ?opt={opt}
        {opt === "cp" && <>&amp;mo={mo}</>}&amp;at=top|overview|s1|s2|ur
      </p>
    </aside>
  );
}

export default function UserRefinementClient() {
  const [opt, setOpt] = useState<Key>("original");
  const [run, setRun] = useState(0);
  const [mo, setMo] = useState<Mo>("original");
  const [dim, setDimS] = useState(DIM0);
  const [dimBody, setDimBodyS] = useState(DIM_BODY0);
  const [align, setAlignS] = useState<Align>("original");
  const setAlign = useCallback((a: Align) => {
    setAlignS(a);
    const u = new URL(window.location.href);
    u.searchParams.set("align", a);
    window.history.replaceState(null, "", u);
  }, []);
  // slider values live in the URL (dim, dimb) so a setting can be shared / reopened
  const setDim = useCallback((v: number) => {
    setDimS(v);
    const u = new URL(window.location.href);
    u.searchParams.set("dim", String(v));
    window.history.replaceState(null, "", u);
  }, []);
  const setDimBody = useCallback((v: number) => {
    setDimBodyS(v);
    const u = new URL(window.location.href);
    u.searchParams.set("dimb", String(v));
    window.history.replaceState(null, "", u);
  }, []);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  // selector changes with the variant and every replay (remounted section), so the hook re-binds to the live section
  useAutoUser(`.urr-host[data-run="${run}"] .ur--${opt}`, still ? null : 1200);

  const jump = useCallback((to: Jump) => {
    const sel = to === "overview" ? ".sc .ov" : to === "s1" || to === "s2" ? `.dsk [data-stage="${to[1]}"]` : to === "ur" ? "[data-urr]" : "";
    const el = sel ? document.querySelector<HTMLElement>(sel) : null;
    window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY : 0, behavior: "instant" });
  }, []);
  const choose = useCallback((k: Key) => {
    setOpt(k);
    const u = new URL(window.location.href);
    u.searchParams.set("opt", k);
    window.history.replaceState(null, "", u);
  }, []);
  // a motion change remounts the section (key below) so no reveal / focus state carries over
  const chooseMo = useCallback((m: Mo) => {
    setMo(m);
    const u = new URL(window.location.href);
    u.searchParams.set("mo", m);
    window.history.replaceState(null, "", u);
  }, []);
  const replay = useCallback(() => {
    jump("s2");
    requestAnimationFrame(() => setRun((r) => r + 1));
  }, [jump]);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const o = u.get("opt") as Key | null;
    const at = u.get("at") as Jump | null;
    const m = u.get("mo") as Mo | null;
    const id = requestAnimationFrame(() => {
      if (o && KEYS.includes(o)) setOpt(o);
      if (m && MO_KEYS.includes(m)) setMo(m);
      const d = parseFloat(u.get("dim") ?? "");
      const db = parseFloat(u.get("dimb") ?? "");
      if (d >= 0.15 && d <= 1) setDimS(d);
      if (db >= 0.15 && db <= 1) setDimBodyS(db);
      const al = u.get("align") as Align | null;
      if (al && ALIGN_KEYS.includes(al)) setAlignS(al);
    });
    // Cover device scale and Formation layout settle ~400ms after first paint (ShowcaseClient); jump after that
    const t = at && JUMPS.includes(at) ? window.setTimeout(() => jump(at), 700) : 0;
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
    };
  }, [jump]);

  const View = VIEWS[opt];
  return (
    <>
      <ShowcaseClient desk />
      <div className="hy urr-host" data-run={run}>
        {opt === "cp" ? <UserResearchCP key={`cp-${mo}-${align}-${run}`} still={still} mo={mo} dim={dim} dimBody={dimBody} align={align} /> : <View key={`${opt}-${run}`} still={still} />}
      </div>
      <Panel opt={opt} choose={choose} mo={mo} chooseMo={chooseMo} align={align} setAlign={setAlign} dims={{ dim, dimBody, setDim, setDimBody }} jump={jump} replay={replay} still={still} />
    </>
  );
}
