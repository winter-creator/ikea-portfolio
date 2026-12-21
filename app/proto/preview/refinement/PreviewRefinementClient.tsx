"use client";

import { useEffect, useState } from "react";
import { useMedia, useReducedMotion } from "../../_app/hooks";
import { StaticPreview, VariantA, VariantB, VariantC, type PartPh } from "./PreviewVariants";
import { VariantAPlus, type Fx, type Ly } from "./VariantAPlus";
import { VariantCategory, type CatIn, type CatLy, type CatTr } from "../category/VariantCategory";
import { VariantPLP, type PlpDm, type PlpIn, type PlpLy } from "../plp/VariantPLP";
import { VariantPDP, type PdpDm, type PdpGrp, type PdpPq } from "../pdp/VariantPDP";
import { VariantPAY, type PayDm, type PayGrp } from "../pay/VariantPAY";
import { PDP_COPY } from "../preview-data";

/* Section 06 · Preview — Main home comparison page (temporary, NOT adopted, 2026-12-17).
   ?opt=ap|a|b|c · A+ exploration (2026-12-18): &fx=spot|zoom|depth|demo &ly=a|align|rail
   ?opt=cat · Category Page exploration (2026-12-18), after the FINAL Main home (A+ demo + rail):
   &cly=tab|pair &ctr=slide|fade &cin=intro|direct
   ?opt=plp · Product Listing Page exploration (2026-12-18), after the FINAL Main home + CONFIRMED Category (tab · slide ·
   intro): &ply=rail|bleed &pdm=use|guide &pin=tap|push
   ?opt=pdp · Product Detail Page exploration (2026-12-19), after the FINAL Main home + CONFIRMED Category + FINAL PLP
   (rail · guide · push). CONFIRMED 2026-12-19: five stages + guide demo + push (defaults; &grp / &ddm stay readable
   from the URL but are no longer in the panel). &pq=a|b|c|orig = the PDP quote + body (a = recommended, default)
   ?opt=pay · Payment Page exploration (2026-12-19), after the FINAL PDP (five · guide · copy A): &qgrp=five|pair
   &qdm=use|guide|flow (NOT adopted until the user's review)
   &ph=key|lead|orig · Part intro body of Category / PLP (key = round-2 proposal, default) */
type Key = "ap" | "a" | "b" | "c" | "cat" | "plp" | "pdp" | "pay";
const QGRPS: { key: PayGrp; label: string; desc: string }[] = [
  { key: "five", label: "A · 5 Stages (추천)", desc: "Annotation 1개 = Stage 1개(20–24, 5단계). 앞 Part들과 같은 리듬. 20·21·22는 서로 다른 원칙(어포던스·간결성·일관성)이라 묶지 않음." },
  { key: "pair", label: "B · 23+24 Pair", desc: "23(가격: 대비·색)과 24(할인: 브랜드 컬러)는 같은 하단 고정 영역의 가격 정보이고 원본에서 둘 다 폰 아래에 놓임 → 한 Stage에서 함께 활성(4단계, 선 2개)." },
];
const QDMS: { key: PayDm; label: string; desc: string }[] = [
  { key: "use", label: "Use", desc: "앱 사용만 시연: 20 입력 필드 탭 → 포커스 / 21 5개 행을 위에서 아래로 탭 / 22 주소검색·배송 방법 선택·수량 버튼 누름 / 23 주문 요약 금액 → 총 결제금액 버튼 / 24 IKEA Family 행. 입력·전송·결제 없음." },
  { key: "guide", label: "Use + Structure (추천)", desc: "같은 사용 + 구조 표시(한 번에 1개): 20 입력 필드만 100%(나머지 30%) / 21 핵심 정보 5행 순서 1–5 / 22 모든 박스형 컨트롤에 같은 외곽선 / 23 주문 요약·가격 정보만 100% / 24 할인 행만 100%." },
  { key: "flow", label: "Connected", desc: "Guide와 같은 표시를 하나의 결제 흐름으로 이어서: 각 Stage가 자기 구간을 한 번 재생하고 멈춤, 다음 Stage는 이전 끝 상태에서 시작(20 입력 시작 → 21 다음 행 → 22 컨트롤 → 23 가격 확인 → 24 할인). 반복 없음." },
];
const GRPS: { key: PdpGrp; label: string; desc: string }[] = [
  { key: "five", label: "A · 5 Stages", desc: "Annotation 1개 = Stage 1개(15–19, 5단계). 앞 Part들과 같은 리듬. 18·19는 같은 카드를 차례로 설명(카드 → 카드 안 상품)." },
  { key: "pair", label: "B · 18+19 Pair", desc: "원본에서 18(왼쪽)·19(오른쪽)는 같은 악세서리 카드의 같은 높이를 가리킴 → 한 Stage에서 함께 활성(4단계, 선 2개). 정보량은 같고 제스처 1회 감소." },
];
const DDMS: { key: PdpDm; label: string; desc: string }[] = [
  { key: "use", label: "Use", desc: "앱 사용만 시연: 15 페이지가 주요정보 → 제품 설명 → 상품평 → 관련 상품으로 스크롤 / 16 같은 속도로 그룹 사이를 지나감 / 17 사진 후기 3장 차례로 탭 / 18 평면 목록 → 카드로 넘어가는 스크롤 / 19 연관 상품 탭." },
  { key: "guide", label: "Use + Structure", desc: "같은 앱 사용 + 구조 표시(한 번에 1개, 크롬은 가리지 않음): 15 원문이 말하는 순서 1–4 마커(누적) / 16 그룹 사이 간격 6곳을 같은 띠로 / 17 사진 후기만 100%, 나머지 30% / 18 카드 외곽선 / 19 첫 상품만 100%." },
];
const PQS: { key: PdpPq; label: string; desc: string }[] = [
  ...(["a", "b", "c"] as const).map((k) => ({ key: k, label: PDP_COPY[k].name + (k === "a" ? " (추천)" : ""), desc: `관점: ${PDP_COPY[k].angle}. 인용 ${PDP_COPY[k].quote}` })),
  { key: "orig", label: "Figma 원문", desc: "Figma 61:448 / 61:449 그대로 — PLP 문구와 같음(비교용)." },
];
const PHS: { key: PartPh; label: string; desc: string }[] = [
  { key: "key", label: "Key Echo (2차 제안)", desc: "Part별 구성: Category = 결론 문장을 앞으로(lead) + 설명 2문단, PLP = 원문 순서 그대로(서술형) + 마지막 결과 문단 ink. 인용구에 답하는 원문 구절만 ink 600(단어 추가 없음). 크기·간격은 .pva-head CSS 변수." },
  { key: "lead", label: "Lead + Detail (1차)", desc: "1차 제안: 두 Part 모두 결론 문장을 20/700 lead로 올리고 나머지 문단 16/500 #555." },
  { key: "orig", label: "원문", desc: "Figma 본문 그대로(16/500/1.6 #333)." },
];
const PLYS: { key: PlpLy; label: string; desc: string }[] = [
  { key: "rail", label: "A · Device Only", desc: "확정 Main home·Category와 같은 기기 1대. 가로 목록(하위 카테고리·베스트셀러)은 실제 폰처럼 화면 안에서 잘림. 시선 흐름·정보량이 앞 Part와 동일." },
  { key: "bleed", label: "B · List Bleed", desc: "원본 Figma 표현(60:222 · 60:425가 폰 밖으로 이어짐)을 Live로: 두 가로 목록이 기기 오른쪽 밖으로 30%로 이어지고 실제 스크롤을 그대로 따라감. 목록 구조와 카드 시퀀스 반복이 화면 밖까지 보임." },
];
const PDMS: { key: PlpDm; label: string; desc: string }[] = [
  { key: "use", label: "Use", desc: "앱 사용만 시연: 12 하위 카테고리 스와이프 / 13 베스트셀러 카드 스와이프 / 14 카드 1개 = 탭 단위(탭 → 넘김 → 탭). 구조 표시 없음." },
  { key: "guide", label: "Use + Structure", desc: "12는 Use와 같음. 구조에 대한 설명(13·14)은 앱 안에 구조를 드러냄: 13 이름·상세·가격 3줄 가이드(고정)를 카드가 차례로 통과 / 14 첫 카드의 읽기 순서 이미지 → 가격 → 상세(누적), 나머지 30%." },
];
const PINS: { key: PlpIn; label: string; desc: string }[] = [
  { key: "tap", label: "Tap-through", desc: "Category 03 → (제스처 1회, 1200ms) PLP 소개. 이동 시작에 Category 기기가 침대/매트리스를 열고 「침대」를 탭(실제 경로), PLP 기기는 이미 침대 목록으로 도착." },
  { key: "push", label: "Tap + Push", desc: "Tap-through와 같고, 도착하는 PLP 기기 안에서 화면 전환이 보임: 같은 1200ms 이동에 맞춰 PLP 페이지가 Category 화면 위로 밀려 들어옴(스크롤 연동, 추가 시간 없음)." },
];
const CLYS: { key: CatLy; label: string; desc: string }[] = [
  { key: "tab", label: "A · In-app Tab", desc: "기기 1대. 원본의 두 화면은 같은 카테고리 화면의 ‘제품 / 공간별 쇼핑’ 탭이므로, 01 → 02 단계 전환 때 앱 안에서 탭이 바뀜(밑줄 이동 + 콘텐츠 전환). Main home과 같은 단일 기기 시선 흐름." },
  { key: "pair", label: "B · Device Pair", desc: "원본 배치(기기 2대: 제품 · 공간별 쇼핑). 설명 중인 기기가 앞으로, 다른 기기는 뒤(0.86배 · 45%)에서 대기. 01 → 02에서 두 기기가 자리를 바꾸고(760ms Sine) 연결선이 함께 이동." },
];
const CTRS: { key: CatTr; label: string; desc: string }[] = [
  { key: "slide", label: "Slide", desc: "탭 콘텐츠가 밑줄과 함께 가로로 넘어감(760ms Sine = 단계 tween). 탭이 ‘옆 화면’이라는 공간 관계가 보임." },
  { key: "fade", label: "Fade", desc: "탭 콘텐츠 crossfade + 8px 상승(360ms), 밑줄 420ms. 더 조용한 전환." },
];
const CINS: { key: CatIn; label: string; desc: string }[] = [
  { key: "intro", label: "Intro stage", desc: "Main home 08 → (제스처 1회) Category 소개(Part 이름·인용·본문, 기기는 카테고리 첫 화면) → (1회) 01. Main home과 같은 구조." },
  { key: "direct", label: "Direct", desc: "Main home 08 → (제스처 1회) 바로 01. 소개 단계 없음, Part 본문은 상단 고정 영역(인용 아래)에 함께 표시." },
];
const FXS: { key: Fx; label: string; desc: string }[] = [
  { key: "spot", label: "Spotlight", desc: "화면을 #111 40%로 어둡게 하고 설명 대상만 부드러운 가장자리의 창으로 남김. 창은 기기 스크롤·캐러셀을 따라가고 다음 대상으로 미끄러지듯 이동(감쇠 추적, overshoot 없음)." },
  { key: "zoom", label: "Local Zoom", desc: "베젤은 고정, 화면 내용만 설명 대상을 중심으로 1.08–1.32배 확대(대상 크기에 맞춤). 대상은 제자리, 주변이 밖으로 밀려남." },
  { key: "depth", label: "Depth Focus", desc: "설명 모듈 외 모든 모듈·상하단 크롬이 blur 2.5px + 35%로 물러남. 오버레이 없음." },
  { key: "demo", label: "Live Demo", desc: "오버레이 없이 앱이 기능을 직접 시연 + 터치 마커. 01 히어로 push-in·탭 / 02 Thumb Zone 호 + 히어로 CTA 화살표 탭 / 03–05 캐러셀 스와이프 / 06–07 카드 덱 스와이프 / 08 자동 스크롤(앱 자체)." },
];
const LYS: { key: Ly; label: string; desc: string }[] = [
  { key: "a", label: "A 그대로", desc: "왼쪽 설명 열 스크롤 + 오른쪽 sticky 기기(기존 A)." },
  { key: "align", label: "Aligned Steps", desc: "활성 설명이 화면 중앙 읽기선에 고정되고, 기기가 해당 UI를 같은 높이로 스크롤 → 연결선이 수평 직선 하나(꺾임 없음). 02 탭바(고정 UI)·01 히어로(스크롤 한계)는 예외." },
  { key: "rail", label: "Sticky Context", desc: "Part 소개 이후 열이 멈춤. Part 이름·인용이 위에 유지되고 8개 설명 전체가 한 목록으로 보임(활성 100% / 나머지 30%). 페이지 스크롤은 단계만 진행." },
];
const OPTS: { key: Key; label: string; desc: string; motion: string }[] = [
  {
    key: "pay",
    label: "Payment Page · 탐색 (2026-12-19)",
    desc: "FINAL PDP(Five-stage + Guide + 문구 A) 다음에 Payment. 원본 = Figma 69:744 Payment design(preview)(1169 전체 페이지, 2026-12-19 정정) + Annotation 20–24. 결정: Five-stage + Guide, BNB 없음. 시연 전용: 입력값은 기기 안에만, 전송·결제 없음.",
    motion: "공통 스펙 그대로: 제스처 1회 = 1 Stage 1200ms Sine, 선·기기 동시 도착 후 데모, 직접 조작 시 정지 → 3초 후 재개. 원본에 탭바가 없어 BNB 미표시(하단 결제 영역이 대체). 기기 안 페이지 스크롤(1169, 20–22는 위, 23–24는 끝). 수량 변경 → 제품·합계 갱신, 비대면 배송 체크. PDP 19 → Payment 한 번의 1200ms 이동(시작 시 PDP 기기가 구매하기 탭, Payment 화면이 PDP 화면 위로 Push).",
  },
  {
    key: "pdp",
    label: "Product Detail Page · 탐색 (2026-12-19)",
    desc: "확정 Main home → Category → PLP 다음에 PDP. 구성 확정(2026-12-19): Five-stage(15–19) + Guide 데모 + PLP → PDP Push. 원본 To-Be(61:1343 폰 + 61:1606 전체 페이지). 신규 인용구·본문 3안 비교(pq).",
    motion: "공통 스펙 그대로: BNB 아이콘만(카테고리 활성, To-Be 위치), 제스처 1회 = 1 Stage 1200ms Sine, 선·기기 동시 도착 후 데모, 직접 조작 시 정지 → 3초 후 재개, 기기 안 세로 스크롤. PLP 14 → PDP 한 번의 1200ms 이동(시작 시 PLP 기기가 SLATTUM 카드 탭, PDP 페이지가 PLP 화면 위로 Push).",
  },
  {
    key: "plp",
    label: "Product Listing Page · 탐색 (2026-12-18)",
    desc: "확정 Main home → 확정 Category(탭·슬라이드·소개) 다음에 PLP. 원본 To-Be 화면(60:193)과 Annotation 12–14를 Live Device로. 레이아웃 2종 × 데모 2종 × Part 연결 2종.",
    motion: "공통 스펙: BNB 아이콘만(카테고리 활성), 제스처 1회 = 1 Stage 1200ms Sine, 선·기기 동시 도착 후 데모 즉시 시작, 직접 조작 시 데모 정지 → 3초 후 현재 위치에서 재개. Category 03 → PLP는 한 번의 1200ms 이동.",
  },
  {
    key: "cat",
    label: "Category Page · 탐색 (2026-12-18)",
    desc: "확정 Main home(A+ Live Demo + Sticky Context) 다음에 Category Page. 원본 두 화면(제품 · 공간별 쇼핑)과 Annotation 3개(09–11)를 Live Device로. 배치 2종 × 탭 전환 2종 × Part 연결 2종.",
    motion: "공통 스펙 P1–P3: BNB 아이콘만, 제스처 1회 = 1 Stage 1200ms Sine, 선·기기 동시 도착 후 데모 시작. Main home 08 → Category는 한 번의 1200ms 이동(시작 시 Main home 기기가 BNB 카테고리 탭).",
  },
  {
    key: "ap",
    label: "A+ · 탐색 (2026-12-18)",
    desc: "A 기반. 앱의 파란 테두리(is-spot) 제거. 시선 유도 4종 × 레이아웃 3종 조합.",
    motion: "네이티브 스크롤(A와 동일). 블록당 52svh(Aligned 64svh). 기기 내부 스크롤 Sine 760ms.",
  },
  {
    key: "a",
    label: "A · Refined Steps",
    desc: "P01 구조 유지(왼쪽 설명 열 + 오른쪽 sticky Live Device)를 확정 섹션 문법(Index·Heading·Body, 축 −56/+28, 활성 100% / 비활성 30%)으로 정리. 8개 설명을 모듈 단위 6블록으로 묶고, 활성 설명에서 앱 UI로 연결선.",
    motion: "네이티브 스크롤. 블록당 52svh. 기기 내부 스크롤 Sine 760ms.",
  },
  {
    key: "b",
    label: "B · Callout Stage",
    desc: "원본 Figma 구성(기기 중앙, 설명은 원본 좌/우 위치, 해당 UI까지 연결선)을 Insight와 같은 Stage로. Stage 0 = Part 소개(제목만), 이후 모듈당 1 Stage(6). 상단에 Part 이름·인용·번호(03–04 / 24).",
    motion: "새 제스처 1회 = 1 Stage, 1200ms Sine(Insight 규칙). 설명 퇴장 0–160 → 기기 등장/내부 스크롤 160–920 → 설명 등장 880 + 140·j.",
  },
  {
    key: "c",
    label: "C · Content-linked",
    desc: "페이지 스크롤이 기기 내부 스크롤을 그대로 구동(화면상 1:1). 모든 설명이 해당 UI 옆 좌/우에 고정되어 함께 지나감(원본 긴 캡처를 Live로). 화면 읽기선의 모듈이 활성 100%, 화면 안 다른 설명은 30%.",
    motion: "연속 네이티브 스크롤, Stage·자동 이동 없음. 소개는 위로 지나감.",
  },
];

function Group<T extends string>({ name, items, cur, pick }: { name: string; items: { key: T; label: string }[]; cur: T; pick: (k: T) => void }) {
  return (
    <>
      <p className="usr-panel__cur" style={{ marginTop: 10 }}>
        {name}
      </p>
      <div className="usr-panel__list" role="group" aria-label={name}>
        {items.map((x) => (
          <button key={x.key} type="button" aria-pressed={cur === x.key} onClick={() => pick(x.key)}>
            {x.label}
          </button>
        ))}
      </div>
    </>
  );
}

type Cat = { cly: CatLy; ctr: CatTr; cin: CatIn };
type Plp = { ply: PlpLy; pdm: PlpDm; pin: PlpIn };
type Pdp = { grp: PdpGrp; ddm: PdpDm; pq: PdpPq };
type Pay = { qgrp: PayGrp; qdm: PayDm };
type Param = "fx" | "ly" | "ph" | keyof Cat | keyof Plp | keyof Pdp | keyof Pay;
type PanelProps = { opt: Key; choose: (k: Key) => void; fx: Fx; ly: Ly; cat: Cat; plp: Plp; pdp: Pdp; pay: Pay; ph: PartPh; setParam: (k: Param, v: string) => void };

function Panel({ opt, choose, fx, ly, cat, plp, pdp, pay, ph, setParam }: PanelProps) {
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <button type="button" className="usr-panel__show" onClick={() => setOpen(true)}>
        시안 비교 열기
      </button>
    );
  const o = OPTS.find((x) => x.key === opt)!;
  return (
    <aside className="usr-panel" aria-label="Preview 시안 비교">
      <div className="usr-panel__head">
        <p className="usr-panel__title">Preview · {opt === "pay" ? "Payment Page" : opt === "pdp" ? "Product Detail Page" : opt === "plp" ? "Product Listing Page" : opt === "cat" ? "Category Page" : "Main home"} 시안 비교 (임시)</p>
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
      {opt === "pay" && (
        <>
          <Group name="Stage 구성 (qgrp)" items={QGRPS} cur={pay.qgrp} pick={(k) => setParam("qgrp", k)} />
          <p className="usr-panel__desc">{QGRPS.find((x) => x.key === pay.qgrp)!.desc}</p>
          <Group name="Live Demo (qdm)" items={QDMS} cur={pay.qdm} pick={(k) => setParam("qdm", k)} />
          <p className="usr-panel__desc">{QDMS.find((x) => x.key === pay.qdm)!.desc}</p>
        </>
      )}
      {opt === "pdp" && (
        <>
          <Group name="PDP 인용구 · 본문 (pq)" items={PQS} cur={pdp.pq} pick={(k) => setParam("pq", k)} />
          <p className="usr-panel__desc">{PQS.find((x) => x.key === pdp.pq)!.desc}</p>
        </>
      )}
      {(opt === "cat" || opt === "plp") && (
        <>
          <Group name="Stage 01 본문 (ph · Category·PLP)" items={PHS} cur={ph} pick={(k) => setParam("ph", k)} />
          <p className="usr-panel__desc">{PHS.find((x) => x.key === ph)!.desc}</p>
        </>
      )}
      {opt === "plp" && (
        <>
          <Group name="레이아웃 (ply)" items={PLYS} cur={plp.ply} pick={(k) => setParam("ply", k)} />
          <p className="usr-panel__desc">{PLYS.find((x) => x.key === plp.ply)!.desc}</p>
          <Group name="Live Demo (pdm)" items={PDMS} cur={plp.pdm} pick={(k) => setParam("pdm", k)} />
          <p className="usr-panel__desc">{PDMS.find((x) => x.key === plp.pdm)!.desc}</p>
          <Group name="Category → PLP 연결 (pin)" items={PINS} cur={plp.pin} pick={(k) => setParam("pin", k)} />
          <p className="usr-panel__desc">{PINS.find((x) => x.key === plp.pin)!.desc}</p>
        </>
      )}
      {opt === "cat" && (
        <>
          <Group name="두 화면 배치 (cly)" items={CLYS} cur={cat.cly} pick={(k) => setParam("cly", k)} />
          <p className="usr-panel__desc">{CLYS.find((x) => x.key === cat.cly)!.desc}</p>
          {cat.cly === "tab" && (
            <>
              <Group name="탭 전환 연출 (ctr)" items={CTRS} cur={cat.ctr} pick={(k) => setParam("ctr", k)} />
              <p className="usr-panel__desc">{CTRS.find((x) => x.key === cat.ctr)!.desc}</p>
            </>
          )}
          <Group name="Part 연결 (cin)" items={CINS} cur={cat.cin} pick={(k) => setParam("cin", k)} />
          <p className="usr-panel__desc">{CINS.find((x) => x.key === cat.cin)!.desc}</p>
        </>
      )}
      {opt === "ap" && (
        <>
          <Group name="시선 유도 (fx)" items={FXS} cur={fx} pick={(k) => setParam("fx", k)} />
          <p className="usr-panel__desc">{FXS.find((x) => x.key === fx)!.desc}</p>
          <Group name="레이아웃 (ly)" items={LYS} cur={ly} pick={(k) => setParam("ly", k)} />
          <p className="usr-panel__desc">{LYS.find((x) => x.key === ly)!.desc}</p>
        </>
      )}
    </aside>
  );
}

export default function PreviewRefinementClient() {
  const [opt, setOpt] = useState<Key>("ap");
  const [fx, setFx] = useState<Fx>("spot");
  const [ly, setLy] = useState<Ly>("align");
  const [cat, setCat] = useState<Cat>({ cly: "tab", ctr: "slide", cin: "intro" });
  const [plp, setPlp] = useState<Plp>({ ply: "rail", pdm: "guide", pin: "push" }); // = the confirmed PLP (2026-12-19)
  // review switch (2026-12-19): ph = Part intro body (lead = the current proposal / orig = the verbatim body)
  const [ph, setPh] = useState<PartPh>("key");
  const [pdp, setPdp] = useState<Pdp>({ grp: "five", ddm: "guide", pq: "a" }); // = the confirmed PDP (2026-12-19) + recommended copy
  const [pay, setPay] = useState<Pay>({ qgrp: "five", qdm: "guide" }); // Payment exploration: recommended defaults
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const o = q.get("opt");
    const f = q.get("fx");
    const l = q.get("ly");
    const id = requestAnimationFrame(() => {
      if (o === "ap" || o === "a" || o === "b" || o === "c" || o === "cat" || o === "plp" || o === "pdp" || o === "pay") setOpt(o);
      const qg = q.get("qgrp"), qd = q.get("qdm");
      setPay((p) => ({
        qgrp: QGRPS.some((x) => x.key === qg) ? (qg as PayGrp) : p.qgrp,
        qdm: QDMS.some((x) => x.key === qd) ? (qd as PayDm) : p.qdm,
      }));
      const gr = q.get("grp"), dd = q.get("ddm"), pq = q.get("pq");
      setPdp((p) => ({
        grp: GRPS.some((x) => x.key === gr) ? (gr as PdpGrp) : p.grp,
        ddm: DDMS.some((x) => x.key === dd) ? (dd as PdpDm) : p.ddm,
        pq: PQS.some((x) => x.key === pq) ? (pq as PdpPq) : p.pq,
      }));
      const pl = q.get("ply"), pd = q.get("pdm"), pi = q.get("pin");
      setPlp((p) => ({
        ply: PLYS.some((x) => x.key === pl) ? (pl as PlpLy) : p.ply,
        pdm: PDMS.some((x) => x.key === pd) ? (pd as PlpDm) : p.pdm,
        pin: PINS.some((x) => x.key === pi) ? (pi as PlpIn) : p.pin,
      }));
      const cl = q.get("cly"), ct = q.get("ctr"), ci = q.get("cin");
      setCat((p) => ({
        cly: CLYS.some((x) => x.key === cl) ? (cl as CatLy) : p.cly,
        ctr: CTRS.some((x) => x.key === ct) ? (ct as CatTr) : p.ctr,
        cin: CINS.some((x) => x.key === ci) ? (ci as CatIn) : p.cin,
      }));
      if (FXS.some((x) => x.key === f)) setFx(f as Fx);
      if (LYS.some((x) => x.key === l)) setLy(l as Ly);
      const p0 = q.get("ph");
      if (PHS.some((x) => x.key === p0)) setPh(p0 as PartPh);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  const choose = (k: Key) => {
    const u = new URL(window.location.href);
    u.searchParams.set("opt", k);
    window.history.replaceState(null, "", u);
    setOpt(k);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const setParam = (k: Param, v: string) => {
    const u = new URL(window.location.href);
    u.searchParams.set(k, v);
    window.history.replaceState(null, "", u);
    if (k === "ph") return setPh(v as PartPh); // scroll kept
    if (k === "qgrp" || k === "qdm") {
      setPay((p) => ({ ...p, [k]: v }));
      return;
    }
    if (k === "grp" || k === "ddm" || k === "pq") {
      setPdp((p) => ({ ...p, [k]: v }));
      return;
    }
    if (k === "ply" || k === "pdm" || k === "pin") {
      setPlp((p) => ({ ...p, [k]: v }));
      return; // scroll kept: compare on the same step
    }
    if (k === "cly" || k === "ctr" || k === "cin") {
      setCat((p) => ({ ...p, [k]: v }));
      return; // scroll kept: compare on the same step
    }
    if (k === "fx") setFx(v as Fx); // scroll kept: compare effects on the same step
    else {
      setLy(v as Ly);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };
  return (
    <div className="hy">
      <div className="pvx-gap">Insight (이전 섹션) 끝</div>
      {opt === "pay" ? (
        <div data-pvr key={`pay-${still}-${pay.qgrp}-${pay.qdm}`}>
          {still ? <StaticPreview /> : <VariantAPlus fx="demo" ly="rail" />}
          <VariantCategory ly="tab" tr="slide" entry="intro" ph={ph} />
          <VariantPLP ly="rail" dm="guide" pin="push" ph={ph} />
          <VariantPDP grp="five" dm="guide" pq="a" />
          <VariantPAY grp={pay.qgrp} dm={pay.qdm} />
        </div>
      ) : opt === "pdp" ? (
        <div data-pvr key={`pdp-${still}-${pdp.grp}-${pdp.ddm}`}>
          {still ? <StaticPreview /> : <VariantAPlus fx="demo" ly="rail" />}
          <VariantCategory ly="tab" tr="slide" entry="intro" ph={ph} />
          <VariantPLP ly="rail" dm="guide" pin="push" ph={ph} />
          <VariantPDP grp={pdp.grp} dm={pdp.ddm} pq={pdp.pq} />
        </div>
      ) : opt === "plp" ? (
        <div data-pvr key={`plp-${still}-${plp.ply}-${plp.pdm}-${plp.pin}`}>
          {still ? <StaticPreview /> : <VariantAPlus fx="demo" ly="rail" />}
          <VariantCategory ly="tab" tr="slide" entry="intro" ph={ph} />
          <VariantPLP ly={plp.ply} dm={plp.pdm} pin={plp.pin} ph={ph} />
        </div>
      ) : opt === "cat" ? (
        <div data-pvr key={`cat-${still}-${cat.cly}-${cat.ctr}-${cat.cin}`}>
          {still ? <StaticPreview /> : <VariantAPlus fx="demo" ly="rail" />}
          <VariantCategory ly={cat.cly} tr={cat.ctr} entry={cat.cin} ph={ph} />
        </div>
      ) : (
        <div data-pvr key={`${opt}-${still}-${opt === "ap" ? `${fx}-${ly}` : ""}`}>
          {still ? <StaticPreview /> : opt === "ap" ? <VariantAPlus fx={fx} ly={ly} /> : opt === "a" ? <VariantA /> : opt === "b" ? <VariantB still={still} /> : <VariantC />}
        </div>
      )}
      <div className="pvx-gap">{opt === "pay" ? "06 Preview 끝 (전체 통합은 Payment 승인 후)" : opt === "pdp" ? "Payment (다음 Part, PDP 승인 후)" : opt === "plp" ? "PDP (다음 Part, 승인 후 확장)" : opt === "cat" ? "PLP (다음 Part, 승인 후 확장)" : "Category Page (다음 Part, 승인 후 확장)"}</div>
      <Panel opt={opt} choose={choose} fx={fx} ly={ly} cat={cat} plp={plp} pdp={pdp} pay={pay} ph={ph} setParam={setParam} />
    </div>
  );
}
