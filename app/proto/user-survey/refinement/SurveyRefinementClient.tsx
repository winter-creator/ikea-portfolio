"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMedia, useReducedMotion } from "../../_app/hooks";
import ShowcaseClient from "../../showcase/ShowcaseClient";
import { GROUPS, HEADING, HEADING_FIX, Q1, Q2, Q3, Q4, QN, type RankQ, type ScaleQ } from "../survey-data";
import { useAutoSurvey } from "../useAutoSurvey";
import { useGroupFocus } from "./useGroupFocus";
import { useStageFocus } from "../useStageFocus";
import { Body, Chart, FocusGroups, GroupLabel, Index } from "../SurveyCharts";

/* Section 04 · User Survey — design-direction comparison (temporary, NOT adopted; 2026-12-14).
   Cover → … → User Research are the confirmed /proto/showcase, rendered unchanged (<ShowcaseClient desk ur />, every
   confirmed hook and setting included). The variant follows as the next section; User Research end → User Survey
   uses the common 1200ms Sine Auto Complete (useAutoSurvey). Layout comparison only: no chart animation, count-up,
   highlight interaction or stage Auto Complete inside User Survey. Content: survey-data.ts (verbatim original). */

type Key = "original" | "a" | "b" | "c" | "d" | "ap" | "app" | "apr" | "apr2";
const OPTS: { key: Key; label: string; desc: string }[] = [
  { key: "original", label: "Original", desc: "원본 Figma 39:1004 재현. 1920×1080 아트보드를 화면 폭에 맞춰 축소(1920 이하). 가운데 Index·Heading·설명, 하단 Glass Card 2개(그래프 4개). 배경 이미지 노드는 원본에서 Fill이 비어 있어 표시 없음. 폰트만 프로젝트 폰트." },
  { key: "a", label: "A Analytical Dashboard", desc: "Overview·Desk 중앙 축. 왼쪽 Index·Heading(축 − 56), 오른쪽 설명 + 그래프 2×2(행 = 상품 탐색 / 구매 과정). 카드·Glass 없음. 1920에서 한 화면." },
  { key: "b", label: "B Two-stage Narrative", desc: "상품 탐색(Stage 01) / 구매 과정(Stage 02) 분리. 각 Stage 한 화면, 그래프 2개를 크게. 같은 중앙 축, 왼쪽은 Stage 번호·주제. Stage 간 전환 방식은 미정(현재 기본 스크롤)." },
  { key: "c", label: "C Editorial Data Story", desc: "왼쪽 Index·Heading Sticky(화면 가운데), 오른쪽 설명 → 상품 탐색 → 구매 과정 순서의 Long-form. 문항마다 질문 + 넓은 그래프. Native Scroll, Focus·투명도·Marker 없음." },
  { key: "d", label: "D Dual Insight", desc: "상단 중앙 축 Index·Heading / 설명, 하단 두 문제 영역 좌우 병렬. 영역마다 핵심 수치 2개(문항·응답 항목 표기) → 상세 분포 2개. 1920에서 한 화면." },
  { key: "ap", label: "A+ Fixed Dashboard (A + Two-stage)", desc: "A 배치·그래프 크기 그대로 Sticky 고정. 섹션 안 추가 스크롤 1화면 동안 그룹 Focus 전환: 앞 절반 01 상품 탐색 Active, 뒤 절반 02 구매 과정 Active(비활성 = 투명도). 그래프 위치·크기 변화 없음. 화면보다 높으면 아래 정렬로 고정되어 모든 행 접근 가능." },
  { key: "app", label: "A++ Scroll Focus Dashboard", desc: "왼쪽 Index·Heading 화면 가운데 Sticky, 오른쪽 A 크기 그래프 그룹을 Native Scroll. User Research Index 규칙: 01 그룹 하단이 왼쪽 Index 위를 지나면 02 Active. 하단 여백으로 02 그룹이 끝까지 Active." },
  { key: "apr", label: "A+R Two-stage Focus", desc: "A+ 기반. Stage 01(상품 탐색) → Stage 02(구매 과정)를 Section 전환과 같은 독립 제스처(1200ms Sine)로 이동, 화면은 고정되고 그룹 Focus만 전환. 위로 새 제스처면 Stage 01 복귀. 오른쪽 시작 위치 = A+와 A++ 실측 시작 위치의 보간(기본 50%). 왼쪽 Index는 User Research와 같은 화면 가운데 고정." },
  { key: "apr2", label: "A+R2 Content Peek", desc: "A+R 제스처 규칙 + 그래프 그룹이 실제로 세로 이동. 각 Stage의 그룹명 상단 = 왼쪽 Heading 상단. Stage 01 화면 하단에 Stage 02 그룹 일부(그룹 번호·그룹명·문항 제목)가 비활성 30%로 보이도록 그룹 간격을 실측으로 계산(Peek 기본 96px). 낮은 화면에서 간격만으로 부족하면 짧은 읽기 스크롤 후 Peek 확보. Focus 전환 25%." },
];
const KEYS = OPTS.map((o) => o.key);
type Jump = "top" | "ur" | "ur-end" | "us" | "us1r" | "us2";
const JUMPS: Jump[] = ["top", "ur", "ur-end", "us", "us1r", "us2"];

/* ── shared parts ── */

function Shell({ k, children }: { k: Key; children: ReactNode }) {
  return (
    <section className={`us us--${k}`} aria-labelledby={`us-h-${k}`} data-usr>
      {children}
    </section>
  );
}
function Foot() {
  return <p className="us-foot">세로 그래프: 원본에 표기된 수치(35%, 45%)만 표시, 나머지 막대 높이는 원본 그래프 기준. 세로축 단위는 원본에 표기 없음. 가로 그래프: 0–50% 동일 척도.</p>;
}

/* ── Original · 39:1004 (1920×1080 artboard, scaled to the viewport width ≤ 1) ── */

function OVBars({ q, first }: { q: ScaleQ; first?: boolean }) {
  return (
    <div className="uso-g">
      <p className="uso-q">
        <span>Q.</span>
        <span>{q.q}</span>
      </p>
      <div className="uso-el">
        <ol className={`uso-axis${first ? "" : " uso-axis--q3"}`} style={{ height: first ? 210 : 234 }}>
          {q.ticks.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        <ol className="uso-cols" style={{ height: first ? 232 : 250 }}>
          {q.options.map((o, i) => (
            <li key={o.label} style={{ width: q.colW }}>
              {o.stated && <span className="uso-dp">{o.stated}</span>}
              <span className="uso-bar" style={{ height: o.px, background: i === q.key ? "#0058a3" : "#b9c1d0" }} />
              <span className="uso-lb">{o.label}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
function OHBars({ q }: { q: RankQ }) {
  return (
    <div className="uso-g">
      <p className="uso-q">
        <span>Q.</span>
        <span>{q.q}</span>
      </p>
      <ol className="uso-rank">
        {q.options.map((o) => (
          <li key={o.label}>
            <span className="uso-rbar" style={{ width: o.px, background: o.color }}>
              {o.label}
            </span>
            <span className="uso-rdp" style={{ color: o.color }}>
              {o.stated}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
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
      <div className="uso-fit" ref={ref}>
        <div className="uso">
          <div className="uso-index">
            <Index id="us-h-original" />
          </div>
          <div className="uso-text">
            <h3>{HEADING}</h3>
            <Body className="uso-body" />
          </div>
          <div className="uso-cards">
            <div className="uso-card">
              <OVBars q={Q1} first />
              <OHBars q={Q2} />
            </div>
            <div className="uso-card">
              <OVBars q={Q3} />
              <OHBars q={Q4} />
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ── A · Analytical Dashboard ── */
function VariantA() {
  return (
    <Shell k="a">
      <div className="us-axis usa">
        <header className="us-head">
          <Index id="us-h-a" />
          <h3 className="us-heading">{HEADING}</h3>
        </header>
        <div className="us-r usa-r">
          <Body />
          {GROUPS.map((g) => (
            <section key={g.n} className="usa-row" aria-label={g.name}>
              <GroupLabel n={g.n} name={g.name} />
              <div className="usa-pair">
                {g.qs.map((q) => (
                  <Chart key={q.id} q={q} />
                ))}
              </div>
            </section>
          ))}
          <Foot />
        </div>
      </div>
    </Shell>
  );
}

/* ── B · Two-stage Narrative ── */
function VariantB() {
  return (
    <Shell k="b">
      {GROUPS.map((g, i) => (
        <div key={g.n} className="us-axis usb-s" data-stage={i + 1}>
          <header className="us-head">
            {i === 0 && (
              <>
                <Index id="us-h-b" />
                <h3 className="us-heading">{HEADING}</h3>
              </>
            )}
            <p className="usb-stage">
              <span className="usb-stage__n">Stage {g.n}</span>
              <span className="usb-stage__t">{g.name}</span>
            </p>
          </header>
          <div className="us-r usb-r">
            {i === 0 && <Body />}
            <div className="usb-pair">
              {g.qs.map((q) => (
                <Chart key={q.id} q={q} size="l" />
              ))}
            </div>
            {i === 1 && <Foot />}
          </div>
        </div>
      ))}
    </Shell>
  );
}

/* ── C · Editorial Data Story ── */
function VariantC() {
  return (
    <Shell k="c">
      <div className="usc">
        <div className="usc-l">
          <header className="us-head">
            <Index id="us-h-c" />
            <h3 className="us-heading">{HEADING}</h3>
          </header>
        </div>
        <div className="usc-r">
          <Body />
          {GROUPS.map((g) => (
            <section key={g.n} className="usc-g" aria-label={g.name}>
              <GroupLabel n={g.n} name={g.name} />
              {g.qs.map((q) => (
                <Chart key={q.id} q={q} size="l" />
              ))}
            </section>
          ))}
          <Foot />
        </div>
      </div>
    </Shell>
  );
}

/* ── D · Dual Insight ── */
const KEYS_D = [
  { q: Q1, label: Q1.options[Q1.key].label, v: "35%" },
  { q: Q2, label: Q2.options[0].label, v: "35%" },
  { q: Q3, label: Q3.options[Q3.key].label, v: "45%" },
  { q: Q4, label: Q4.options[0].label, v: "35%" },
];
function VariantD() {
  return (
    <Shell k="d">
      <div className="usd">
        <div className="us-axis usd-top">
          <header className="us-head">
            <Index id="us-h-d" />
            <h3 className="us-heading">{HEADING}</h3>
          </header>
          <div className="us-r">
            <Body />
          </div>
        </div>
        <div className="usd-pair">
          {GROUPS.map((g, gi) => (
            <section key={g.n} className="usd-p" aria-label={g.name}>
              <GroupLabel n={g.n} name={g.name} />
              <dl className="usd-keys">
                {KEYS_D.slice(gi * 2, gi * 2 + 2).map((k) => (
                  <div key={k.q.id} className="usd-key">
                    <dt>
                      <span className="usd-key__q">{QN[k.q.id]}</span>
                      <span className="usd-key__a">{k.label}</span>
                    </dt>
                    <dd className="usd-key__v">{k.v}</dd>
                  </div>
                ))}
              </dl>
              <div className="usd-detail">
                {g.qs.map((q) => (
                  <Chart key={q.id} q={q} />
                ))}
              </div>
            </section>
          ))}
        </div>
        <Foot />
      </div>
    </Shell>
  );
}

/* ── A+ / A++ · A dashboard + two-stage group focus (2026-12-14, user request: A graph size + B two stages + User
   Research opacity focus). Charts, gaps and type are A's (same classes); the group (label + both charts) is the focus
   unit. Heading uses the approved "뎁스" correction. ── */
function VariantAP({ still, dim }: FocusProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGroupFocus(ref, "fixed", still);
  return (
    <Shell k="ap">
      <div className="usap" ref={ref} style={{ "--dim": dim } as CSSProperties}>
        <div className="us-axis usa usap-box">
          <header className="us-head">
            <Index id="us-h-ap" />
            <h3 className="us-heading">{HEADING_FIX}</h3>
          </header>
          <div className="us-r usa-r">
            <Body />
            <FocusGroups />
            <Foot />
          </div>
        </div>
      </div>
    </Shell>
  );
}
function VariantAPP({ still, dim }: FocusProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGroupFocus(ref, "index", still);
  return (
    <Shell k="app">
      <div className="uspp" ref={ref} style={{ "--dim": dim } as CSSProperties}>
        <div className="uspp-l">
          <header className="us-head">
            <Index id="us-h-app" />
            <h3 className="us-heading">{HEADING_FIX}</h3>
          </header>
        </div>
        <div className="uspp-r">
          <Body />
          <FocusGroups />
          <Foot />
        </div>
      </div>
    </Shell>
  );
}

type FocusProps = { still: boolean; dim: number; mix: number; ft: number; peek: number };

/* A+R Two-stage Focus (2026-12-14, user picked A+ + inactive 30%; stage move = section-style gesture; graph start between
   A+ and A++). One dashboard, both stages: only the group focus changes (useStageFocus). Footnote after the stage track
   so the dashboard itself fits 1920 × 1080. */
function VariantAPR({ still, dim, mix, ft }: FocusProps) {
  const ref = useRef<HTMLDivElement>(null);
  useStageFocus(ref, { still, duration: 1200, mix, ft });
  return (
    <Shell k="apr">
      <div className="usapr" ref={ref} style={{ "--dim": dim } as CSSProperties}>
        <div className="usapr-l">
          <header className="us-head">
            <Index id="us-h-apr" />
            <h3 className="us-heading">{HEADING_FIX}</h3>
          </header>
        </div>
        <div className="usapr-r">
          <Body />
          <FocusGroups />
        </div>
      </div>
      <div className="usapr-foot">
        <Foot />
      </div>
    </Shell>
  );
}

/* A+R2 Content Peek (2026-12-14, user: Stage 01 must show enough of Stage 02 to tell it comes next). A+R gestures, but
   the groups really move: each stage's group label lands on the left Heading top; the group 02 gap is measured so its
   top peeks `peek` px above the viewport bottom at Stage 01 (useStageFocus peek mode). Footnote after group 02.
   Focus switch at 25% of the move (approved in the A+R2 brief). */
const FT_APR2 = 0.25;
function VariantAPR2({ still, dim, peek }: FocusProps) {
  const ref = useRef<HTMLDivElement>(null);
  useStageFocus(ref, { still, duration: 1200, mix: 0, ft: FT_APR2, peek });
  return (
    <Shell k="apr2">
      <div className="usapr2" ref={ref} style={{ "--dim": dim } as CSSProperties}>
        <div className="usapr-l">
          <header className="us-head">
            <Index id="us-h-apr2" />
            <h3 className="us-heading">{HEADING_FIX}</h3>
          </header>
        </div>
        <div className="usapr-r">
          <Body />
          <FocusGroups />
          <Foot />
        </div>
      </div>
    </Shell>
  );
}

const VIEWS: Record<Key, (p: FocusProps) => ReactNode> = { original: Original, a: VariantA, b: VariantB, c: VariantC, d: VariantD, ap: VariantAP, app: VariantAPP, apr: VariantAPR, apr2: VariantAPR2 };
const PEEK0 = 96; // A+R2 Stage 02 peek at Stage 01 (Balanced; comparison value, NOT confirmed)
const PEEKS = [64, 96, 128];
const MIX0 = 0.5; // A+R right column start: 50% between A+ and A++ (comparison value)
const FT0 = 0.5; // A+R focus switch at 50% of the stage move (comparison value)
const DIM0 = 0.3; // inactive group opacity: User Research value as the comparison start, NOT a final accessibility setting

/* inactive group contrast on white at --dim (alpha blend), for the panel */
const lum = (rgb: number[]) => {
  const c = rgb.map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ratio = (h: string, a: number) => 1.05 / (lum(hex(h).map((v) => a * v + (1 - a) * 255)) + 0.05);
const ROLES: [string, string, number][] = [
  ["문항 제목·그룹명 #111", "#111111", 4.5],
  ["응답 항목·수치 #333", "#333333", 4.5],
  ["문항 번호·강조 수치 #0058A3", "#0058a3", 4.5],
  ["세로축 눈금 #767676", "#767676", 4.5],
  ["강조 막대 #0058A3 (그래픽)", "#0058a3", 3],
  ["기본 막대 #B9C1D0 (그래픽)", "#b9c1d0", 3],
];
function Contrast({ dim }: { dim: number }) {
  return (
    <ul className="usr-panel__contrast" aria-label="비활성 그룹 대비 (흰 배경)">
      {ROLES.map(([label, c, min]) => {
        const r = ratio(c, dim);
        return (
          <li key={label} data-fail={r < min || undefined}>
            {label}: {r.toFixed(2)}:1{r < min ? ` (${min}:1 미달)` : ""}
          </li>
        );
      })}
    </ul>
  );
}

/* ── panel: option switch, replay from the User Research end, direct access, hide / show ── */
type Tune = { dim: number; mix: number; ft: number; peek: number };
function Panel({ opt, choose, jump, replay, still, tune, setTune }: { opt: Key; choose: (k: Key) => void; jump: (to: Jump) => void; replay: () => void; still: boolean; tune: Tune; setTune: (k: keyof Tune, v: number) => void }) {
  const { dim } = tune;
  const setDim = (v: number) => setTune("dim", v);
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <button type="button" className="usr-panel__show" onClick={() => setOpen(true)}>
        시안 비교 열기
      </button>
    );
  return (
    <aside className="usr-panel" aria-label="User Survey 시안 비교">
      <div className="usr-panel__head">
        <p className="usr-panel__title">User Survey 시안 비교 (임시)</p>
        <button type="button" className="usr-panel__btn" onClick={() => setOpen(false)}>
          숨기기
        </button>
      </div>
      <div className="usr-panel__list" role="group" aria-label="시안">
        {OPTS.map((o) => (
          <button key={o.key} type="button" aria-pressed={opt === o.key} onClick={() => choose(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
      <p className="usr-panel__cur">현재: {OPTS.find((o) => o.key === opt)?.label}</p>
      <p className="usr-panel__desc">{OPTS.find((o) => o.key === opt)?.desc}</p>
      {(opt === "ap" || opt === "app" || opt === "apr" || opt === "apr2") && (
        <div className="usr-panel__dim">
          <label>
            비활성 그룹 투명도 {Math.round(dim * 100)}%
            <input type="range" min={0.3} max={1} step={0.05} value={dim} onChange={(e) => setDim(+e.target.value)} />
          </label>
          <Contrast dim={dim} />
          <p className="usr-panel__note">30%는 User Research와 맞춘 비교 시작값(접근성 최종값 아님). 기본 막대 #B9C1D0은 100%에서도 흰 배경 대비 3:1 미만.</p>
        </div>
      )}
      {opt === "apr" && (
        <div className="usr-panel__dim">
          <div className="usr-panel__row" role="group" aria-label="Stage 바로가기">
            <button type="button" className="usr-panel__btn" onClick={() => jump("us")}>
              Stage 01
            </button>
            <button type="button" className="usr-panel__btn" onClick={() => jump("us2")}>
              Stage 02
            </button>
          </div>
          <label>
            그래프 시작 위치 A+ ↔ A++ {Math.round(tune.mix * 100)}%
            <input type="range" min={0} max={1} step={0.25} value={tune.mix} onChange={(e) => setTune("mix", +e.target.value)} />
          </label>
          <label>
            Focus 전환 시점 (Stage 이동 진행률) {Math.round(tune.ft * 100)}%
            <input type="range" min={0} max={0.5} step={0.25} value={tune.ft} onChange={(e) => setTune("ft", +e.target.value)} />
          </label>
          <p className="usr-panel__note">0% = A+ 실측 시작 위치, 100% = A++(Index 상단). 전환 시점 50% = 1200ms 중 600ms(투명도 360ms → 960ms 완료).</p>
        </div>
      )}
      {opt === "apr2" && (
        <div className="usr-panel__dim">
          <div className="usr-panel__row" role="group" aria-label="Stage 바로가기">
            <button type="button" className="usr-panel__btn" onClick={() => jump("us")}>
              Stage 01 도착
            </button>
            <button type="button" className="usr-panel__btn" onClick={() => jump("us1r")}>
              01 읽기 끝
            </button>
            <button type="button" className="usr-panel__btn" onClick={() => jump("us2")}>
              Stage 02
            </button>
          </div>
          <div className="usr-panel__row" role="group" aria-label="Stage 02 Peek 노출량">
            {PEEKS.map((p, i) => (
              <button key={p} type="button" className="usr-panel__btn" aria-pressed={tune.peek === p} onClick={() => setTune("peek", p)}>
                {["Compact", "Balanced", "Expanded"][i]} {p}
              </button>
            ))}
          </div>
          <label>
            Stage 02 Peek {tune.peek}px
            <input type="range" min={32} max={192} step={8} value={tune.peek} onChange={(e) => setTune("peek", +e.target.value)} />
          </label>
          <p className="usr-panel__note">Peek = Stage 01에서 Stage 02 그룹 상단(구분선) ~ 화면 하단 거리. 그룹 간격은 실측으로 계산, 최소 = 기본 그룹 간격. 부족분은 짧은 읽기 스크롤(01 읽기 끝)로 확보. Focus 전환 25%.</p>
        </div>
      )}
      <button type="button" className="usr-panel__btn usr-panel__btn--wide" onClick={replay}>
        User Research 마지막 화면부터 다시 보기
      </button>
      <button type="button" className="usr-panel__btn usr-panel__btn--wide" onClick={() => jump("us")}>
        User Survey 직접 보기
      </button>
      {still && <p className="usr-panel__note">Reduced Motion 또는 900px 이하: Section Auto Complete 꺼짐.</p>}
      <p className="usr-panel__note">
        직접 접근: ?opt={opt}
        {(opt === "ap" || opt === "app" || opt === "apr" || opt === "apr2") && <>&amp;dim={dim}</>}
        {opt === "apr2" && <>&amp;peek={tune.peek}</>}
        {opt === "apr" && (
          <>
            &amp;mix={tune.mix}&amp;ft={tune.ft}
          </>
        )}
        &amp;at=top|ur|ur-end|us{opt === "apr" && "|us2"}{opt === "apr2" && "|us1r|us2"}
      </p>
    </aside>
  );
}

export default function SurveyRefinementClient() {
  const [opt, setOpt] = useState<Key>("original");
  const [run, setRun] = useState(0);
  const [tune, setTuneS] = useState<Tune>({ dim: DIM0, mix: MIX0, ft: FT0, peek: PEEK0 });
  // slider values live in the URL (dim, mix, ft) so a setting can be shared / reopened
  const setTune = useCallback((k: keyof Tune, v: number) => {
    setTuneS((t) => ({ ...t, [k]: v }));
    const u = new URL(window.location.href);
    u.searchParams.set(k, String(v));
    window.history.replaceState(null, "", u);
  }, []);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  // selector changes with the variant and every replay (remounted section), so the hook re-binds to the live section
  useAutoSurvey(`.usr-host[data-run="${run}"] .us--${opt}`, still ? null : 1200);

  const jump = useCallback((to: Jump) => {
    const ur = document.querySelector<HTMLElement>("[data-urs] [data-urr]");
    const us = document.querySelector<HTMLElement>("[data-usr]");
    const y = window.scrollY;
    const top =
      to === "ur" && ur ? ur.getBoundingClientRect().top + y
      : to === "ur-end" && ur ? ur.getBoundingClientRect().bottom + y - window.innerHeight
      : (to === "us" || to === "us1r" || to === "us2") && us ? us.getBoundingClientRect().top + y
      : 0;
    // Stage 02 (A+R only): the stage point the stage hook publishes; other variants fall back to the section top
    const st = to === "us2" || to === "us1r" ? us?.querySelector<HTMLElement>("[data-stage-y]")?.getAttribute("data-stage-y") : null;
    if (st) {
      const g = JSON.parse(st) as { from: number; to: number };
      window.scrollTo({ top: to === "us2" ? g.to : g.from, behavior: "instant" });
      return;
    }
    window.scrollTo({ top, behavior: "instant" });
  }, []);
  const choose = useCallback((k: Key) => {
    setOpt(k);
    const u = new URL(window.location.href);
    u.searchParams.set("opt", k);
    window.history.replaceState(null, "", u);
  }, []);
  const replay = useCallback(() => {
    jump("ur-end");
    requestAnimationFrame(() => setRun((r) => r + 1));
  }, [jump]);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const o = u.get("opt") as Key | null;
    const at = u.get("at") as Jump | null;
    const id = requestAnimationFrame(() => {
      if (o && KEYS.includes(o)) setOpt(o);
      const num = (k: string, lo: number, hi: number, def: number) => {
        const v = parseFloat(u.get(k) ?? "");
        return v >= lo && v <= hi ? v : def;
      };
      setTuneS({ dim: num("dim", 0.3, 1, DIM0), mix: num("mix", 0, 1, MIX0), ft: num("ft", 0, 0.5, FT0), peek: num("peek", 0, 400, PEEK0) });
    });
    // Cover device scale, Formation layout and the User Research alignment settle after first paint; jump after that
    const t = at && JUMPS.includes(at) ? window.setTimeout(() => jump(at), 900) : 0;
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
    };
  }, [jump]);

  const View = VIEWS[opt];
  return (
    <>
      <ShowcaseClient desk ur />
      <div className="hy usr-host" data-run={run}>
        <View key={`${opt}-${run}`} still={still} {...tune} />
      </div>
      <Panel opt={opt} choose={choose} jump={jump} replay={replay} still={still} tune={tune} setTune={setTune} />
    </>
  );
}
