"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMedia, useReducedMotion, useSectionProgress } from "../../_app/hooks";
import ShowcaseClient from "../../showcase/ShowcaseClient";
import { BODY, HEADING, INDEX, INSIGHTS, QUOTE, QUOTE_PARTS, SRC, type Ev, type Insight } from "../insight-data";
import { useAutoInsight } from "../useAutoInsight";
import { useInsightStage } from "../useInsightStage";
import { VariantF, VariantG, VariantH, VariantI, VariantJ, VariantJP1, VariantJP2, VariantJP3 } from "./VariantsFJ";
import { VariantJH, JH_MO, JH_UI, type JhMo, type JhUi } from "./VariantJH";

/* Section 05 · Insight — design-direction comparison (temporary, NOT adopted; 2026-12-16).
   Cover → … → User Research = the confirmed /proto/showcase (<ShowcaseClient desk ur />, unchanged). Then the FINAL
   User Survey (ShowcaseClient `us`, user-edited Figma synced 2026-12-16) and the Insight variant. UR → US =
   useAutoSurvey (inside UserSurvey.tsx), US end → Insight = useAutoInsight (1200ms Sine, comparison only).
   Content: insight-data.ts (verbatim original 49:199). Evidence links are Claude's analysis (labelled in the UI). */

type Key = "original" | "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "jp1" | "jp2" | "jp3" | "jh";
const OPTS: { key: Key; label: string; desc: string; motion: string }[] = [
  { key: "original", label: "Original", desc: "원본 Figma 49:199 재현. 1920×1080 아트보드를 화면 폭에 맞춰 축소. 가운데 Index·제목·설명, Glass Card 3개(아이콘 + 솔루션 + 문제), 하단 P1 인용 Toast.", motion: "없음 (원본은 ON_CLICK 다음 화면 이동만 있음)." },
  { key: "a", label: "A Editorial Synthesis", desc: "User Research·Survey와 같은 축: 왼쪽 Index·Heading 화면 가운데 Sticky, 오른쪽 Long-form. P1 인용을 도입부(문제의 목소리)로 먼저, 이어서 인사이트 3개를 ‘문제 → 솔루션’ 문장 순서로 편집. 카드·Glass 없음.", motion: "Scroll-linked Reveal: 각 인사이트가 화면 85% 선을 지날 때 1회 등장(문제 → 화살표 → 솔루션 순 120ms 간격, 480ms). Native Scroll." },
  { key: "b", label: "B Evidence Mapping", desc: "근거 매트릭스. 행 = 앞선 조사(02 Desk · 03 User Research · 04 User Survey), 열 = 인사이트 01–03. 각 칸에 원문 근거(수치 포함), 맨 아래 행에 도출된 문제와 솔루션. 위에서 아래로 읽으면 ‘근거 → 인사이트’.", motion: "Evidence-to-Insight: 보드가 50% 보이면 근거 행이 위에서부터 채워지고(행당 140ms) 마지막에 인사이트 행. Hover·Focus·Click한 열만 100%, 나머지 30%(User Research·Survey와 같은 Focus 규칙)." },
  { key: "c", label: "C Progressive Insight", desc: "인사이트 1개 = Stage 1개(3 Stage, 각 100svh). 왼쪽 Sticky에 Index·Heading + 진행 목록(01–03), 오른쪽에 근거 → 문제 → 솔루션이 한 화면씩. 마지막 Stage에 P1 인용.", motion: "Stage 간 독립 제스처 1200ms Sine(Desk·User Survey와 같은 규칙). 도착 시 Evidence-to-Insight: 근거 → 문제 → 솔루션 순으로 Arrival Reveal(160ms 간격). 왼쪽 진행 목록 Active 전환." },
  { key: "d", label: "D Typographic Hierarchy", desc: "P1 인용 두 구절을 가장 큰 타이포로. ‘찾는 건 어렵고,’ 아래에 인사이트 01·02, ‘결제는 끝까지 가는게 너무 길어요.’ 아래에 03. 사용자의 말이 곧 문제 구조가 되는 구성. 중앙 축.", motion: "Typography Reveal (scroll-linked, Sticky 200svh): 스크롤에 따라 인용 글자가 회색 → 잉크로 채워지고, 각 구절이 끝나면 그 아래 인사이트가 등장. 되돌리면 역재생." },
  { key: "e", label: "E Visual Convergence", desc: "세 조사(02·03·04)의 근거가 위에서 하나의 UT 노드(5명 · P1 인용)로 수렴하고, 다시 3개의 솔루션으로 갈라지는 다이어그램. 문제 정의가 ‘여러 결과 → 하나의 진단 → 3개의 방향’임을 선으로 보여줌.", motion: "Scroll-linked Convergence (Sticky 220svh): 0–40% 근거 → UT 선이 그려짐, 40–55% UT 노드, 55–90% 3갈래 선과 솔루션 등장. 선 길이는 실측(SVG), 되돌리면 역재생." },
  { key: "f", label: "F Voice to Solution", desc: "[2차] 대화 구조. 첫 화면 = Index·제목·설명 + P1(원본 대표 발언). 이후 솔루션마다 한 화면: 왼쪽 위에 사용자 발언 Toast(후보 연결), 오른쪽 아래에 그 대답인 솔루션(3D + 제목 + 문제). Sticky 없음, 앞선 조사 데이터 반복 없음.", motion: "Native Scroll + Reveal: 화면 72% 선에서 발언이 하나씩 왼쪽에서(120ms 간격, 480ms), 이어 솔루션이 오른쪽에서 등장." },
  { key: "g", label: "G Layered Focus", desc: "[2차] 원본 Glass 카드를 z축 덱으로. 앞 카드 = 현재 솔루션(100%), 나머지는 뒤에서 가장자리만(80/50/30%, 내용 숨김). 발언 Toast는 카드 앞 레이어에 겹쳐 표시. 첫 단계 = 설명 + 닫힌 덱 위 P1.", motion: "Sticky 4단계 Scroll-linked(단계당 70svh). 단계 전환 시 지난 카드는 앞으로 빠지며 사라지고 다음 카드가 올라옴(600ms), 발언 레이어 교체(360ms, 100ms 간격)." },
  { key: "h", label: "H Spotlight Narrative", desc: "[2차] 화면 중앙에 한 번에 하나만: 제목·설명 → P1 → (문제 문장 + 그 발언) → (3D + 솔루션 제목) × 3 → 세 솔루션 요약. 하단 3칸 진행 표시.", motion: "Sticky 9비트 Scroll-linked(비트당 55svh). Fade-through(나가는 비트 360ms 후 들어오는 비트 160ms 지연)." },
  { key: "i", label: "I Progressive Composition", desc: "[2차] 원본 Section 06 구성(제목 + 카드 3 + 하단 Toast)이 한 조각씩 완성. 빈 카드 슬롯 → 카드가 하나씩 채워짐(이전 카드 30%), 하단 Toast 자리에 그 솔루션의 발언 → 마지막에 원본 그대로(카드 3 + P1).", motion: "Sticky 5단계 Scroll-linked(단계당 70svh). 카드 채움 480ms, Toast 교체 360ms." },
  { key: "j", label: "J Visual Storytelling", desc: "[2차] 3D 그래픽이 무대. 첫 장면 = 세 오브젝트 한 줄 + P1. 이후 오브젝트 하나가 크게 확대되고 그 발언이 주변에 Glass 말풍선으로 떠 있음, 옆에 짧은 텍스트(번호·솔루션·문제).", motion: "Sticky 4장면 Scroll-linked(장면당 80svh). 오브젝트 위치·크기 900ms 전환, 말풍선 140ms 간격 등장 + 스크롤 깊이 Parallax, 오브젝트 부유 6s 루프." },
  { key: "jp1", label: "J+01 J 유지", desc: "[3차, J 기반] Stage 01 = H식 제목만(Index·제목·설명). Stage 02–04 = 솔루션 1개씩, J의 3D·텍스트 배치 그대로. Toast는 솔루션과 무관한 하나의 스트림(P1→P5, 한 번에 1개, 중복 없음), J의 첫 말풍선 자리에 고정.", motion: "[임시] Stage = Sticky Scroll-linked(80svh). Toast 4.5s마다 교체, Hover·Focus 시 멈춤, 아래 점으로 직접 이동. 시간·Easing·주기·Parallax·부유 미확정." },
  { key: "jp2", label: "J+02 Floating Toast", desc: "[3차, J 기반] J+01과 같은 Stage. Toast가 3D 오브젝트 주위를 떠다니는 독립 영역: 발언마다 다른 자리(5곳)에 나타나 솔루션과 별개의 층으로 읽힘.", motion: "[임시] J+01과 같음 + Toast 자리 이동 900ms." },
  { key: "jp3", label: "J+03 분리 배치", desc: "[3차, J 기반] 왼쪽 = 3D 오브젝트 + 그 아래 솔루션(번호·제목·문제), 오른쪽 = 발언 전용 열(얇은 세로선으로 분리). 정보 위계: 솔루션 1차, 발언 2차.", motion: "[임시] J+01과 같음, Toast는 세로 Reel(위로 빠지고 아래에서 들어옴)." },
  { key: "jh", label: "J Hybrid", desc: "[5차, 레이아웃 확정] Stage 01 = J+01 도입부(Index·제목·설명만). Stage 02–04 = 기존 J(3D 크기·위치, 솔루션 텍스트, 여백). 발언 = 원본 5개를 한 번씩: 01 → P3, 02 → P1·P2, 03 → P4·P5(중복 없음), 아이콘 바깥 여백에 배치. 아래에서 Toast UI와 인터랙션을 따로 골라 비교.", motion: "아래 ‘인터랙션’ 선택에 따름. Navigation 없음." },
];
const KEYS = OPTS.map((o) => o.key);
type Jump = "top" | "us" | "us2" | "us-end" | "in";
const JUMPS: Jump[] = ["top", "us", "us2", "us-end", "in"];

/* ── shared parts ── */
function Index({ id }: { id: string }) {
  return (
    <h2 className="in-index" id={id}>
      <span>{INDEX.number}</span>
      <span className="in-index__t">{INDEX.title}</span>
    </h2>
  );
}
function Shell({ k, children, still }: { k: Key; children: ReactNode; still?: boolean }) {
  return (
    <section className={`in in--${k}`} aria-labelledby={`in-h-${k}`} data-insr data-still={still || undefined}>
      {children}
    </section>
  );
}
function Chip({ e, plain }: { e: Ev; plain?: boolean }) {
  return (
    <li className={`in-ev in-ev--${e.src}`}>
      {!plain && (
        <span className="in-ev__src">
          {SRC[e.src].n} {SRC[e.src].name} · {e.ref}
        </span>
      )}
      <span className="in-ev__t">
        {e.value && <b className="in-ev__v">{e.value}</b>}
        {e.text}
      </span>
    </li>
  );
}
function Icon({ it, size }: { it: Insight; size: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="in-icon" src={it.icon} alt="" width={size} height={size} />;
}
/** reveal once when the element crosses `line` (fraction of the viewport from the top); still → shown at once */
function useReveal(root: React.RefObject<HTMLElement | null>, sel: string, line: number, still: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = [...el.querySelectorAll<HTMLElement>(sel)];
    if (still) {
      items.forEach((n) => n.setAttribute("data-in", ""));
      return;
    }
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: `0px 0px -${Math.round((1 - line) * 100)}% 0px` },
    );
    items.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root, sel, line, still]);
}

/* ── Original · 49:199 (1920×1080 artboard scaled to the viewport width ≤ 1) ── */
function Original() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => el.style.setProperty("--s", String(Math.min(1, document.documentElement.clientWidth / 1920)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return (
    <Shell k="original">
      <div className="ino-fit" ref={ref}>
        <div className="ino">
          <div className="ino-index">
            <Index id="in-h-original" />
          </div>
          <div className="ino-text">
            <h3>{HEADING}</h3>
            <p>{BODY}</p>
          </div>
          <ul className="ino-cards">
            {INSIGHTS.map((it) => (
              <li key={it.n} className="ino-card">
                <Icon it={it} size={160} />
                <p className="ino-card__t">{it.title}</p>
                <p className="ino-card__d" data-lines={it.lines ? "" : undefined}>
                  {it.lines ? (
                    <>
                      {it.lines[0]}
                      <br />
                      {it.lines[1]}
                    </>
                  ) : (
                    it.problem
                  )}
                </p>
              </li>
            ))}
          </ul>
          <figure className="ino-toast">
            <figcaption>{QUOTE.who}</figcaption>
            <blockquote>{QUOTE.text}</blockquote>
          </figure>
        </div>
      </div>
    </Shell>
  );
}

/* ── A · Editorial Synthesis: left sticky head, right long-form (quote → 3 × problem → solution) ── */
function VariantA({ still }: VProps) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, "[data-rv]", 0.85, still);
  return (
    <Shell k="a" still={still}>
      <div className="ina" ref={ref}>
        <div className="ina-l">
          <header className="in-head">
            <Index id="in-h-a" />
            <h3 className="in-heading">{HEADING}</h3>
          </header>
        </div>
        <div className="ina-r">
          <p className="in-body">{BODY}</p>
          <figure className="ina-quote" data-rv>
            <blockquote>{QUOTE.text}</blockquote>
            <figcaption>UT 참여자 {QUOTE.who}</figcaption>
          </figure>
          <ol className="ina-list">
            {INSIGHTS.map((it) => (
              <li key={it.n} className="ina-it" data-rv>
                <span className="ina-it__n">Insight {it.n}</span>
                <p className="ina-it__p">{it.problem}</p>
                <p className="ina-it__s">
                  <span className="ina-it__arrow" aria-hidden="true" />
                  <span className="sr-only">솔루션: </span>
                  <Icon it={it} size={56} />
                  <span className="ina-it__t">{it.title}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Shell>
  );
}

/* ── B · Evidence Mapping: rows = earlier research, columns = insights, last row = the insight ── */
const ROWS: Ev["src"][] = ["desk", "ur", "us"];
function VariantB({ still }: VProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<number | null>(null);
  const [pin, setPin] = useState<number | null>(null);
  const act = pin ?? on;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (still) {
      el.setAttribute("data-in", "");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= window.innerHeight * 0.5) {
          el.setAttribute("data-in", "");
          io.disconnect();
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [still]);
  const colProps = (i: number) => ({
    "data-col": i,
    "data-act": act === i || undefined,
    "data-dim": act != null && act !== i ? "" : undefined,
  });
  return (
    <Shell k="b" still={still}>
      <div className="inb">
        <div className="in-axis inb-top">
          <header className="in-head">
            <Index id="in-h-b" />
            <h3 className="in-heading">{HEADING}</h3>
          </header>
          <div className="in-r">
            <p className="in-body">{BODY}</p>
            <p className="inb-note">근거 연결: 앞선 조사 결과(원문·수치 그대로)를 인사이트별로 묶은 분석입니다.</p>
          </div>
        </div>
        <div className="inb-board" ref={ref} onMouseLeave={() => setOn(null)}>
          <div className="inb-grid" role="table" aria-label="조사 근거와 인사이트">
            <div className="inb-corner" role="row">
              <span role="columnheader" className="inb-rh inb-rh--head">
                근거
              </span>
              {INSIGHTS.map((it, i) => (
                <span key={it.n} role="columnheader" className="inb-chw" {...colProps(i)}>
                  <button type="button" className="inb-ch" aria-pressed={pin === i} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} onClick={() => setPin(pin === i ? null : i)}>
                    Insight {it.n} {it.title}
                  </button>
                </span>
              ))}
            </div>
            {ROWS.map((src, r) => (
              <div key={src} className="inb-row" role="row" style={{ "--r": r } as CSSProperties}>
                <span role="rowheader" className="inb-rh">
                  <span className="inb-rh__n">{SRC[src].n}</span>
                  {SRC[src].name}
                </span>
                {INSIGHTS.map((it, i) => {
                  const ev = it.ev.filter((e) => e.src === src);
                  return (
                    <div key={it.n} role="cell" className="inb-cell" onMouseEnter={() => setOn(i)} {...colProps(i)}>
                      {ev.length ? (
                        <ul className="inb-evs">
                          {ev.map((e) => (
                            <Chip key={e.text} e={e} plain />
                          ))}
                        </ul>
                      ) : (
                        <span className="inb-none">—</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="inb-row inb-row--out" role="row" style={{ "--r": ROWS.length } as CSSProperties}>
              <span role="rowheader" className="inb-rh inb-rh--out">
                <span className="inb-rh__n">05</span>
                UT 인사이트
              </span>
              {INSIGHTS.map((it, i) => (
                <div key={it.n} role="cell" className="inb-cell inb-out" onMouseEnter={() => setOn(i)} {...colProps(i)}>
                  <Icon it={it} size={72} />
                  <p className="inb-out__t">{it.title}</p>
                  <p className="inb-out__p">{it.problem}</p>
                </div>
              ))}
            </div>
          </div>
          <figure className="inb-quote">
            <figcaption>{QUOTE.who}</figcaption>
            <blockquote>{QUOTE.text}</blockquote>
          </figure>
        </div>
      </div>
    </Shell>
  );
}

/* ── C · Progressive Insight: one insight per stage, stage gestures (useInsightStage), arrival reveal ── */
function VariantC({ still }: VProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [act, setAct] = useState(0);
  useInsightStage(ref, still ? null : 1200);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = [...el.querySelectorAll<HTMLElement>("[data-stage]")];
    if (still) {
      st.forEach((n) => n.setAttribute("data-in", ""));
    }
    // active = the stage holding the viewport centre; arrival reveal once ≥ 60% of the stage is on screen
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      let a = 0;
      st.forEach((n, i) => {
        const r = n.getBoundingClientRect();
        if (r.top <= vh * 0.5) a = i;
        const seen = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        if (seen >= Math.min(r.height, vh) * 0.6) n.setAttribute("data-in", "");
      });
      setAct(a);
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
  return (
    <Shell k="c" still={still}>
      <div className="inc" ref={ref}>
        <div className="inc-l">
          <header className="in-head">
            <Index id="in-h-c" />
            <h3 className="in-heading">{HEADING}</h3>
            <ol className="inc-prog" aria-label="인사이트 진행">
              {INSIGHTS.map((it, i) => (
                <li key={it.n} data-act={act === i || undefined} aria-current={act === i ? "step" : undefined}>
                  <span className="inc-prog__n">{it.n}</span>
                  <span className="inc-prog__t">{it.title}</span>
                </li>
              ))}
            </ol>
          </header>
        </div>
        <div className="inc-r">
          {INSIGHTS.map((it, i) => (
            <section key={it.n} className="inc-s" data-stage={i + 1} aria-label={`Insight ${it.n} ${it.title}`}>
              <div className="inc-s__in">
                {i === 0 && <p className="in-body inc-body">{BODY}</p>}
                <div className="inc-ev" data-step="1">
                  <p className="inc-k">앞선 조사에서</p>
                  <ul className="inc-evs">
                    {it.ev.map((e) => (
                      <Chip key={e.text} e={e} />
                    ))}
                  </ul>
                </div>
                <div className="inc-pb" data-step="2">
                  <p className="inc-k">UT에서 확인한 문제</p>
                  <p className="inc-pb__t">{it.problem}</p>
                </div>
                <div className="inc-sol" data-step="3">
                  <Icon it={it} size={88} />
                  <div>
                    <p className="inc-k inc-k--blue">Insight {it.n} · 솔루션</p>
                    <p className="inc-sol__t">{it.title}</p>
                  </div>
                </div>
                {i === INSIGHTS.length - 1 && (
                  <figure className="inc-quote" data-step="4">
                    <blockquote>{QUOTE.text}</blockquote>
                    <figcaption>{QUOTE.who}</figcaption>
                  </figure>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* ── D · Typographic Hierarchy: the P1 quote as the structure, scroll-linked type reveal (sticky 200svh) ── */
function VariantD({ still }: VProps) {
  const ref = useRef<HTMLDivElement>(null);
  const chars = QUOTE_PARTS.map((p) => [...p.text]);
  const total = chars.reduce((s, c) => s + c.length, 0);
  useSectionProgress(ref, 100, (v, el) => {
    // 0.08–0.62: characters fill; part k's insights appear once its last character is lit (+ 0.04)
    const lit = still ? total : Math.round(Math.min(1, Math.max(0, (v - 0.08) / 0.54)) * total);
    el.style.setProperty("--lit", String(lit));
    let acc = 0;
    chars.forEach((c, k) => {
      acc += c.length;
      el.toggleAttribute(`data-part${k}`, still || lit >= acc);
    });
    el.querySelectorAll<HTMLElement>("[data-ci]").forEach((n) => n.toggleAttribute("data-lit", +n.dataset.ci! < lit));
  });
  let ci = 0;
  return (
    <Shell k="d" still={still}>
      <div className="ind" ref={ref}>
        <div className="ind-stick">
          <header className="ind-head">
            <Index id="in-h-d" />
            <h3 className="ind-heading">{HEADING}</h3>
            <p className="in-body ind-body">{BODY}</p>
          </header>
          <figure className="ind-quote">
            <blockquote aria-label={QUOTE.text}>
              {QUOTE_PARTS.map((p, k) => (
                <span key={k} className="ind-part" aria-hidden="true">
                  {chars[k].map((c) => (
                    <span key={ci} data-ci={ci++}>
                      {c}
                    </span>
                  ))}
                </span>
              ))}
            </blockquote>
            <figcaption>UT 참여자 {QUOTE.who}</figcaption>
          </figure>
          <div className="ind-branches">
            {QUOTE_PARTS.map((p, k) => (
              <ol key={k} className="ind-br" data-br={k}>
                {INSIGHTS.filter((it) => (p.to as readonly string[]).includes(it.n)).map((it) => (
                  <li key={it.n} className="ind-it">
                    <span className="ind-it__n">Insight {it.n}</span>
                    <p className="ind-it__t">{it.title}</p>
                    <p className="ind-it__p">{it.problem}</p>
                  </li>
                ))}
              </ol>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ── E · Visual Convergence: evidence (3 sources) → UT node → 3 solutions; measured SVG lines, scroll-linked ── */
type Seg = { d: string; len: number; grp: "in" | "out" };
function VariantE({ still }: VProps) {
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [segs, setSegs] = useState<Seg[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useSectionProgress(ref, 100, (v, el) => {
    const p = still ? 1 : v;
    const k = (a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
    el.style.setProperty("--ein", k(0.06, 0.4).toFixed(4));
    el.style.setProperty("--enode", k(0.38, 0.52).toFixed(4));
    el.style.setProperty("--eout", k(0.52, 0.82).toFixed(4));
    el.style.setProperty("--esol", k(0.72, 0.9).toFixed(4));
  });
  useLayoutEffect(() => {
    const st = stage.current;
    if (!st) return;
    const fit = () => {
      const o = st.getBoundingClientRect();
      const node = st.querySelector<HTMLElement>(".ine-node");
      if (!node) return;
      const n = node.getBoundingClientRect();
      const nx = n.left + n.width / 2 - o.left;
      const out: Seg[] = [];
      st.querySelectorAll<HTMLElement>(".ine-src").forEach((s) => {
        const r = s.getBoundingClientRect();
        const x = r.left + r.width / 2 - o.left;
        const y0 = r.bottom - o.top + 8;
        const y1 = n.top - o.top - 8;
        const m = (y0 + y1) / 2;
        out.push({ d: `M${x},${y0} C${x},${m} ${nx},${m} ${nx},${y1}`, len: Math.hypot(nx - x, y1 - y0) * 1.25 + 40, grp: "in" });
      });
      st.querySelectorAll<HTMLElement>(".ine-sol").forEach((s) => {
        const r = s.getBoundingClientRect();
        const x = r.left + r.width / 2 - o.left;
        const y0 = n.bottom - o.top + 8;
        const y1 = r.top - o.top - 8;
        const m = (y0 + y1) / 2;
        out.push({ d: `M${nx},${y0} C${nx},${m} ${x},${m} ${x},${y1}`, len: Math.hypot(nx - x, y1 - y0) * 1.25 + 40, grp: "out" });
      });
      setSegs(out);
      setBox({ w: o.width, h: o.height });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(st);
    return () => ro.disconnect();
  }, []);
  return (
    <Shell k="e" still={still}>
      <div className="ine" ref={ref}>
        <div className="ine-stick">
          <header className="ine-head">
            <Index id="in-h-e" />
            <h3 className="ine-heading">{HEADING}</h3>
          </header>
          <div className="ine-stage" ref={stage}>
            <svg className="ine-svg" width={box.w} height={box.h} viewBox={`0 0 ${box.w || 1} ${box.h || 1}`} aria-hidden="true">
              {segs.map((s, i) => (
                <path key={i} d={s.d} className={`ine-ln ine-ln--${s.grp}`} style={{ strokeDasharray: s.len, "--len": s.len } as CSSProperties} />
              ))}
            </svg>
            <ul className="ine-srcs">
              {ROWS.map((src) => (
                <li key={src} className="ine-src">
                  <p className="ine-src__h">
                    <span>{SRC[src].n}</span> {SRC[src].name}
                  </p>
                  <ul className="ine-evs">
                    {/* one fact per insight from this source (first listed), so every column of the evidence is represented */}
                    {INSIGHTS.map((it) => it.ev.find((e) => e.src === src))
                      .filter((e): e is Ev => !!e)
                      .map((e) => (
                        <Chip key={e.text} e={e} plain />
                      ))}
                  </ul>
                </li>
              ))}
            </ul>
            <figure className="ine-node">
              <p className="ine-node__k">UT · 5명</p>
              <p className="in-body ine-node__b">{BODY}</p>
              <blockquote>{QUOTE.text}</blockquote>
              <figcaption>{QUOTE.who}</figcaption>
            </figure>
            <ol className="ine-sols">
              {INSIGHTS.map((it) => (
                <li key={it.n} className="ine-sol">
                  <Icon it={it} size={64} />
                  <span className="ine-sol__n">Insight {it.n}</span>
                  <p className="ine-sol__t">{it.title}</p>
                  <p className="ine-sol__p">{it.problem}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Shell>
  );
}

type VProps = { still: boolean; ui?: JhUi; mo?: JhMo };
const VIEWS: Record<Key, (p: VProps) => ReactNode> = { original: Original, a: VariantA, b: VariantB, c: VariantC, d: VariantD, e: VariantE, f: VariantF, g: VariantG, h: VariantH, i: VariantI, j: VariantJ, jp1: VariantJP1, jp2: VariantJP2, jp3: VariantJP3, jh: VariantJH };

/* ── panel ── */
const JH_UI_LABEL: Record<JhUi, [string, string]> = {
  glass: ["Glass Toast", "기존 J 카드(반투명 흰 배경·Blur·그림자, 가운데 정렬). 기준안."],
  quote: ["Editorial Quote", "배경 없음. 발언을 22px 굵은 글씨로 크게, 화자는 짧은 선 뒤 작은 파란 글씨. 발언이 제목처럼 읽힘."],
  note: ["Minimal Annotation", "배경 없음. 작은 화자 + 본문, 아이콘 가장자리까지 가는 얇은 지시선과 점. 도식 주석처럼 가장 가벼움."],
  bubble: ["Speech Bubble", "흰 말풍선(얇은 테두리, 약한 그림자)과 아이콘을 향한 꼬리. ‘누가 말했다’가 가장 직접적."],
  chip: ["Persona Message", "[선택] 아바타 36px(P1–P5) + Subtitle(연령대 · 성별만, 번호 반복 없음, 13px #6b7280) + 텍스트에 맞춰 줄어드는 메시지 박스(최대 글 폭 360px, 줄 균형·어절 단위 줄바꿈, Padding 11/16/12, Radius 4·18·18·18, #f2f4f7)."],
};
const JH_MO_LABEL: Record<JhMo, [string, string]> = {
  j: ["J (기준)", "Scroll-linked Stage 전환(Stage당 80svh, 경계에서 시간 기반 전환). 아이콘 900ms가 즉시 시작, 발언 420ms 후 140ms 간격 등장·360ms 퇴장, 발언 Parallax. 전환 순간 퇴장 중인 발언과 움직이는 아이콘이 겹침(최대 13.8%)."],
  seq: ["Sequenced Scroll", "[선택] 같은 Scroll-linked 경계, 한 번에 하나씩: 0–160ms 발언 퇴장(Ease-in, 8px 아래) · 0–240ms 텍스트 퇴장 → 160–920ms 아이콘(760ms Sine in-out) → 600ms부터 텍스트 등장(Ease-out 440/560ms) → 880ms부터 발언 140ms 간격 등장(Ease-out 400/520ms, ≈1540ms 종료). 앞·뒤 방향 같은 순서. 발언 Parallax 없음."],
  gesture: ["Gesture 1200ms Sine", "한 번의 입력 = 다음 Stage(각 Stage 가운데)로 1200ms Sine 자동 이동(Desk·User Survey와 같은 규칙). 전환 순서는 Sequenced와 같고, 이동 초반(Stage 경계 35% 전)에 전환이 시작됨. 위로 스크롤·스크롤바는 취소."],
  scrub: ["Scrub", "시간 기반 전환 없음. 스크롤 위치가 곧 진행도: 아이콘 0–18% 등장·84–100% 퇴장, 텍스트 12–24%, 발언 24%부터 8%씩 차례로 등장·70–78% 퇴장. 멈추면 그 자리에 멈춤, 되감으면 역재생."],
};
function Panel({ opt, choose, jump, replay, still, ui, mo, setJh }: { opt: Key; choose: (k: Key) => void; jump: (to: Jump) => void; replay: () => void; still: boolean; ui: JhUi; mo: JhMo; setJh: (k: "ui" | "mo", v: string) => void }) {
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <button type="button" className="usr-panel__show" onClick={() => setOpen(true)}>
        시안 비교 열기
      </button>
    );
  const o = OPTS.find((x) => x.key === opt)!;
  return (
    <aside className="usr-panel" aria-label="Insight 시안 비교">
      <div className="usr-panel__head">
        <p className="usr-panel__title">Insight 시안 비교 (임시)</p>
        <button type="button" className="usr-panel__btn" onClick={() => setOpen(false)}>
          숨기기
        </button>
      </div>
      <div className="usr-panel__list" role="group" aria-label="시안">
        {OPTS.map((x) => (
          <button key={x.key} type="button" aria-pressed={opt === x.key} onClick={() => choose(x.key)}>
            {x.label}
          </button>
        ))}
      </div>
      <p className="usr-panel__cur">현재: {o.label}</p>
      <p className="usr-panel__desc">{o.desc}</p>
      <p className="usr-panel__desc">
        <b>인터랙션</b> {o.motion}
      </p>
      {opt === "jh" && (
        <>
          <p className="usr-panel__cur">Toast UI: {JH_UI_LABEL[ui][0]}</p>
          <div className="usr-panel__list" role="group" aria-label="Toast UI">
            {JH_UI.map((k) => (
              <button key={k} type="button" aria-pressed={ui === k} onClick={() => setJh("ui", k)}>
                {JH_UI_LABEL[k][0]}
              </button>
            ))}
          </div>
          <p className="usr-panel__desc">{JH_UI_LABEL[ui][1]}</p>
          <p className="usr-panel__cur">인터랙션: {JH_MO_LABEL[mo][0]}</p>
          <div className="usr-panel__list" role="group" aria-label="인터랙션">
            {JH_MO.map((k) => (
              <button key={k} type="button" aria-pressed={mo === k} onClick={() => setJh("mo", k)}>
                {JH_MO_LABEL[k][0]}
              </button>
            ))}
          </div>
          <p className="usr-panel__desc">{JH_MO_LABEL[mo][1]}</p>
        </>
      )}
      <div className="usr-panel__row" role="group" aria-label="바로가기" style={{ flexWrap: "wrap", marginTop: 8 }}>
        <button type="button" className="usr-panel__btn" onClick={() => jump("us2")}>
          User Survey Stage 02
        </button>
        <button type="button" className="usr-panel__btn" onClick={() => jump("in")}>
          Insight
        </button>
      </div>
      <button type="button" className="usr-panel__btn usr-panel__btn--wide" onClick={replay}>
        User Survey Stage 02부터 다시 보기
      </button>
      {still && <p className="usr-panel__note">Reduced Motion 또는 900px 이하: Auto Complete·Reveal 꺼짐, 전체 표시.</p>}
      <p className="usr-panel__note">근거 연결(B·C·E)은 원본에 없는 분석입니다. 근거 문구·수치는 각 섹션 원문 그대로.</p>
      <p className="usr-panel__note">F–J: Toast(P1–P5, 원본 54:1200) ↔ 솔루션 연결은 문구 키워드 기반 후보이며 미확인입니다(P2→02·03, P3→01, P4→03, P5→03, P1 = 섹션 대표).</p>
      <p className="usr-panel__note">직접 접근: ?opt={opt}&amp;at=top|us|us2|us-end|in{opt === "jh" ? "&ui=glass|quote|note|bubble|chip&mo=j|seq|gesture|scrub" : ""}</p>
    </aside>
  );
}

export default function InsightRefinementClient() {
  const [opt, setOpt] = useState<Key>("original");
  const [run, setRun] = useState(0);
  const [ui, setUi] = useState<JhUi>("glass");
  const [mo, setMo] = useState<JhMo>("j");
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  useAutoInsight(`.ins-host[data-run="${run}"] .in--${opt}`, still ? null : 1200);

  const jump = useCallback((to: Jump) => {
    const us = document.querySelector<HTMLElement>("[data-usr]");
    const ins = document.querySelector<HTMLElement>("[data-insr]");
    const y = window.scrollY;
    const stg = us?.querySelector<HTMLElement>("[data-stage-y]")?.getAttribute("data-stage-y");
    const g = stg ? (JSON.parse(stg) as { from: number; to: number }) : null;
    const top =
      to === "us" && us ? us.getBoundingClientRect().top + y
      : to === "us2" && g ? g.to
      : to === "us-end" && us ? us.getBoundingClientRect().bottom + y - window.innerHeight
      : to === "in" && ins ? ins.getBoundingClientRect().top + y
      : 0;
    window.scrollTo({ top, behavior: "instant" });
  }, []);
  const choose = useCallback((k: Key) => {
    setOpt(k);
    const u = new URL(window.location.href);
    u.searchParams.set("opt", k);
    window.history.replaceState(null, "", u);
  }, []);
  const setJh = useCallback((k: "ui" | "mo", v: string) => {
    if (k === "ui") setUi(v as JhUi);
    else setMo(v as JhMo);
    const u = new URL(window.location.href);
    u.searchParams.set(k, v);
    window.history.replaceState(null, "", u);
  }, []);
  const replay = useCallback(() => {
    jump("us2");
    requestAnimationFrame(() => setRun((r) => r + 1));
  }, [jump]);
  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const o = u.get("opt") as Key | null;
    const at = u.get("at") as Jump | null;
    const id = requestAnimationFrame(() => {
      if (o && KEYS.includes(o)) setOpt(o);
      const qu = u.get("ui") as JhUi | null;
      const qm = u.get("mo") as JhMo | null;
      if (qu && (JH_UI as readonly string[]).includes(qu)) setUi(qu);
      if (qm && (JH_MO as readonly string[]).includes(qm)) setMo(qm);
    });
    const t = at && JUMPS.includes(at) ? window.setTimeout(() => jump(at), 1100) : 0;
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
    };
  }, [jump]);

  const View = VIEWS[opt];
  return (
    <>
      <ShowcaseClient desk ur us />
      <div className="hy ins-host" data-run={run}>
        <View key={`${opt}-${run}-${opt === "jh" ? mo : ""}`} still={still} ui={ui} mo={mo} />
      </div>
      <Panel opt={opt} choose={choose} jump={jump} replay={replay} still={still} ui={ui} mo={mo} setJh={setJh} />
    </>
  );
}
