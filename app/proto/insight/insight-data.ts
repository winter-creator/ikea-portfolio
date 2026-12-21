/* Section 05 · Insight — content, verbatim from the original Figma (tt3zkJrmZ0zeGWBJvO41gh, frame 49:199 "section 6").
   Read 2026-12-16 with the Plugin API. Text is copied character for character, incl. 「댑스」 (same typo as the User
   Survey heading; the approved 「뎁스」 fix covered that heading only, so it is NOT applied here) and the authored
   line break in item 01. Icons: the three 160×160 image fills (50:284 / 50:312 / 50:340), exported at 2× to
   public/insight/. The original shows UT facts only as printed: 5 participants, 3 problems, P1 / 30대 / 여성,
   "평균 체류 시간이 3분 이상". Nothing else about the UT exists in the original: none is added.

   Item structure in the original: title = the SOLUTION (redesign direction), text = the PROBLEM found in the UT.

   EVIDENCE links (below) are Claude's ANALYSIS for design exploration (2026-12-16, unapproved): each cites an
   existing, already published fact from Desk Research / User Research / User Survey verbatim. The original never
   connects them; the connection is an interpretation and is labelled as such in the prototype. */

export const INDEX = { number: "05", title: "Insight" } as const;
/** 49:201 */
export const HEADING = "UT를 통해 3가지 솔루션을 제시했어요.";
/** 49:202 */
export const BODY = "5명의 인원에게 UT를 진행한 이후 크게 3가지의 문제점을 파악하였고, 이에 대해 3가지 솔루션으로 리디자인을 진행하였습니다.";

export type Ev = { src: "desk" | "ur" | "us"; ref: string; text: string; value?: string };
export type Insight = {
  n: string;
  key: "find" | "explore" | "pay";
  /** solution (original title) */
  title: string;
  /** problem (original text). `lines` = the original's authored line break (item 01 only) */
  problem: string;
  lines?: [string, string];
  icon: string;
  node: string;
  /** analysis: existing facts that point to the same problem (verbatim; value = the printed number) */
  ev: Ev[];
};

export const INSIGHTS: Insight[] = [
  {
    n: "01",
    key: "find",
    title: "카테고리 계층 가시화",
    problem: "카테고리 탭에서 상, 하위 구분과 현재 위치에 대한 인지 부족으로 인한 사용 시간 증가",
    lines: ["카테고리 탭에서 상, 하위 구분과 현재 위치에 ", "대한 인지 부족으로 인한 사용 시간 증가"],
    icon: "/insight/icon-category.png",
    node: "50:278",
    ev: [
      { src: "us", ref: "Q2", text: "카테고리 구분이 잘 되지 않았다.", value: "35%" },
      { src: "us", ref: "Q2", text: "메뉴 구성이 헷갈렸다.", value: "23%" },
      { src: "ur", ref: "VOC 04", text: "제품 카테고리별로 상품을 보는게 숨어있고" },
      { src: "ur", ref: "VOC 06", text: "원하는 제품군으로 들어가기 너무 어렵고 불편함" },
    ],
  },
  {
    n: "02",
    key: "explore",
    title: "탐색 페이지 직관성 향상",
    problem: "특정 상품까지의 탐색 과정 중 직관성 부족으로 인해 원하는 상품까지 불필요한 댑스 발생",
    icon: "/insight/icon-explore.png",
    node: "50:300",
    ev: [
      { src: "us", ref: "Q2", text: "검색 결과가 내가 원하는 것과 맞지 않았다.", value: "29%" },
      { src: "ur", ref: "VOC 05", text: "1번이면 충분한데 3~4번이나 하게 만든다." },
      { src: "desk", ref: "접근성", text: "카탈로그 기반, 제한적인 필터" },
      { src: "desk", ref: "Stage 01", text: "IKEA 사용자의 42%는 ‘오늘의 집’도 함께 사용하고 있어요." },
    ],
  },
  {
    n: "03",
    key: "pay",
    title: "결제 과정 단순화",
    problem: "결제 과정 내 평균 체류 시간이 3분 이상으로 결제 과정 중 반복 입력 및 인지 부족으로 인한 가장 많은 댑스 발생",
    icon: "/insight/icon-checkout.png",
    node: "50:322",
    ev: [
      { src: "us", ref: "Q3", text: "조금 복잡함", value: "45%" },
      { src: "us", ref: "Q4", text: "매장 픽업 / 배송 선택", value: "35%" },
      { src: "us", ref: "Q4", text: "주소 입력", value: "26%" },
      { src: "ur", ref: "VOC 08", text: "주문 배송 및 픽업이 명확하게 안내되지 않음" },
      { src: "ur", ref: "VOC 09", text: "결제가 너무 힘듭니다" },
    ],
  },
];

/** 52:218 / 52:219 — the only UT participant quote in the original */
export const QUOTE = { who: "P1 / 30대 / 여성", text: "“찾는 건 어렵고, 결제는 끝까지 가는게 너무 길어요.”" } as const;
/** D · Typographic: the quote's two clauses as printed (split at the comma) and the insights each clause points to (analysis) */
export const QUOTE_PARTS = [
  { text: "“찾는 건 어렵고,", to: ["01", "02"] },
  { text: "결제는 끝까지 가는게 너무 길어요.”", to: ["03"] },
] as const;

export const SRC: Record<Ev["src"], { n: string; name: string }> = {
  desk: { n: "02", name: "Desk Research" },
  ur: { n: "03", name: "User Research" },
  us: { n: "04", name: "User Survey" },
};

/* ── Toasts (F–J, 2026-12-16): the original's right-hand component "component / toast" (54:1200, five 442×118 glass
   toasts P1–P5; the user confirmed it is a content collection only, no motion intent). Every field verbatim.
   Section 6 itself places only P1 (52:213, centred under the cards): `lead` marks that placement.

   `to` = CANDIDATE solution links, NOT confirmed (the original has no link; asked 2026-12-16, no answer yet).
   Basis = the same words in the toast and in the solution's problem text (no other inference):
     P2 「단계를 너무 많이 거쳐야」 ↔ 02 / 03 「불필요한 댑스 · 가장 많은 댑스 발생」
     P3 「카테고리가 너무 헷갈려서」 ↔ 01 「카테고리 탭에서 … 인지 부족」
     P4 「주소랑 결제 입력하는게 … 복잡한지」 ↔ 03 「결제 과정 중 반복 입력」
     P5 「결제창이 너무 낯설어서 시간이」 ↔ 03 「결제 과정 내 평균 체류 시간 … 인지 부족」
   P1 is the section's lead voice (original placement) and spans both 찾기 and 결제: linked to none. */
export type Toast = { p: string; who: string; text: string; node: string; lead?: true; to: string[] };
export const TOASTS: Toast[] = [
  { p: "P1", who: "P1 / 30대 / 여성", text: "“찾는 건 어렵고, 결제는 끝까지 가는게 너무 길어요.”", node: "52:199", lead: true, to: [] },
  { p: "P2", who: "P2 / 20대 / 남성", text: "“단계를 너무 많이 거쳐야 해서 인내심이 필요한 것 같아요”", node: "52:192", to: ["02", "03"] },
  { p: "P3", who: "P3 / 30대 / 여성", text: "“카테고리가 너무 헷갈려서 원하는 걸 빨리 못 찾겠어요.”", node: "52:185", to: ["01"] },
  { p: "P4", who: "P4 / 30대 / 여성", text: "“주소랑 결제 입력하는게 왜이렇게 복잡한지 모르겠어요.”", node: "52:178", to: ["03"] },
  { p: "P5", who: "P5 / 30대 / 남성", text: "“결제를 하려는데 결제창이 너무 낯설어서 시간이 좀 걸렸네요.”", node: "52:164", to: ["03"] },
];
export const TOAST_LINKS_CONFIRMED = false;
export const LEAD = TOASTS[0];
/** candidate toasts of one solution (primary = first solution it is linked to; a toast linked to two shows primary there) */
export const toastsOf = (n: string) => TOASTS.filter((t) => t.to.includes(n));
/** transparent 3D renders (the same three images, 512×512 source fills of 50:284 / 50:312 / 50:340) */
export const ART: Record<string, string> = { "01": "/insight/3d-category.png", "02": "/insight/3d-explore.png", "03": "/insight/3d-checkout.png" };
