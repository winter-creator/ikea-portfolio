"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import HybridClient from "../HybridClient";

/* Assembly auto-complete comparison (temporary).
   Before: shipped scroll-linked assembly (Cover 300svh, Live at progress 0.62, dead scroll after it).
   After: same sticky stage + scroll-linked animation with auto-complete (Cover 224svh, Live = sticky end).
   Route Line option A is shipped in the Cover itself, so both modes use it. */
const LIVE_AT = 0.62;

type Snap = { pe: number | null; past: number };
type Metrics = {
  vw: number;
  vh: number;
  s: string;
  state: string;
  pe: number;
  a: string;
  live: string;
  coverH: number;
  range: number;
  scrollY: number;
  liveY: number;
  residual: number;
  vb: string;
};

const r1 = (v: number) => Math.round(v * 10) / 10;

function cover() {
  const el = document.querySelector<HTMLElement>(".hy-cover");
  if (!el) return null;
  const top = window.scrollY + el.getBoundingClientRect().top;
  const range = el.offsetHeight - window.innerHeight;
  const span = el.dataset.auto === "true" ? LIVE_AT : 1;
  return { el, top, range, end: top + range, span };
}

export default function CompareClient() {
  const [mode, setMode] = useState<"before" | "after">("after");
  const [duration, setDuration] = useState(1200);
  const [open, setOpen] = useState(true);
  const [m, setM] = useState<Metrics | null>(null);
  const snap = useRef<Snap | null>(null);

  // keep the effective assembly progress (or the distance past the Cover) across Before/After height changes
  const switchMode = (next: "before" | "after") => {
    if (next === mode) return;
    const c = cover();
    if (c) {
      const y = window.scrollY;
      snap.current = y <= c.end ? { pe: (Math.max(0, y - c.top) / c.range) * c.span, past: 0 } : { pe: null, past: y - c.end };
    }
    setMode(next);
  };
  useLayoutEffect(() => {
    const sn = snap.current;
    snap.current = null;
    const c = cover();
    if (!sn || !c) return;
    const y = sn.pe == null ? c.end + sn.past : c.top + Math.min(1, sn.pe / c.span) * c.range;
    window.scrollTo({ top: y, behavior: "instant" });
  }, [mode]);

  useEffect(() => {
    const read = () => {
      const c = cover();
      const phone = document.querySelector<HTMLElement>(".hy-cover__phone");
      if (!c || !phone) return;
      const y = window.scrollY;
      const v = c.range > 0 ? Math.min(1, Math.max(0, (y - c.top) / c.range)) : 0;
      const liveY = c.top + (LIVE_AT / c.span) * c.range;
      setM({
        vw: window.innerWidth,
        vh: window.innerHeight,
        s: phone.style.getPropertyValue("--s"),
        state: c.el.dataset.autoState ?? "off",
        pe: Math.round(v * c.span * 1000) / 1000,
        a: c.el.style.getPropertyValue("--a"),
        live: c.el.dataset.live ?? "",
        coverH: r1(c.el.offsetHeight),
        range: r1(c.range),
        scrollY: r1(y),
        liveY: r1(liveY),
        residual: r1(c.end - liveY),
        vb: document.querySelector(".hy-route-line")?.getAttribute("viewBox") ?? "",
      });
    };
    read();
    const id = window.setInterval(read, 100);
    return () => window.clearInterval(id);
  }, []);

  const STATE: Record<string, string> = { off: "꺼짐 (Before)", idle: "대기", running: "자동 조립 중", guard: "관성 입력 차단" };

  return (
    <div className="cmp">
      <HybridClient coverAuto={mode === "after" ? duration : null} />

      {open ? (
        <aside className="cmp-panel" aria-label="디자인 비교 패널">
          <div className="cmp-panel__head">
            <p className="cmp-panel__title">조립 Auto Complete 비교 (임시)</p>
            <button type="button" className="cmp-btn" onClick={() => setOpen(false)}>
              숨기기
            </button>
          </div>

          <div className="cmp-seg" role="group" aria-label="Before / After">
            <button type="button" aria-pressed={mode === "before"} onClick={() => switchMode("before")}>
              Before
            </button>
            <button type="button" aria-pressed={mode === "after"} onClick={() => switchMode("after")}>
              After
            </button>
          </div>

          <div className="cmp-item" data-live="true">
            <strong>{mode === "before" ? "Before · Scroll-linked 조립" : "After · Scroll-linked + Auto Complete"}</strong>
            <span>
              {mode === "before"
                ? "Cover 300svh, 스크롤 62%에서 Live, 이후 잔여 스크롤 구간 있음"
                : "첫 하향 입력 → 조립 완료 지점까지 자동 진행. Cover 224svh, Live = Sticky 종료"}
            </span>
          </div>

          <label className="cmp-range">
            <span>
              자동 조립 Duration <b>{duration}ms</b>
            </span>
            <input
              type="range"
              min={400}
              max={2400}
              step={100}
              value={duration}
              disabled={mode === "before"}
              onChange={(e) => setDuration(Number(e.target.value))}
            />
          </label>

          {m && (
            <dl className="cmp-metrics">
              <dt>Viewport</dt>
              <dd>
                {m.vw} × {m.vh}
              </dd>
              <dt>Device Scale</dt>
              <dd>{m.s}</dd>
              <dt>상태</dt>
              <dd>{STATE[m.state] ?? m.state}</dd>
              <dt>조립 진행도</dt>
              <dd>
                {m.pe} / {LIVE_AT} (a {m.a})
              </dd>
              <dt>Live</dt>
              <dd>{m.live === "true" ? "전환 완료" : "분해/조립 중"}</dd>
              <dt>Cover 높이</dt>
              <dd>
                {m.coverH}px (Sticky 구간 {m.range}px)
              </dd>
              <dt>scrollY</dt>
              <dd>
                {m.scrollY} (Live 지점 {m.liveY})
              </dd>
              <dt>잔여 스크롤</dt>
              <dd>{m.residual}px (Live → Sticky 종료)</dd>
              <dt>Route viewBox</dt>
              <dd>{m.vb}</dd>
            </dl>
          )}
          <p className="cmp-note">Reduced Motion·900px 이하에서는 Auto Complete가 적용되지 않습니다(기존 Live 고정 레이아웃).</p>
        </aside>
      ) : (
        <button type="button" className="cmp-show" onClick={() => setOpen(true)}>
          비교 패널 열기
        </button>
      )}
    </div>
  );
}
