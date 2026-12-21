/* Section 04 · User Survey — content, verbatim from the original Figma (tt3zkJrmZ0zeGWBJvO41gh, frame 39:1004).
   Text is copied character for character (incl. "댑스", "매우쉽다", "매우어렵다", the "Q." prefix).
   Numbers: only the values printed in the original are stated (`stated`). The vertical charts print one value each;
   their other bars are reproduced from the original bar geometry (`px`) — never as numbers. The vertical axes
   (0–12, 0–14) carry no unit in the original. Group names ("상품 탐색", "구매 과정") are taken from the body sentence;
   the original has no group labels. */

export const INDEX = { number: "04", title: "User Survey" };
export const HEADING = "설문조사를 통해 불필요한 댑스, 복잡한 인터페이스의 문제점을 파악했어요.";
/** original line break kept between the two lines (39:1007) */
export const BODY = ["IKEA App을 한번이라도 사용한 적이 있는 사용자 31명을 대상으로 설문 조사를 진행한 결과, ", "상품 탐색 과정과 구매 과정 모두 기능을 사용하는데에 있어 불편함을 겪고 있음을 알 수 있었습니다."] as const;

export type ScaleQ = {
  kind: "scale";
  id: "q1" | "q3";
  q: string;
  /** y-axis tick labels as printed (no unit in the original) */
  ticks: number[];
  /** original px from the bar baseline to the top tick (Q1: 897 → 687 = 210; Q3: 906 → 694 = 212) */
  axisPx: number;
  /** original column width (Figma auto-layout child width) */
  colW: number;
  options: { label: string; px: number; stated?: string }[];
  /** index of the highlighted (blue) bar = the only one with a printed value */
  key: number;
};
export type RankQ = {
  kind: "rank";
  id: "q2" | "q4";
  q: string;
  options: { label: string; pct: number; stated: string; px: number; color: string }[];
};
export type Q = ScaleQ | RankQ;

export const Q1: ScaleQ = {
  kind: "scale",
  id: "q1",
  q: "원하는 물건이나 기능을 찾기 쉬웠나요?",
  ticks: [12, 10, 8, 6, 4, 2, 0],
  axisPx: 210,
  colW: 70,
  options: [
    { label: "매우쉽다", px: 36 },
    { label: "쉽다", px: 106 },
    { label: "보통이다", px: 190, stated: "35%" },
    { label: "어렵다", px: 141 },
    { label: "매우어렵다", px: 71 },
  ],
  key: 2,
};
export const Q2: RankQ = {
  kind: "rank",
  id: "q2",
  q: "가장 힘들었던 점은 무엇이었나요?",
  options: [
    { label: "카테고리 구분이 잘 되지 않았다.", pct: 35, stated: "35%", px: 329, color: "#0058a3" },
    { label: "검색 결과가 내가 원하는 것과 맞지 않았다.", pct: 29, stated: "29%", px: 269, color: "#4c81ae" },
    { label: "메뉴 구성이 헷갈렸다.", pct: 23, stated: "23%", px: 211, color: "#708aa1" },
    { label: "기타", pct: 13, stated: "13%", px: 123, color: "#b9c1d0" },
  ],
};
export const Q3: ScaleQ = {
  kind: "scale",
  id: "q3",
  q: "구매 과정은 어떠셨나요?",
  ticks: [14, 12, 10, 8, 6, 4, 2, 0],
  axisPx: 212,
  colW: 85,
  options: [
    { label: "간단하다", px: 19 },
    { label: "적당하다", px: 100 },
    { label: "조금 복잡함", px: 208, stated: "45%" },
    { label: "매우 복잡함", px: 132 },
  ],
  key: 2,
};
export const Q4: RankQ = {
  kind: "rank",
  id: "q4",
  q: "가장 불편했던 단계는 무엇이었나요?",
  options: [
    { label: "매장 픽업 / 배송 선택", pct: 35, stated: "35%", px: 329, color: "#0058a3" },
    { label: "주소 입력", pct: 26, stated: "26%", px: 240, color: "#4c81ae" },
    { label: "결제 방법 선택", pct: 23, stated: "23%", px: 211, color: "#708aa1" },
    { label: "장바구니 확인", pct: 10, stated: "10%", px: 106, color: "#b9c1d0" },
    { label: "기타", pct: 6, stated: "6%", px: 57, color: "#c9cbcf" },
  ],
};

export const GROUPS = [
  { n: "01", name: "상품 탐색", qs: [Q1, Q2] as const },
  { n: "02", name: "구매 과정", qs: [Q3, Q4] as const },
] as const;
/** Q number shown in the new variants (the original prints "Q." only) */
export const QN: Record<Q["id"], string> = { q1: "Q1", q2: "Q2", q3: "Q3", q4: "Q4" };
/** user-approved correction 2026-12-14 ("댑스" → "뎁스"), used by the new variants (A+, A++) only; Original and A–D keep
 *  the verbatim HEADING */
export const HEADING_FIX = "설문조사를 통해 불필요한 뎁스, 복잡한 인터페이스의 문제점을 파악했어요.";
