"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useMedia, useReducedMotion } from "../../_app/hooks";
import ShowcaseClient from "../../showcase/ShowcaseClient";
import { APPS, AXIS_NOTE, BODY, BODY_SENTENCES, COMPARE, CROSS, HEADING, INDEX, TITLE_FIXED, app, type AppKey, type Seg } from "../../showcase/desk-data";
import { useAutoDesk } from "../../showcase/useAutoDesk";
import { useAutoStage } from "../../showcase/useAutoStage";
import { CHART_MS, DeskResearch, type ChartMs } from "../../showcase/DeskResearch";

/* Section 04 · Desk Research — design-direction comparison (temporary, NOT adopted).
   Cover → Showcase → Overview are the confirmed /proto/showcase, rendered unchanged (ShowcaseClient, its own
   Auto Complete hooks included). The variant follows it as the next section; Overview → Desk Research uses the
   common 1200ms Sine Auto Complete (useAutoDesk). Content: desk-data.ts (verbatim original). */

type Key = "original" | "a" | "b" | "c" | "d" | "e" | "f" | "g" | "cp" | "cpp" | "c3";
const OPTS: { key: Key; label: string; desc: string }[] = [
  { key: "original", label: "Original", desc: "원본 Figma 30:2514 그대로 (글래스 카드 2개: 비교표 + 교차 사용 Matrix). 폰트만 프로젝트 폰트(Noto Sans KR)." },
  { key: "a", label: "A Editorial Axis", desc: "Overview의 중앙 축을 이어받은 2단 편집 디자인. 왼쪽 Index·제목, 오른쪽 본문 → Matrix → 비교표. 카드·그림자 없이 Hairline 표. 한 화면." },
  { key: "b", label: "B Catalogue Spec", desc: "IKEA 카탈로그 상품 정보 문법. 서비스를 상품 카드처럼(아이콘·이름·스펙 행 정렬), 교차 사용은 실제 비율 막대 + 노란 가격표 강조. Showcase 회색 무대." },
  { key: "c", label: "C Data Narrative", desc: "본문 순서대로 3장 구성의 Long-form. ① 42.0%를 100칸 Unit Chart로 ② 교차 사용 Matrix ③ 중앙 축 기준 좌우 대칭 비교. 장별 순차 Reveal." },
  { key: "d", label: "D Assembly Manual", desc: "IKEA 조립 설명서 그래픽 언어(Cover Flatpack과 연결). 검은 선, 단계 번호 1 · 2, 42.0%에 설명서식 표시 원. 색은 로고에만." },
  { key: "e", label: "E Compact Narrative (A+C)", desc: "Overview 축 위의 2 × 2 Grid. 윗줄 = 발견(왼쪽 제목 | 오른쪽 1문장 + Unit Chart + 42.0%), 아랫줄 = 근거(왼쪽 Matrix | 오른쪽 2문장 + 비교표). 약 1 Viewport. 정적." },
  { key: "f", label: "F Continuous Axis (A+C)", desc: "Overview 전선 위치(중앙)에 가는 축선 하나. 내용이 축 좌우로 이어져 내려감: 제목 | 42.0% → Matrix 설명 | Matrix → 축 위 좌우 대칭 비교로 끝남. 카드·구획 없음. 그룹별 Reveal." },
  { key: "g", label: "G Two-stage Research (A+C)", desc: "2단계. ① 발견: 중앙 제목 + 1문장, 축 기준 왼쪽 42.0%·Unit Chart | 오른쪽 Matrix. ② 비교: 회색 띠(Showcase 무대 색) 위 2문장 + 좌우 대칭 비교. 구분은 여백이 아니라 배경. ② Reveal." },
  { key: "cp", label: "C+ Data Narrative Refinement (채택안 개선)", desc: "C 채택 후 상세 개선. 3단계(발견 → 근거 → 비교) 유지. ① Overview 축 정렬 + 42.0%·Unit Chart 결합 ② Matrix 위계 정리, 42.0% 칸과 IKEA 행 · 오늘의집 열 연결 ③ 중앙 축 Spine 좌우 대칭, 강조 구절 노란 밑줄. 모션은 아래에서 비교." },
  { key: "cpp", label: "C++ Stage Flow Refinement", desc: "C+ 승인안 + 단계 이동 개선. 각 Stage = 최소 100svh, 스크롤 한 번에 한 Stage(1200ms Sine). Matrix·비교표는 실제 노출 시 등장, 핵심 강조는 Stage 도착 무렵. Stage 03 중앙 기준 UI 3종 비교." },
  { key: "c3", label: "C++ Two-stage", desc: "C++ 승인안(Stage Auto Complete) 기반. Matrix Stage 제거 → 발견(Unit Chart) · 비교(서비스 비교) 2단계. 중앙 UI A Refined Spine, Radius 0." },
];
const KEYS = OPTS.map((o) => o.key);
const SPAN = 0.6;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const title = (fix: boolean) => (fix ? TITLE_FIXED : INDEX.title);

/* ── shared parts ── */
function Logo({ k, size, name }: { k: AppKey; size: number; name?: boolean }) {
  const a = app(k);
  return (
    <span className="drr-logo" style={{ "--ls": `${size}px` } as React.CSSProperties}>
      <Image className={a.tile ? "drr-logo__img drr-logo__img--tile" : "drr-logo__img"} src={a.logo} alt={name ? "" : a.name} width={a.w} height={a.h} />
      {name && <span className="drr-logo__name">{a.name}</span>}
    </span>
  );
}
function Segs({ s }: { s: Seg[] }) {
  return (
    <>
      {s.map(([t, strong], i) =>
        strong ? (
          <strong key={i} className="drr-strong">
            {t}
          </strong>
        ) : (
          <span key={i}>{t}</span>
        ),
      )}
    </>
  );
}
function Index({ fix, id }: { fix: boolean; id: string }) {
  return (
    <h2 className="drr-index" id={id}>
      <span>{INDEX.number}</span>
      <span className="drr-index__t">{title(fix)}</span>
    </h2>
  );
}
/** heading, verbatim; "42%는" kept on one line (Korean keep-all still breaks after "%") */
function Heading() {
  const [a, b] = HEADING.split("42%는");
  return (
    <h3 className="drr-heading">
      {a}
      <span className="drr-nw">42%는</span>
      {b}
    </h3>
  );
}
/** cross-use matrix (4 × 4, original cells only). `circle`: manual-style mark on the emphasised cell (variant D) */
function Matrix({ size, note = true, circle }: { size: number; note?: boolean; circle?: boolean }) {
  return (
    <figure className="drr-mx">
      <table>
        <thead>
          <tr>
            <td />
            {APPS.map((a) => (
              <th key={a.key} scope="col">
                <Logo k={a.key} size={size} name />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {APPS.map((r) => (
            <tr key={r.key}>
              <th scope="row">
                <Logo k={r.key} size={size} name />
              </th>
              {APPS.map((c) => {
                const v = CROSS[`${r.key}>${c.key}`];
                return (
                  <td key={c.key} className={v ? (v.strong ? "is-key" : "is-val") : r.key === c.key ? "is-self" : "is-empty"}>
                    {v && <span className="drr-mx__v">{v.text}</span>}
                    {v?.strong && circle && (
                      <svg className="drr-mx__ring" viewBox="0 0 100 60" aria-hidden="true" preserveAspectRatio="none">
                        <path d="M50 4 C82 3 97 15 96 30 C95 47 74 57 48 56 C20 55 4 45 5 29 C6 14 24 5 56 6" />
                      </svg>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {note && <figcaption className="drr-note">{AXIS_NOTE}</figcaption>}
    </figure>
  );
}
/** comparison table: label | IKEA | 오늘의집, original emphasis */
function Compare({ size }: { size: number }) {
  return (
    <table className="drr-cmp">
      <thead>
        <tr>
          <td />
          <th scope="col">
            <Logo k="ikea" size={size} name />
          </th>
          <th scope="col">
            <Logo k="ohou" size={size} name />
          </th>
        </tr>
      </thead>
      <tbody>
        {COMPARE.map((r) => (
          <tr key={r.label}>
            <th scope="row">{r.label}</th>
            <td>
              <Segs s={r.ikea} />
            </td>
            <td>
              <Segs s={r.ohou} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Section shell: Overview → Desk Research background crossfade (same r maths as the Overview, white → variant bg) */
function Shell({ k, children, labelId, cls }: { k: Key; children: ReactNode; labelId: string; cls?: string }) {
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
    <section ref={ref} className={`drr drr--${k}${cls ? ` ${cls}` : ""}`} aria-labelledby={labelId} data-drr>
      {children}
    </section>
  );
}

/** one-time group reveal (variant C): only groups below the viewport at mount are armed, so nothing visible hides */
function useReveal(root: React.RefObject<HTMLElement | null>, on: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || !on) return;
    const groups = [...el.querySelectorAll<HTMLElement>("[data-reveal]")];
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          (e.target as HTMLElement).dataset.reveal = "in";
          io.unobserve(e.target);
        }),
      { threshold: 0.25 },
    );
    groups.forEach((g) => {
      if (g.getBoundingClientRect().top > window.innerHeight) {
        g.dataset.reveal = "armed";
        io.observe(g);
      }
    });
    return () => {
      io.disconnect();
      groups.forEach((g) => (g.dataset.reveal = ""));
    };
  }, [root, on]);
}

/* ── Original (Figma 30:2514 at 1920: index y80, text y245, cards y522) ── */
function Original({ fix }: { fix: boolean }) {
  return (
    <Shell k="original" labelId="drr-h-original">
      <Index fix={fix} id="drr-h-original" />
      <div className="dro-text">
        <h3>{HEADING}</h3>
        <p>
          {BODY.map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </p>
      </div>
      <div className="dro-cards">
        <div className="dro-card dro-card--cmp">
          <div className="dro-cmp">
            <span />
            <Logo k="ikea" size={46} />
            <Logo k="ohou" size={46} />
            {COMPARE.map((r) => (
              <div className="dro-cmp__row" key={r.label}>
                <span className="dro-cmp__label">{r.label}</span>
                <span>
                  <Segs s={r.ikea} />
                </span>
                <span>
                  <Segs s={r.ohou} />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="dro-card dro-card--mx">
          <Matrix size={44} note={false} />
        </div>
      </div>
    </Shell>
  );
}

/* ── A · Editorial Axis ── */
function VariantA({ fix }: { fix: boolean }) {
  return (
    <Shell k="a" labelId="drr-h-a">
      <div className="dra">
        <header className="dra__head">
          <Index fix={fix} id="drr-h-a" />
          <Heading />
        </header>
        <div className="dra__main">
          <p className="drr-body">
            {BODY_SENTENCES.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </p>
          <div className="dra__data">
            <section className="dra__group" aria-label="앱 교차 사용">
              <p className="drr-group">앱 교차 사용</p>
              <Matrix size={30} />
            </section>
            <section className="dra__group" aria-label="IKEA · 오늘의집 비교">
              <p className="drr-group">IKEA · 오늘의집 비교</p>
              <Compare size={30} />
            </section>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ── B · Catalogue Spec ── */
const BARS: { group: string; rows: [AppKey, AppKey][] }[] = [
  { group: "IKEA 사용자 중", rows: [["ikea", "ohou"], ["ikea", "hanssem"], ["ikea", "jaju"]] },
  { group: "IKEA를 함께 사용", rows: [["ohou", "ikea"], ["hanssem", "ikea"], ["jaju", "ikea"]] },
];
function Bars() {
  return (
    <div className="drb-bars">
      {BARS.map((g) => (
        <div key={g.group} className="drb-bars__g">
          <p className="drr-label">{g.group}</p>
          <ul>
            {g.rows.map(([r, c]) => {
              const v = CROSS[`${r}>${c}`];
              return (
                <li key={r + c} className={v?.strong ? "is-key" : undefined}>
                  <span className="drb-bars__pair" aria-label={`${app(r).name} 사용자 중 ${app(c).name} 함께 사용`}>
                    <Logo k={r} size={22} />
                    <span aria-hidden="true">→</span>
                    <Logo k={c} size={22} />
                  </span>
                  <span className="drb-bars__track" aria-hidden="true">
                    {v && <span className="drb-bars__fill" style={{ width: `${v.v}%` }} />}
                  </span>
                  <span className="drb-bars__v">{v ? v.text : <span className="drr-none">—</span>}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <p className="drr-note">막대 길이 = 0–100% 실제 비율 · — 원본 공란 · {AXIS_NOTE}</p>
    </div>
  );
}
function VariantB({ fix }: { fix: boolean }) {
  return (
    <Shell k="b" labelId="drr-h-b">
      <div className="drb">
        <header className="drb__head">
          <Index fix={fix} id="drr-h-b" />
          <Heading />
          <p className="drr-body">
            {BODY_SENTENCES.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </p>
        </header>
        <div className="drb__shelf">
          {(["ikea", "ohou"] as const).map((k) => (
            <article key={k} className="drb-card" aria-label={app(k).name}>
              <div className="drb-card__top">
                <Logo k={k} size={56} />
                <p className="drb-card__name">{app(k).name}</p>
                <p className="drb-card__sub">
                  <Segs s={COMPARE[0][k]} />
                </p>
              </div>
              {COMPARE.slice(1).map((r) => (
                <div key={r.label} className="drb-card__row">
                  <p className="drr-label">{r.label}</p>
                  <p className="drb-card__val">
                    <Segs s={r[k]} />
                  </p>
                </div>
              ))}
            </article>
          ))}
          <article className="drb-card drb-card--cross" aria-label="앱 교차 사용">
            <div className="drb-card__top">
              <p className="drb-card__name">앱 교차 사용</p>
              <p className="drb-card__sub">{APPS.map((a) => a.name).join(" · ")}</p>
            </div>
            <Bars />
          </article>
        </div>
      </div>
    </Shell>
  );
}

/* ── C · Data Narrative (long-form) ── */
function Units() {
  const n = Math.round(CROSS["ikea>ohou"].v); // 42 of 100 cells = 42.0% (one cell = 1%)
  return (
    <div className="drc-units" role="img" aria-label={`100칸 중 ${n}칸: ${CROSS["ikea>ohou"].text}`}>
      {Array.from({ length: 100 }, (_, i) => (
        <span key={i} className={i < n ? "is-on" : undefined} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </div>
  );
}
function VariantC({ fix }: { fix: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useReveal(root, !reduced);
  return (
    <Shell k="c" labelId="drr-h-c">
      <div className="drc" ref={root}>
        <div className="drc__ch drc__ch--1">
          <header className="drc__head" data-reveal>
            <Index fix={fix} id="drr-h-c" />
            <Heading />
            <p className="drr-body">{BODY_SENTENCES[0]}</p>
          </header>
          <figure className="drc__hero" data-reveal>
            <Units />
            <figcaption>
              <span className="drc__pair">
                <Logo k="ikea" size={28} name />
                <span aria-hidden="true">→</span>
                <Logo k="ohou" size={28} name />
              </span>
              <span className="drc__num">{CROSS["ikea>ohou"].text}</span>
            </figcaption>
          </figure>
        </div>
        <div className="drc__ch drc__ch--2" data-reveal>
          <p className="drr-group">앱 교차 사용</p>
          <Matrix size={40} />
        </div>
        <div className="drc__ch drc__ch--3" data-reveal>
          <p className="drr-body drc__lead">{BODY_SENTENCES[1]}</p>
          <div className="drc-vs">
            <div className="drc-vs__head">
              <Logo k="ikea" size={48} name />
              <span />
              <Logo k="ohou" size={48} name />
            </div>
            {COMPARE.map((r) => (
              <div key={r.label} className="drc-vs__row">
                <p className="drc-vs__l">
                  <Segs s={r.ikea} />
                </p>
                <p className="drc-vs__label">{r.label}</p>
                <p className="drc-vs__r">
                  <Segs s={r.ohou} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ── D · Assembly Manual ── */
function VariantD({ fix }: { fix: boolean }) {
  return (
    <Shell k="d" labelId="drr-h-d">
      <div className="drd">
        <header className="drd__head">
          <Index fix={fix} id="drr-h-d" />
          <Heading />
          <p className="drr-body">
            {BODY_SENTENCES.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </p>
        </header>
        <div className="drd__spread">
          <section className="drd-step" aria-label="1 · 앱 교차 사용">
            <p className="drd-step__n" aria-hidden="true">
              1
            </p>
            <Matrix size={34} circle />
          </section>
          <section className="drd-step" aria-label="2 · IKEA · 오늘의집 비교">
            <p className="drd-step__n" aria-hidden="true">
              2
            </p>
            <Compare size={34} />
          </section>
        </div>
      </div>
    </Shell>
  );
}

/* ── A + C combinations (E / F / G). Shared: Overview axis (left column ends at axis − 56, right starts at axis + 28),
   C's 42.0% unit chart + number, matrix → comparison order. Mirror = C's centre-axis comparison (same classes). ── */
function Hero({ units = true }: { units?: boolean }) {
  return (
    <figure className="drx-hero">
      {units && <Units />}
      <figcaption>
        <span className="drc__pair">
          <Logo k="ikea" size={26} name />
          <span aria-hidden="true">→</span>
          <Logo k="ohou" size={26} name />
        </span>
        <span className="drc__num">{CROSS["ikea>ohou"].text}</span>
      </figcaption>
    </figure>
  );
}
function Mirror({ size }: { size: number }) {
  return (
    <div className="drc-vs">
      <div className="drc-vs__head">
        <Logo k="ikea" size={size} name />
        <span />
        <Logo k="ohou" size={size} name />
      </div>
      {COMPARE.map((r) => (
        <div key={r.label} className="drc-vs__row">
          <p className="drc-vs__l">
            <Segs s={r.ikea} />
          </p>
          <p className="drc-vs__label">{r.label}</p>
          <p className="drc-vs__r">
            <Segs s={r.ohou} />
          </p>
        </div>
      ))}
    </div>
  );
}

/* ── E · Compact Narrative: one 2 × 2 grid on the axis (finding row, evidence row) ── */
function VariantE({ fix }: { fix: boolean }) {
  return (
    <Shell k="e" labelId="drr-h-e">
      <div className="dre">
        <header className="dre__head">
          <Index fix={fix} id="drr-h-e" />
          <Heading />
        </header>
        <div className="dre__finding">
          <p className="drr-body">{BODY_SENTENCES[0]}</p>
          <Hero />
        </div>
        <section className="dre__mx" aria-label="앱 교차 사용">
          <p className="drr-group">앱 교차 사용</p>
          <Matrix size={28} />
        </section>
        <section className="dre__cmp" aria-label="IKEA · 오늘의집 비교">
          <p className="drr-group">IKEA · 오늘의집 비교</p>
          <p className="drr-body">{BODY_SENTENCES[1]}</p>
          <Compare size={28} />
        </section>
      </div>
    </Shell>
  );
}

/* ── F · Continuous Axis: one axis line from the top, content alternates around it, ends in the mirrored table ── */
function VariantF({ fix }: { fix: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useReveal(root, !reduced);
  return (
    <Shell k="f" labelId="drr-h-f">
      <div className="drf" ref={root}>
        <div className="drf__row">
          <header className="drf__l">
            <Index fix={fix} id="drr-h-f" />
            <Heading />
          </header>
          <div className="drf__r">
            <p className="drr-body">{BODY_SENTENCES[0]}</p>
            <Hero />
          </div>
        </div>
        <div className="drf__row" data-reveal>
          <div className="drf__l">
            <p className="drr-group">앱 교차 사용</p>
            <p className="drr-note">{AXIS_NOTE}</p>
          </div>
          <div className="drf__r">
            <Matrix size={34} note={false} />
          </div>
        </div>
        <div className="drf__end" data-reveal>
          <p className="drr-group">IKEA · 오늘의집 비교</p>
          <p className="drr-body">{BODY_SENTENCES[1]}</p>
          <Mirror size={44} />
        </div>
      </div>
    </Shell>
  );
}

/* ── G · Two-stage Research: stage 1 finding (number + units + matrix), stage 2 comparison on a grey band ── */
function VariantG({ fix }: { fix: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useReveal(root, !reduced);
  return (
    <Shell k="g" labelId="drr-h-g">
      <div className="drg" ref={root}>
        <div className="drg__s1">
          <header className="drg__head">
            <Index fix={fix} id="drr-h-g" />
            <Heading />
            <p className="drr-body">{BODY_SENTENCES[0]}</p>
          </header>
          <div className="drg__data">
            <Hero />
            <section className="drg__mx" aria-label="앱 교차 사용">
              <p className="drr-group">앱 교차 사용</p>
              <Matrix size={34} />
            </section>
          </div>
        </div>
        <div className="drg__s2" data-reveal>
          <p className="drr-group">IKEA · 오늘의집 비교</p>
          <p className="drr-body">{BODY_SENTENCES[1]}</p>
          <Mirror size={44} />
        </div>
      </div>
    </Shell>
  );
}

/* ── C+ · Data Narrative refinement (C adopted 2026-12-12; detail + interaction under review) ──
   Same three groups as C: ① finding (index, heading, sentence 1, 42.0% + unit chart) ② evidence (matrix)
   ③ comparison (sentence 2 + mirrored IKEA | label | 오늘의집). Refinements: ① sits on the Overview axis (left column
   ends at axis − 56, right column starts at axis + 28); ③'s label column is a continuous spine on the same axis.
   Motion (`mo`): static | subtle (one group reveal per stage) | narrative (stage-specific, see below).
   - ① narrative: the number is fixed at 42.0% from the start (no counting). The unit chart fills its 42 cells
     scroll-linked to the Overview → Desk Research approach (section top from 1 vh to 0 → cells 0 → 42, done at 92% of
     the approach), so the common 1200ms drive plays it; plain scrolling plays it too; reverse scroll runs it back only
     while the section is still arriving. At arrival / direct access it is always 42/42.
   - ② / ③: one-time reveal when the group's top passes 80% of the viewport; never hidden again (reverse scroll keeps
     everything readable). Groups already on screen at mount are never armed.
   - Reduced Motion: final state. */
type Mo = "static" | "subtle" | "narrative";
const MOS: Mo[] = ["static", "subtle", "narrative"];
const FILL_START = 0.3; // approach progress where the first cell starts
const FILL_END = 0.92; // …and where the 42nd is complete (≈ 1000ms into the 1200ms Sine drive)

function useStageReveal(root: React.RefObject<HTMLElement | null>, on: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || !on) return;
    const groups = [...el.querySelectorAll<HTMLElement>("[data-stage]")];
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const g = e.target as HTMLElement;
          g.dataset.in = "1";
          g.dataset.inAt = String(Math.round(performance.now()));
          io.unobserve(g);
        }),
      { rootMargin: "0px 0px -20% 0px" },
    );
    groups.forEach((g) => {
      if (g.getBoundingClientRect().top > window.innerHeight * 0.8) {
        g.dataset.armed = "1";
        io.observe(g);
      }
    });
    return () => {
      io.disconnect();
      groups.forEach((g) => {
        delete g.dataset.armed;
        delete g.dataset.in;
      });
    };
  }, [root, on]);
}

function UnitsPlus({ fill }: { fill: React.RefObject<HTMLDivElement | null> }) {
  const n = Math.round(CROSS["ikea>ohou"].v); // 42 of 100 cells = 42.0% (one cell = 1%)
  return (
    <div className="dcp-units" ref={fill} role="img" aria-label={`100칸 중 ${n}칸: ${CROSS["ikea>ohou"].text}`}>
      {Array.from({ length: 100 }, (_, i) => (
        <span key={i} className={i < n ? "is-on" : undefined} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </div>
  );
}

function VariantCP({ fix, mo }: { fix: boolean; mo: Mo }) {
  const root = useRef<HTMLDivElement>(null);
  const units = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const m: Mo = reduced ? "static" : mo;
  useStageReveal(root, m !== "static");
  // ① narrative: unit fill linked to the section's approach (no timers)
  useEffect(() => {
    const u = units.current;
    const sec = root.current?.closest<HTMLElement>("[data-drr]");
    if (!u || !sec) return;
    if (m !== "narrative") {
      u.style.setProperty("--n", "42");
      return;
    }
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const p = clamp01((vh - sec.getBoundingClientRect().top) / vh);
      const k = clamp01((p - FILL_START) / (FILL_END - FILL_START));
      u.style.setProperty("--n", (42 * k).toFixed(2));
      u.dataset.k = k.toFixed(3);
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
  }, [m]);
  return (
    <Shell k="cp" labelId="drr-h-cp">
      <div className="dcp" ref={root} data-mo={m}>
        <div className="dcp__s1" data-stage="1">
          <header className="dcp__head">
            <Index fix={fix} id="drr-h-cp" />
            <Heading />
          </header>
          <div className="dcp__lead">
            <p className="drr-body">{BODY_SENTENCES[0]}</p>
            <figure className="dcp-hero">
              <UnitsPlus fill={units} />
              <figcaption>
                <span className="dcp-pair">
                  <Logo k="ikea" size={28} name />
                  <span aria-hidden="true">→</span>
                  <Logo k="ohou" size={28} name />
                </span>
                <span className="dcp-num">{CROSS["ikea>ohou"].text}</span>
              </figcaption>
              <p className="drr-note dcp-hero__key" aria-hidden="true">
                <span className="dcp-key" /> 1칸 = 1%
              </p>
            </figure>
          </div>
        </div>
        <div className="dcp__s2" data-stage="2">
          <p className="drr-group">앱 교차 사용</p>
          <Matrix size={36} />
        </div>
        <div className="dcp__s3" data-stage="3">
          <p className="drr-group">IKEA · 오늘의집 비교</p>
          <p className="drr-body dcp__lead3">{BODY_SENTENCES[1]}</p>
          <div className="dcp-vs">
            <div className="dcp-vs__head">
              <Logo k="ikea" size={52} name />
              <span />
              <Logo k="ohou" size={52} name />
            </div>
            {COMPARE.map((r, i) => (
              <div key={r.label} className="dcp-vs__row" style={{ "--row": i } as React.CSSProperties}>
                <p className="dcp-vs__l">
                  <Segs s={r.ikea} />
                </p>
                <p className="dcp-vs__label">{r.label}</p>
                <p className="dcp-vs__r">
                  <Segs s={r.ohou} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ── C++ · Stage Flow Refinement (C+ design + Data Narrative approved 2026-12-12; stage flow + Stage 03 centre UI
   under review). Same content and stage ideas as C+. Changes:
   - every stage is a box of min-height 100svh (content centred; taller content makes the stage taller, never clipped)
     and, with flow "auto", one independent gesture moves one stage (useAutoStage, common 1200ms Sine rule).
   - Stage 02 / 03 reveal on ACTUAL exposure (the content's own top passing 85% of the viewport), and their key beat
     (42.0% cell; comparison rows) waits for the stage's "focus": stage top ≤ 30% vh (tm "transition") or ≤ 2% vh
     (tm "arrival"), or the reader resting 450ms with the content exposed (a cancelled drive never
     leaves anything hidden). Rows below the fold reveal when they are scrolled to. Nothing is hidden again.
   - Stage 03 centre column: spine "refined" | "grid" | "minimal" (CSS only). */
type Flow = "auto" | "scroll";
type Spine = "refined" | "grid" | "minimal";
type Tm = "transition" | "arrival";
const FLOWS: Flow[] = ["auto", "scroll"];
const SPINES: Spine[] = ["refined", "grid", "minimal"];
const TMS: Tm[] = ["transition", "arrival"];
type CppSet = { flow: Flow; spine: Spine; tm: Tm };
const EXPOSE = 0.85; // content counts as exposed once its top passes 85% of the viewport
const ROW_GAP = 70; // ms between rows that become visible together (C+ value)

function VariantCPP({ fix, mo, flow = "auto", spine = "refined", tm = "transition", two = false }: { fix: boolean; mo: Mo; flow?: Flow; spine?: Spine; tm?: Tm; two?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const units = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || mo === "static";
  useAutoStage(root, flow === "auto" && !reduced && !narrow ? 1200 : null);

  // ① unit fill linked to the Overview → Desk approach (as C+)
  useEffect(() => {
    const u = units.current;
    const sec = root.current?.closest<HTMLElement>("[data-drr]");
    if (!u || !sec) return;
    if (still) {
      u.style.setProperty("--n", "42");
      return;
    }
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const k = clamp01((clamp01((vh - sec.getBoundingClientRect().top) / vh) - FILL_START) / (FILL_END - FILL_START));
      u.style.setProperty("--n", (42 * k).toFixed(2));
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
  }, [still]);

  // ② / ③ exposure + focus triggers (scroll position only; no timers except the 450ms rest check)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // by role, not by stage number: the two-stage variant has no matrix stage and its comparison is stage 2
    const s2 = el.querySelector<HTMLElement>(".dcp__s2");
    const s3 = el.querySelector<HTMLElement>(".dcp__s3")!;
    const mx = s2?.querySelector<HTMLElement>(".drr-mx") ?? null;
    const head3 = s3.querySelector<HTMLElement>(".drr-group")!;
    const rows = [...s3.querySelectorAll<HTMLElement>(".dcp-vs__row")];
    const all = [...(s2 ? [s2] : []), s3, ...rows];
    const mark = (n: HTMLElement, k: "in" | "focus") => {
      if (n.dataset[k]) return false;
      n.dataset[k] = String(Math.round(performance.now()));
      return true;
    };
    const vh0 = window.innerHeight;
    if (still) {
      all.forEach((n) => (n.dataset.in = n.dataset.focus = "0"));
      return;
    }
    // only what is below the exposure line at mount is armed: visible content never hides
    if (s2 && mx) {
      if (mx.getBoundingClientRect().top > vh0 * EXPOSE) s2.dataset.armed = "1";
      else s2.dataset.in = s2.dataset.focus = "0";
    }
    if (head3.getBoundingClientRect().top > vh0 * EXPOSE) s3.dataset.armed = "1";
    else s3.dataset.in = s3.dataset.focus = "0";
    rows.forEach((r) => {
      if (r.getBoundingClientRect().top > vh0 * EXPOSE) r.dataset.armed = "1";
      else r.dataset.in = "0";
    });
    const focusAt = tm === "arrival" ? 0.02 : 0.3;
    let raf = 0;
    let rest = 0;
    const check = (resting: boolean) => {
      raf = 0;
      const vh = window.innerHeight;
      const line = vh * EXPOSE;
      const driving = el.dataset.autoState === "running" || el.closest<HTMLElement>("[data-drr]")?.dataset.autoState === "running";
      const focusOk = (s: HTMLElement) => {
        const t = s.getBoundingClientRect().top;
        return t <= vh * focusAt || (resting && !driving);
      };
      if (s2 && mx) {
        if (mx.getBoundingClientRect().top < line) mark(s2, "in");
        if (s2.dataset.in && focusOk(s2)) mark(s2, "focus");
      }
      if (head3.getBoundingClientRect().top < line) mark(s3, "in");
      if (s3.dataset.in && focusOk(s3)) mark(s3, "focus");
      if (s3.dataset.focus) {
        let batch = 0;
        for (const r of rows) {
          if (r.dataset.in || r.getBoundingClientRect().top >= line) continue;
          r.style.setProperty("--d", `${batch++ * ROW_GAP}ms`);
          mark(r, "in");
        }
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(() => check(false));
      window.clearTimeout(rest);
      rest = window.setTimeout(() => check(true), 450);
    };
    check(false);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(rest);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      all.forEach((n) => {
        delete n.dataset.armed;
        delete n.dataset.in;
        delete n.dataset.focus;
      });
    };
  }, [still, tm]);

  return (
    <Shell k={two ? "c3" : "cpp"} cls={two ? "drr--cpp" : undefined} labelId={two ? "drr-h-c3" : "drr-h-cpp"}>
      <div className="dcp" ref={root} data-flow={flow} data-spine={spine} data-still={still || undefined}>
        <div className="dcp__s1" data-stage="1">
          <header className="dcp__head">
            <Index fix={fix} id={two ? "drr-h-c3" : "drr-h-cpp"} />
            <Heading />
          </header>
          <div className="dcp__lead">
            <p className="drr-body">{BODY_SENTENCES[0]}</p>
            <figure className="dcp-hero">
              <UnitsPlus fill={units} />
              <figcaption>
                <span className="dcp-pair">
                  <Logo k="ikea" size={28} name />
                  <span aria-hidden="true">→</span>
                  <Logo k="ohou" size={28} name />
                </span>
                <span className="dcp-num">{CROSS["ikea>ohou"].text}</span>
              </figcaption>
              <p className="drr-note dcp-hero__key" aria-hidden="true">
                <span className="dcp-key" /> 1칸 = 1%
              </p>
            </figure>
          </div>
        </div>
        {!two && (
          <div className="dcp__s2" data-stage="2">
            <p className="drr-group">앱 교차 사용</p>
            <Matrix size={36} />
          </div>
        )}
        <div className="dcp__s3" data-stage={two ? "2" : "3"}>
          <p className="drr-group">IKEA · 오늘의집 비교</p>
          <p className="drr-body dcp__lead3">{BODY_SENTENCES[1]}</p>
          <div className="dcp-vs">
            <div className="dcp-vs__head">
              <Logo k="ikea" size={52} name />
              <span />
              <Logo k="ohou" size={52} name />
            </div>
            {COMPARE.map((r) => (
              <div key={r.label} className="dcp-vs__row">
                <p className="dcp-vs__l">
                  <span>
                    <Segs s={r.ikea} />
                  </span>
                </p>
                <p className="dcp-vs__label">{r.label}</p>
                <p className="dcp-vs__r">
                  <span>
                    <Segs s={r.ohou} />
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}

type ViewProps = { fix: boolean; mo: Mo; flow?: Flow; spine?: Spine; tm?: Tm; chart?: Chart; count?: Count };
/** c3 Stage 01 number (comparison only, unapproved 2026-12-12): static 42.0% vs count-up driven by the chart's n */
type Count = "static" | "animated";
const COUNTS: Count[] = ["static", "animated"];
const COUNT_LABEL: Record<Count, string> = { static: "Static Number (42.0% 고정)", animated: "Count-up Number (0.0 → 42.0%)" };
/** c3 unit fill (comparison only, unapproved): original = scroll-linked (the confirmed page), or timed 800 / 1100 / 1400ms */
type Chart = "original" | ChartMs;
const CHARTS: Chart[] = ["original", ...CHART_MS];
const parseChart = (v: string | null): Chart | null => (v === "original" ? v : CHART_MS.find((m) => String(m) === v) ?? null);
/* C++ Two-stage = the CONFIRMED Desk Research (2026-12-12): the same component as /proto/showcase (showcase/DeskResearch).
   Comparison-only settings stay here: typo-fix preview, Transition / Arrival timing, static capture (mo=static). */
function VariantC3(p: ViewProps) {
  return <DeskResearch fix={p.fix} tm={p.tm} still={p.mo === "static"} className="drr--c3" fillMs={p.chart === "original" ? undefined : p.chart} count={p.count === "animated"} />;
}
const VIEWS: Record<Key, (p: ViewProps) => ReactNode> = { original: Original, a: VariantA, b: VariantB, c: VariantC, d: VariantD, e: VariantE, f: VariantF, g: VariantG, cp: VariantCP, cpp: VariantCPP, c3: VariantC3 };

type Jump = "top" | "overview" | "desk" | "s1" | "s2" | "s3";
const JUMPS: Jump[] = ["top", "overview", "desk", "s1", "s2", "s3"];
const FLOW_LABEL: Record<Flow, string> = { auto: "Stage Auto Complete", scroll: "일반 스크롤 (C+ 방식)" };
const SPINE_LABEL: Record<Spine, string> = { refined: "A Refined Spine", grid: "B Unified Grid", minimal: "C Minimal Label" };
const TM_LABEL: Record<Tm, string> = { transition: "A 전환 연동", arrival: "B 도착 집중" };
const MO_LABEL: Record<Mo, string> = { static: "Static", subtle: "Subtle Reveal", narrative: "Data Narrative" };
function Panel({ opt, choose, fix, setFix, jump, still, mo, setMo, replay, cpp, setCpp, chart, setChart, count, setCount }: { chart: Chart; setChart: (v: Chart) => void; count: Count; setCount: (v: Count) => void; opt: Key; choose: (k: Key) => void; fix: boolean; setFix: (v: boolean) => void; jump: (to: Jump) => void; still: boolean; mo: Mo; setMo: (v: Mo) => void; replay: () => void; cpp: CppSet; setCpp: (v: Partial<CppSet>) => void }) {
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <button type="button" className="drr-panel__show" onClick={() => setOpen(true)}>
        시안 비교 열기
      </button>
    );
  return (
    <aside className="drr-panel" aria-label="Desk Research 시안 비교">
      <div className="drr-panel__head">
        <p className="drr-panel__title">Desk Research 시안 비교 (임시)</p>
        <button type="button" className="drr-panel__btn" onClick={() => setOpen(false)}>
          숨기기
        </button>
      </div>
      <div className="drr-panel__list" role="group" aria-label="시안">
        {OPTS.map((o) => (
          <button key={o.key} type="button" aria-pressed={opt === o.key} onClick={() => choose(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
      <p className="drr-panel__desc">{OPTS.find((o) => o.key === opt)?.desc}</p>
      <div className="drr-panel__row">
        <button type="button" className="drr-panel__btn" onClick={() => jump("top")}>
          Cover부터
        </button>
        <button type="button" className="drr-panel__btn" onClick={() => jump("overview")}>
          Overview
        </button>
        <button type="button" className="drr-panel__btn" onClick={() => jump("desk")}>
          Desk Research
        </button>
      </div>
      <label className="drr-panel__check">
        <input type="checkbox" checked={fix} onChange={(e) => setFix(e.target.checked)} />
        오탈자 교정 미리보기 (Desk Rearch → Desk Research, 승인 전)
      </label>
      {opt === "cpp" && (
        <>
          <p className="drr-panel__sub">Stage 이동</p>
          <div className="drr-panel__list drr-panel__list--two" role="group" aria-label="Stage 이동">
            {FLOWS.map((v) => (
              <button key={v} type="button" aria-pressed={cpp.flow === v} onClick={() => setCpp({ flow: v })}>
                {FLOW_LABEL[v]}
              </button>
            ))}
          </div>
          <p className="drr-panel__sub">Stage 02 · 03 핵심 강조 시점</p>
          <div className="drr-panel__list drr-panel__list--two" role="group" aria-label="핵심 강조 시점">
            {TMS.map((v) => (
              <button key={v} type="button" aria-pressed={cpp.tm === v} onClick={() => setCpp({ tm: v })}>
                {TM_LABEL[v]}
              </button>
            ))}
          </div>
          <p className="drr-panel__sub">Stage 03 중앙 기준 UI</p>
          <div className="drr-panel__list drr-panel__list--three" role="group" aria-label="중앙 기준 UI">
            {SPINES.map((v) => (
              <button key={v} type="button" aria-pressed={cpp.spine === v} onClick={() => setCpp({ spine: v })}>
                {SPINE_LABEL[v]}
              </button>
            ))}
          </div>
          <div className="drr-panel__row">
            {(["s1", "s2", "s3"] as const).map((s) => (
              <button key={s} type="button" className="drr-panel__btn" onClick={() => jump(s)}>
                Stage 0{s[1]}
              </button>
            ))}
          </div>
          <button type="button" className="drr-panel__btn drr-panel__btn--wide" onClick={replay}>
            Overview부터 다시 보기 (인터랙션 초기화)
          </button>
        </>
      )}
      {opt === "c3" && (
        <>
          <p className="drr-panel__sub">Stage 01 Unit Chart 채움 (미확정 · 50% 노출 시 시작)</p>
          <div className="drr-panel__list drr-panel__list--two" role="group" aria-label="Unit Chart 채움">
            {CHARTS.map((v) => (
              <button key={v} type="button" aria-pressed={chart === v} onClick={() => setChart(v)}>
                {v === "original" ? "Original 스크롤 연동" : `${v}ms`}
              </button>
            ))}
          </div>
          <p className="drr-panel__sub">Stage 01 수치 (미확정 · Chart 채움과 동기화)</p>
          <div className="drr-panel__list drr-panel__list--two" role="group" aria-label="Stage 01 수치">
            {COUNTS.map((v) => (
              <button key={v} type="button" aria-pressed={count === v} onClick={() => setCount(v)}>
                {COUNT_LABEL[v]}
              </button>
            ))}
          </div>
          <p className="drr-panel__sub">Stage 02 핵심 강조 시점 (미확정)</p>
          <div className="drr-panel__list drr-panel__list--two" role="group" aria-label="핵심 강조 시점">
            {TMS.map((v) => (
              <button key={v} type="button" aria-pressed={cpp.tm === v} onClick={() => setCpp({ tm: v })}>
                {TM_LABEL[v]}
              </button>
            ))}
          </div>
          <div className="drr-panel__row">
            {(["s1", "s2"] as const).map((s) => (
              <button key={s} type="button" className="drr-panel__btn" onClick={() => jump(s)}>
                Stage 0{s[1]}
              </button>
            ))}
          </div>
          <button type="button" className="drr-panel__btn drr-panel__btn--wide" onClick={replay}>
            Overview부터 다시 보기 (인터랙션 초기화)
          </button>
        </>
      )}
      {opt === "cp" && (
        <>
          <p className="drr-panel__sub">C+ 모션</p>
          <div className="drr-panel__list drr-panel__list--three" role="group" aria-label="C+ 모션">
            {MOS.map((v) => (
              <button key={v} type="button" aria-pressed={mo === v} onClick={() => setMo(v)}>
                {MO_LABEL[v]}
              </button>
            ))}
          </div>
          <p className="drr-panel__note">
            {mo === "static" ? "모두 정적." : mo === "subtle" ? "단계별 그룹 1회 Fade-up (520ms)." : "① Unit Chart 42칸이 Overview → Desk 전환 스크롤에 맞춰 채워짐(수치 고정) ② Matrix 등장 후 42.0% 칸 강조 ③ 비교 항목 행 단위 순차 등장(좌우 동시)."}
          </p>
          <button type="button" className="drr-panel__btn drr-panel__btn--wide" onClick={replay}>
            Overview부터 다시 보기
          </button>
        </>
      )}
      {still && <p className="drr-panel__note">Reduced Motion 또는 900px 이하에서는 Auto Complete가 꺼집니다.</p>}
      <p className="drr-panel__note">
        직접 접근: ?opt={opt}&amp;at={opt === "cpp" ? "s1|s2|s3" : opt === "c3" ? "s1|s2" : "desk"}{opt === "cp" ? `&mo=${mo}` : ""}{opt === "cpp" ? `&flow=${cpp.flow}&tm=${cpp.tm}&spine=${cpp.spine}` : ""}{opt === "c3" ? `&tm=${cpp.tm}&chart=${chart}&count=${count}` : ""}{fix ? "&fix=1" : ""}
      </p>
    </aside>
  );
}

export default function DeskRefinementClient() {
  const [opt, setOpt] = useState<Key>("original");
  const [fix, setFixState] = useState(false);
  const [mo, setMoState] = useState<Mo>("narrative");
  const [cpp, setCppState] = useState<CppSet>({ flow: "auto", spine: "refined", tm: "transition" });
  const [chart, setChartState] = useState<Chart>("original");
  const [count, setCountState] = useState<Count>("static");
  const [run, setRun] = useState(0); // "다시 보기": remount the variant so its one-time reveals re-arm
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  // selector changes with the variant and with every replay (remounted section), so the hook re-binds to the live section
  useAutoDesk(`.drr-host[data-run="${run}"] .drr--${opt}`, still ? null : 1200);

  const jump = useCallback((to: Jump) => {
    const sel = to === "desk" ? "[data-drr]" : to === "overview" ? ".sc .ov" : to === "top" ? "" : `[data-drr] [data-stage="${to.slice(1)}"]`;
    const el = sel ? document.querySelector<HTMLElement>(sel) : null;
    window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY : 0, behavior: "instant" });
  }, []);
  const setUrl = (k: string, v: string | null) => {
    const u = new URL(window.location.href);
    if (v == null) u.searchParams.delete(k);
    else u.searchParams.set(k, v);
    window.history.replaceState(null, "", u);
  };
  const choose = useCallback((k: Key) => {
    setOpt(k);
    setUrl("opt", k);
  }, []);
  const replay = useCallback(() => {
    jump("overview"); // first move above the section, then remount: every stage is below the fold and re-arms
    requestAnimationFrame(() => setRun((r) => r + 1));
  }, [jump]);
  const setMo = useCallback((v: Mo) => {
    setMoState(v);
    setUrl("mo", v);
  }, []);
  const setCpp = useCallback((v: Partial<CppSet>) => {
    setCppState((c) => ({ ...c, ...v }));
    Object.entries(v).forEach(([k, val]) => setUrl(k, val as string));
  }, []);
  const setChart = useCallback((v: Chart) => {
    setChartState(v);
    setUrl("chart", String(v));
  }, []);
  const setCount = useCallback((v: Count) => {
    setCountState(v);
    setUrl("count", v);
  }, []);
  const setFix = useCallback((v: boolean) => {
    setFixState(v);
    setUrl("fix", v ? "1" : null);
  }, []);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const o = u.get("opt") as Key | null;
    const at = u.get("at");
    const id = requestAnimationFrame(() => {
      if (o && KEYS.includes(o)) setOpt(o);
      if (u.get("fix") === "1") setFixState(true);
      const ch = parseChart(u.get("chart"));
      if (ch) setChartState(ch);
      const co = u.get("count") as Count | null;
      if (co && COUNTS.includes(co)) setCountState(co);
      const m = u.get("mo") as Mo | null;
      if (m && MOS.includes(m)) setMoState(m);
      const fl = u.get("flow") as Flow | null;
      const sp = u.get("spine") as Spine | null;
      const ti = u.get("tm") as Tm | null;
      setCppState((c) => ({ flow: fl && FLOWS.includes(fl) ? fl : c.flow, spine: sp && SPINES.includes(sp) ? sp : c.spine, tm: ti && TMS.includes(ti) ? ti : c.tm }));
    });
    // Cover device scale and Formation layout settle ~400ms after first paint (ShowcaseClient); jump after that
    const t = at && JUMPS.includes(at as Jump) ? window.setTimeout(() => jump(at as Jump), 700) : 0;
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
    };
  }, [jump]);

  const View = VIEWS[opt];
  return (
    <>
      <ShowcaseClient />
      <div className="hy drr-host" data-run={run}>
        <View key={`${opt}-${mo}-${chart}-${count}-${run}`} fix={fix} mo={mo} {...cpp} chart={chart} count={count} />
      </div>
      <Panel opt={opt} choose={choose} fix={fix} setFix={setFix} jump={jump} still={still} mo={mo} setMo={setMo} replay={replay} cpp={cpp} setCpp={setCpp} chart={chart} setChart={setChart} count={count} setCount={setCount} />
    </>
  );
}
