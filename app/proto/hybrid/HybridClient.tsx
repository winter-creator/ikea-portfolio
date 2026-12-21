"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import IkeaHomeApp, { CollectionCard, Gnb, HeroCard, StatusBar, TabBar } from "../_app/IkeaHomeApp";
import { cover, homeNotes, newArrivals, routeStops, type ModuleId } from "../_app/data";
import { useDeviceScale, useMedia, useReducedMotion, useSectionProgress } from "../_app/hooks";

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* Tool logos (Figma node 9:789, exported SVG originals in /public/figma/tools). */
const TOOLS = [
  { name: "Figma", src: "/figma/tools/figma.svg" },
  { name: "Photoshop", src: "/figma/tools/photoshop.svg" },
  { name: "Gemini", src: "/figma/tools/gemini.svg" },
  { name: "GPT", src: "/figma/tools/gpt.svg" },
  { name: "Claude", src: "/figma/tools/claude.svg" },
];

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 24" width="48" height="24" aria-hidden="true">
      <path d="M2 12h38M30 3l10 9-10 9" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="square" />
    </svg>
  );
}

/* ── Cover: the phone assembles from its parts as you scroll ───────────── */

/* Assembly is complete (Live device) at effective progress 0.62 (see Cover). */
const LIVE_AT = 0.62;
const ROUTE_VB = "0 0 1360 1080";

/* Route Line option A: route y follows the device anchor (stage centre) and scale (--s, 0.8 at 1920×1080):
   y → centre + (y − 540) · s/0.8, via a viewBox of height H·0.8/s centred on 540. Equals ROUTE_VB at 1080 / s 0.8. */
function useRouteViewBox(stage: RefObject<HTMLElement | null>, s: number) {
  const [vb, setVb] = useState(ROUTE_VB);
  useEffect(() => {
    const fit = () => {
      const h = stage.current?.clientHeight;
      if (!h || !s) return;
      const H = (h * 0.8) / s;
      setVb(`0 ${(540 - H / 2).toFixed(2)} 1360 ${H.toFixed(2)}`);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [stage, s]);
  return vb;
}

/* Optional auto-complete for the assembly (off unless a duration is passed).
   Keeps the sticky stage and scroll-linked animation: the first valid downward input (wheel, swipe, ↓/PageDown/Space)
   inside the assembly range is consumed and window scroll is driven to the end of the sticky range (= Live) over
   `duration` ms. Input is only intercepted while driving and during trackpad inertia right after it — no global lock.
   Upward input cancels the drive; reverse scroll stays scroll-linked, so the parts disassemble as before. */
function useAutoAssemble(ref: RefObject<HTMLElement | null>, duration: number | null) {
  useEffect(() => {
    const el = ref.current;
    if (!el || duration == null) return;
    let raf = 0;
    let running = false;
    let guard = false;
    let guardStart = 0;
    let lastWheel = 0;
    let touchY: number | null = null;
    const state = (v: "idle" | "running" | "guard") => (el.dataset.autoState = v);
    const geo = () => {
      const top = window.scrollY + el.getBoundingClientRect().top;
      const range = el.offsetHeight - window.innerHeight;
      return { top, range, end: top + range };
    };
    const pending = () => {
      const g = geo();
      const y = window.scrollY;
      return g.range > 0 && y >= g.top - 1 && y < g.end - 1;
    };
    const cancel = () => {
      cancelAnimationFrame(raf);
      running = false;
      state("idle");
    };
    const start = () => {
      const g = geo();
      const from = window.scrollY;
      const dur = Math.max(240, duration * ((g.end - from) / g.range));
      const t0 = performance.now();
      running = true;
      state("running");
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        // linear drive: the assembly value --a is already eased (easeInOut) on top of scroll progress
        window.scrollTo({ top: from + (g.end - from) * t, behavior: "instant" });
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          running = false;
          guard = true;
          guardStart = now;
          state("guard");
        }
      };
      raf = requestAnimationFrame(step);
    };
    const releaseGuard = () => {
      guard = false;
      state("idle");
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      const down = e.deltaY > 0 && Math.abs(e.deltaY) >= Math.abs(e.deltaX);
      if (running) {
        if (e.deltaY < 0) cancel();
        else e.preventDefault();
        return;
      }
      if (guard) {
        // trackpad inertia / continuous wheel after completion: swallow until a pause (new gesture) or 2s
        if (down && gap < 160 && now - guardStart < 2000) {
          e.preventDefault();
          return;
        }
        releaseGuard();
      }
      if (down && e.deltaY > 2 && pending()) {
        e.preventDefault();
        start();
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null;
      if (guard) releaseGuard();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (running) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      const y = e.touches[0]?.clientY;
      if (touchY == null || y == null) return;
      if (touchY - y > 10 && pending()) {
        if (e.cancelable) e.preventDefault();
        start();
      }
    };
    const onTouchEnd = () => (touchY = null);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const isSpace = e.key === " " && !e.shiftKey;
      if (isSpace && t && /^(BUTTON|A|SUMMARY)$/.test(t.tagName)) return;
      const downKey = e.key === "ArrowDown" || e.key === "PageDown" || isSpace;
      const upKey = e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || (e.key === " " && e.shiftKey);
      if (running) {
        if (upKey) cancel();
        else if (downKey) e.preventDefault();
        return;
      }
      if (guard) releaseGuard();
      if (downKey && pending()) {
        e.preventDefault();
        start();
      }
    };
    state("idle");
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      delete el.dataset.autoState;
    };
  }, [ref, duration]);
}

function ExplodedPhone({ s }: { s: number }) {
  return (
    <div className="ika hy-x-wrap" style={{ "--s": s } as CSSProperties} aria-hidden="true">
      <div className="hy-x">
        <div className="hy-layer hy-layer--base" style={{ "--dz": "0px" } as CSSProperties}>
          <div className="hy-base-screen" />
        </div>
        <div className="hy-layer" style={{ "--dz": "90px", top: 12, left: 12, width: 390, height: 104 } as CSSProperties}>
          <div className="hy-part hy-part--top">
            <StatusBar />
            <Gnb />
          </div>
          <span className="hy-guide" />
        </div>
        <div className="hy-layer" style={{ "--dz": "180px", top: 116, left: 12, width: 390, height: 586 } as CSSProperties}>
          <div className="hy-part">
            <HeroCard />
          </div>
          <span className="hy-guide" />
        </div>
        <div className="hy-layer" style={{ "--dz": "270px", top: 702, left: 12, width: 390, height: 154 } as CSSProperties}>
          <div className="hy-part hy-part--clip">
            <div className="hy-coll">
              <CollectionCard c={newArrivals[0]} />
            </div>
          </div>
          <span className="hy-guide" />
        </div>
        <div className="hy-layer" style={{ "--dz": "360px", top: 754, left: 12, width: 390, height: 102 } as CSSProperties}>
          <div className="hy-part hy-part--tab">
            <TabBar tab="home" />
          </div>
          <span className="hy-guide" />
        </div>
      </div>
    </div>
  );
}

export function Cover({ auto = null }: { auto?: number | null }) {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const s = useDeviceScale(170, 0.8);
  const narrow = useMedia("(max-width: 900px)");
  const autoOn = auto != null && !reduced && !narrow;
  // Auto mode trims the dead scroll after Live: the section is shorter (CSS) and the whole sticky range maps to
  // effective progress 0→0.62, so Live lands exactly where the sticky stage releases. Same px per progress as before.
  const span = autoOn ? LIVE_AT : 1;
  const p = useSectionProgress(ref, 50, (v, el) => {
    const pe = v * span;
    if (span !== 1) el.style.setProperty("--p", pe.toFixed(4));
    const a = easeInOut(Math.min(1, Math.max(0, (pe - 0.04) / 0.56)));
    el.style.setProperty("--a", a.toFixed(4));
  });
  const live = reduced || narrow || p * span >= LIVE_AT;
  // the shared progress hook only re-reads on scroll/resize; re-read when the progress span changes (auto toggled)
  useEffect(() => {
    window.dispatchEvent(new Event("scroll"));
  }, [span]);
  const routeVb = useRouteViewBox(stageRef, s);
  useAutoAssemble(ref, autoOn ? auto : null);
  return (
    <section ref={ref} className="hy-cover" aria-label="Cover" data-live={live} data-auto={autoOn || undefined}>
      <div ref={stageRef} className="hy-cover__stage">
        <svg className="hy-route-line" viewBox={routeVb} preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 911 H671.81 C730.6 911 720.96 862.83 720.96 810.28 V269.46 C720.96 216.91 720.96 166 770.12 166 H1360" pathLength={1} />
        </svg>
        <div className="hy-cover__copy">
          <div className="hy-sign">
            <Image src={cover.logo} alt="IKEA" width={268} height={109} unoptimized />
          </div>
          <p className="hy-cover__label">{cover.label}</p>
          <h1 className="hy-cover__title">
            <span className="hy-word" style={{ "--d": "100ms" } as CSSProperties}>
              이케아 모바일
            </span>{" "}
            <span className="hy-word" style={{ "--d": "220ms" } as CSSProperties}>
              커머스 앱
            </span>{" "}
            <span className="hy-word" style={{ "--d": "340ms" } as CSSProperties}>
              리디자인
            </span>
          </h1>
          <dl className="hy-cover__meta">
            <div>
              <dt className="sr-only">참여도</dt>
              <dd>{cover.participation}</dd>
            </div>
            <div>
              <dt className="sr-only">기간</dt>
              <dd>{cover.timeline}</dd>
            </div>
          </dl>
          <ul className="hy-tools" aria-label="사용 도구">
            {TOOLS.map((t) => (
              <li key={t.name}>
                <Image src={t.src} alt={t.name} width={32} height={32} unoptimized />
              </li>
            ))}
          </ul>
        </div>
        <div className="hy-cover__phone" style={{ "--s": s } as CSSProperties}>
          {!reduced && <ExplodedPhone s={s} />}
          <div className="hy-cover__live" data-on={live} inert={!live}>
            <IkeaHomeApp style={{ "--s": s, "--spot": "#111111" } as CSSProperties} />
          </div>
          <p className="hy-cover__tag" data-on={live}>
            조립 완료. 이제 직접 조작해 보세요.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── Sign band: auto-repeating route marquee between sections ──────────── */

function SignBand() {
  const items = [...routeStops, ...routeStops];
  return (
    <div className="hy-band" aria-hidden="true">
      <div className="hy-band__track">
        {items.map((st, k) => (
          <span key={k} className="hy-band__item">
            <span className="hy-band__n">{(k % routeStops.length) + 1}</span>
            {st.title}
            <Arrow className="hy-band__arrow" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Showroom route: pinned horizontal walk through the 5 pages ────────── */

function Route() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const p = useSectionProgress(ref, 100);
  useEffect(() => {
    const set = () => {
      const t = track.current;
      const el = ref.current;
      if (!t || !el) return;
      el.style.setProperty("--shift", `${Math.max(0, t.scrollWidth - window.innerWidth)}px`);
    };
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, []);
  const here = Math.min(routeStops.length - 1, Math.floor(Math.min(0.999, Math.max(0, (p - 0.04) / 0.92)) * routeStops.length));
  return (
    <section ref={ref} className="hy-route" aria-labelledby="hy-route-h">
      <div className="hy-route__sticky">
        <div className="hy-route__photo" aria-hidden="true">
          <Image src={cover.store} alt="" fill sizes="140vw" />
        </div>
        <header className="hy-route__head">
          <h2 id="hy-route-h">쇼룸 동선으로 걷는 5개 화면</h2>
          <div className="hy-map" role="img" aria-label={`현재 위치 ${here + 1}번, ${routeStops[here].title}`}>
            <span className="hy-map__line" />
            {routeStops.map((st, k) => (
              <span key={st.id} className="hy-map__stop" data-on={k <= here} style={{ "--k": k } as CSSProperties}>
                {k + 1}
              </span>
            ))}
            <span className="hy-map__you" style={{ "--k": here } as CSSProperties}>
              현재 위치
            </span>
          </div>
        </header>
        <div className="hy-route__track" ref={track}>
          <span className="hy-route__floor" aria-hidden="true" />
          {routeStops.map((st, k) => (
            <article key={st.id} className="hy-stop" data-on={k === here} style={{ "--k": k } as CSSProperties}>
              <div className="hy-stop__sign">
                <span className="hy-stop__n">{k + 1}</span>
                <div>
                  <h3>{st.title}</h3>
                  <p>{st.quote}</p>
                </div>
              </div>
              <div className="hy-stop__screen">
                <Image src={st.screen} alt={`${st.title} 화면`} width={1419} height={2796} sizes="260px" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Manual: click-driven assembly steps bound to the live device ──────── */

function Manual() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);
  const s = useDeviceScale(140, 0.86);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!auto || reduced) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % homeNotes.items.length), 3400);
    return () => window.clearInterval(id);
  }, [auto, reduced]);
  const mod: ModuleId = homeNotes.items[active].module;
  return (
    <section className="hy-manual" aria-labelledby="hy-manual-h">
      <div className="hy-manual__grid">
        <div className="hy-manual__copy">
          <p className="hy-manual__kicker">{homeNotes.title}</p>
          <h2 id="hy-manual-h">{homeNotes.quote}</h2>
          <p className="hy-manual__body">{homeNotes.body}</p>
          <div className="hy-manual__ctrl">
            <button type="button" className="hy-btn" aria-pressed={auto} onClick={() => setAuto((v) => !v)} disabled={reduced}>
              {auto ? "자동 시연 멈추기" : "자동 시연 재생"}
            </button>
          </div>
          <ol className="hy-steps">
            {homeNotes.items.map((it, k) => (
              <li key={k}>
                <button
                  type="button"
                  className="hy-step"
                  aria-pressed={k === active}
                  onClick={() => {
                    setAuto(false);
                    setActive(k);
                  }}
                >
                  <span className="hy-step__n" aria-hidden="true">
                    {k + 1}
                  </span>
                  <span className="hy-step__t">{it.text}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="hy-manual__device">
          <IkeaHomeApp activeModule={mod} style={{ "--s": s, "--spot": "#0058a3" } as CSSProperties} label="Main home 화면. 왼쪽 단계를 누르면 해당 영역이 강조됩니다." />
        </div>
      </div>
    </section>
  );
}

export default function HybridClient({ coverAuto = null }: { coverAuto?: number | null }) {
  return (
    <main className="hy">
      <Cover auto={coverAuto} />
      <SignBand />
      <Route />
      <Manual />
      <footer className="hy-foot">
        <p>Prototype 2, Flatpack Route. Cover와 App UI Showcase 범위만 구현했습니다.</p>
        <a href="/proto">프로토타입 비교로 돌아가기</a>
      </footer>
    </main>
  );
}
