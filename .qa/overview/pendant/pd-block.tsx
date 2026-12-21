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

