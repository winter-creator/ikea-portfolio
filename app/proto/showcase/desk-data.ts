/* Section 04 · Desk Research — content, verbatim from the original portfolio Figma (tt3zkJrmZ0zeGWBJvO41gh,
   "section 03" 30:2514, read 2026-12-12). Nothing here is reworded; ambiguous items are reported, not resolved.
   - Index title is "Desk Rearch" in the original (typo). The corrected spelling is only a panel preview (TITLE_FIXED).
   - Comparison table: original emphasis kept: segments with strong = true are #222 in Figma, the rest #6e6e6e.
   - Cross-use matrix: 4 × 4, logos on both axes, only 4 cells carry values; the rest (JAJU row / column included)
     are blank in the original. The axes are unlabelled there. Row = base app's users, column = app also used is the
     only reading that matches the heading (IKEA row × 오늘의집 column = 42.0%); it is marked as an assumption. */

export const INDEX = { number: "02", title: "Desk Rearch" } as const;
export const TITLE_FIXED = "Desk Research";

export const HEADING = "IKEA 사용자의 42%는 ‘오늘의 집’도 함께 사용하고 있어요.";
/** body as authored: 3 lines, one paragraph (line 2 ends with "구매, ") */
export const BODY = [
  "IKEA App 사용자 중 ‘오늘의 집’이 42%로 절반 가까이 ‘오늘의 집’을 함께 사용하는데요.",
  "이에 따라 ‘오늘의 집’과 ‘IKEA’의 차이를 두고 분석을 진행한 결과, ‘IKEA’는 자사 제품 탐색 및 구매, ",
  "‘오늘의 집’은 UGC를 통한 인테리어 정보 공유 및 이를 통한 구매 연계가 이루어짐을 확인할 수 있었습니다.",
] as const;
/** the same paragraph as two sentences (line 2 + 3 form one sentence; only the authored line break is removed) */
export const BODY_SENTENCES = [BODY[0], `${BODY[1]}${BODY[2]}`] as const;

export type AppKey = "ikea" | "ohou" | "hanssem" | "jaju";
export const APPS: { key: AppKey; name: string; logo: string; w: number; h: number; tile?: boolean }[] = [
  { key: "ikea", name: "IKEA", logo: "/desk-research/logo-ikea-icon.png", w: 112, h: 111 },
  { key: "ohou", name: "오늘의집", logo: "/desk-research/logo-ohou-icon.png", w: 274, h: 273 },
  { key: "hanssem", name: "한샘몰", logo: "/desk-research/logo-hanssem.png", w: 225, h: 225, tile: true },
  { key: "jaju", name: "JAJU", logo: "/desk-research/logo-jaju.png", w: 225, h: 225, tile: true },
];
export const app = (k: AppKey) => APPS.find((a) => a.key === k)!;

export type Seg = readonly [text: string, strong: boolean];
export const COMPARE: { label: string; ikea: Seg[]; ohou: Seg[] }[] = [
  { label: "UI 구조", ikea: [["단순, 브랜드 중심", false]], ohou: [["피드형, 커뮤니티 중심", false]] },
  { label: "주요 목적", ikea: [["IKEA 제품 탐색 & 구매", true]], ohou: [["인테리어 정보 탐색 & 후기 공유", true], [" & 제품 구매", false]] },
  { label: "접근성", ikea: [["카탈로그 기반, 제한적인 필터", true]], ohou: [["커뮤니티 기반 검색, ", false], ["다양한 필터", true]] },
  { label: "콘텐츠", ikea: [["자사 제품 정보, 이벤트, AR(가상 현실 배치)", false]], ohou: [["후기, 노하우, 커뮤니티 + 다양한 브랜드 쇼핑", false]] },
  { label: "체류 유도 요소", ikea: [["없음", false]], ohou: [["풍부한 UGC, 커뮤니티 기능", false]] },
];

/** matrix cells that carry a value in the original: `${row}>${col}`; text exactly as authored */
export const CROSS: Record<string, { text: string; v: number; strong?: boolean }> = {
  "ikea>ohou": { text: "42.0%", v: 42.0, strong: true },
  "ikea>hanssem": { text: "5.3%", v: 5.3 },
  "ohou>ikea": { text: "3.2%", v: 3.2 },
  "hanssem>ikea": { text: "5.4%", v: 5.4 },
};
/** axis reading used by the redesigned variants (assumption, see header) */
export const AXIS_NOTE = "행: 기준 앱 사용자 · 열: 함께 사용하는 앱 (헤드라인의 42% 기준 해석)";
