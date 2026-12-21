"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import IkeaHomeApp from "../_app/IkeaHomeApp";
import { cover, homeNotes, screens } from "../_app/data";
import { useActiveStep, useDeviceScale, useMedia, useReducedMotion, useSectionProgress } from "../_app/hooks";

function Cover() {
  const ref = useRef<HTMLElement>(null);
  const p = useSectionProgress(ref, 50);
  const s = useDeviceScale(150, 0.86);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const live = reduced || narrow || p > 0.42;
  return (
    <section ref={ref} className="lv-cover" aria-label="Cover">
      <div className="lv-cover__stage">
        <div className="lv-cover__media">
          <div className="lv-cover__photo">
            <Image src={cover.photo} alt="가죽 소파 위에 놓인 iPhone, 리디자인한 IKEA 앱 홈 화면" fill priority sizes="(max-width: 900px) 100vw, 60vw" />
          </div>
          <div className="lv-cover__device" data-live={live} inert={!live}>
            <IkeaHomeApp style={{ "--s": s } as CSSProperties} />
          </div>
          <p className="lv-cover__hint" data-on={live}>
            사진 속 화면이 실제로 동작합니다. 제품을 눌러 장바구니에 담아 보세요.
          </p>
        </div>
        <div className="lv-cover__text">
          <p className="lv-cover__label lv-reveal" style={{ "--d": "0ms" } as CSSProperties}>
            {cover.label}
          </p>
          <Image className="lv-cover__logo lv-reveal" style={{ "--d": "80ms" } as CSSProperties} src={cover.logo} alt="IKEA" width={268} height={109} unoptimized />
          <h1 className="lv-cover__title">
            <span className="lv-line">
              <span style={{ "--d": "160ms" } as CSSProperties}>이케아 모바일</span>
            </span>
            <span className="lv-line">
              <span style={{ "--d": "240ms" } as CSSProperties}>커머스 앱 리디자인</span>
            </span>
          </h1>
          <dl className="lv-cover__meta lv-reveal" style={{ "--d": "380ms" } as CSSProperties}>
            <div>
              <dt className="sr-only">참여도</dt>
              <dd>{cover.participation}</dd>
            </div>
            <div>
              <dt className="sr-only">기간</dt>
              <dd>{cover.timeline}</dd>
            </div>
          </dl>
          <div className="lv-cover__tools lv-reveal" style={{ "--d": "460ms" } as CSSProperties}>
            <Image src={cover.tools[0]} alt="Figma" width={40} height={40} />
            <Image src={cover.tools[1]} alt="Photoshop" width={40} height={40} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Showcase() {
  const ref = useRef<HTMLElement>(null);
  useSectionProgress(ref, 20);
  const steps = useRef<(HTMLElement | null)[]>([]);
  const active = useActiveStep(steps, homeNotes.items.length);
  const s = useDeviceScale(110, 0.92);
  const mod = homeNotes.items[active]?.module ?? "hero";
  return (
    <section ref={ref} className="lv-show" aria-labelledby="lv-show-h">
      <div className="lv-show__grid">
        <div className="lv-show__copy">
          <header className="lv-show__head">
            <p className="lv-show__kicker">{homeNotes.title}</p>
            <h2 id="lv-show-h">{homeNotes.quote}</h2>
            <p>{homeNotes.body}</p>
          </header>
          <ol className="lv-steps">
            {homeNotes.items.map((it, k) => (
              <li
                key={k}
                data-step={k}
                ref={(el) => {
                  steps.current[k] = el;
                }}
                className="lv-step"
                data-on={k === active}
              >
                <span className="lv-step__n" aria-hidden="true">
                  {String(k + 1).padStart(2, "0")}
                </span>
                <p>{it.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="lv-show__device">
          <div className="lv-show__sticky">
            <IkeaHomeApp activeModule={mod} style={{ "--s": s } as CSSProperties} label="Main home 화면. 왼쪽 설명을 스크롤하면 해당 영역이 강조됩니다." />
          </div>
        </div>
      </div>
    </section>
  );
}

function Rail() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useSectionProgress(ref, 100);
  useEffect(() => {
    const set = () => {
      const t = track.current;
      const el = ref.current;
      if (!t || !el) return;
      el.style.setProperty("--shift", `${Math.max(0, t.scrollWidth - window.innerWidth)}px`);
    };
    set();
    window.addEventListener("resize", set);
    const id = window.setTimeout(set, 600);
    return () => {
      window.removeEventListener("resize", set);
      window.clearTimeout(id);
    };
  }, []);
  return (
    <section ref={ref} className="lv-rail" aria-labelledby="lv-rail-h">
      <div className="lv-rail__sticky">
        <div className="lv-rail__frame">
          <h2 id="lv-rail-h" className="lv-rail__h">
            리디자인한 7개 화면
          </h2>
          <div className="lv-rail__track" ref={track}>
            {screens.map((sc, k) => (
              <figure key={sc.id} className="lv-rail__item" style={{ "--k": k } as CSSProperties}>
                <div className="lv-rail__img">
                  <Image src={sc.src} alt={`${sc.label} 화면`} width={1419} height={2796} sizes="(max-height: 900px) 34vh, 300px" />
                </div>
                <figcaption>
                  <span>{sc.label}</span>
                  <span className="lv-rail__count">
                    {k + 1}/{screens.length}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="lv-rail__bar" aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LiveClient() {
  return (
    <main className="lv">
      <Cover />
      <Showcase />
      <Rail />
      <footer className="lv-foot">
        <p>Prototype 1, Live Device. Cover와 App UI Showcase 범위만 구현했습니다.</p>
        <a href="/proto">프로토타입 비교로 돌아가기</a>
      </footer>
    </main>
  );
}
