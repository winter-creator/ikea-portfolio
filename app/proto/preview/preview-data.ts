import type { ModuleId } from "../_app/data";

/* Section 06 · Preview — content (original Figma section 7 "06 Preview" 54:933, read 2026-12-17; text verbatim).
   Main home only for now (the other 4 parts follow after the user approves a direction). */

export const PV_INDEX = { number: "06", title: "Preview" } as const;

export type Note = {
  id: string;
  n: number; // 1-based number within the whole section (24 in total)
  text: string;
  side: "L" | "R"; // side in the original Figma
  mod: ModuleId; // module highlighted in the live device
  anchor: string; // selector inside the device (.ika) the callout points at
};

export type Beat = { mod: ModuleId; notes: Note[] };

export type Part = { id: string; title: string; quote: string; body: string; notes: Note[]; intro2?: Intro2 };

/* Part intro body = Lead + Detail (proposal 2026-12-19, awaiting the user's review; ?ph=orig shows the verbatim body).
   lead   = the part's key message (problem solved + how), read first. It is the body's own concluding sentence moved
            to the top; only the connective that pointed back is changed (Before/After in latest-result.md).
   detail = the remaining sentences, verbatim and in their original order, one paragraph per unit of meaning.
   `body` stays the verbatim source; nothing of it is dropped. */
export type Intro = { lead: string; detail: string[] };
/* Part intro body v2 = Key Echo (proposal 2026-12-19 round 2, the default; ?ph=lead = the round-1 Lead + Detail,
   ?ph=orig = the verbatim body). Composition is decided per part (the user's rule): each paragraph has a role, and
   the phrases that answer the part's quote ("keys", the original's own words) are set in ink, so the body is read
   as the answer to the heading above it. No word is added; only Category moves its conclusion first (as round 1). */
export type IntroRole = "lead" | "text" | "close";
export type Intro2 = { paras: { t: string; role: IntroRole }[]; keys: string[] };

export const MAIN_HOME: Part = {
  id: "home",
  title: "Main home",
  quote: "“무엇을 보고 무엇을 할지”",
  body: "컨텐츠 중심의 미니멀 구조 위에 명확한 위계 구조와 강한 대비로 구분감을 주고 일관성 있는 정렬 및 여백, 그리고 분명한 어포던스를 조합하였습니다. 이를 통해 앞서 파악한 직관성 부족이란 문제를 해결해보았습니다.",
  /* Title → Sub Title → Body (common hierarchy of the PDP intro, applied to every part, user 2026-12-19): the
     concluding sentence becomes the Sub Title (lead), the rest stays the body. Only the connective that pointed back
     is dropped — Before: 「이를 통해 앞서 파악한 …」 → After: 「앞서 파악한 …」. No word added. */
  intro2: {
    paras: [
      { t: "앞서 파악한 직관성 부족이란 문제를 해결해보았습니다.", role: "lead" },
      { t: "컨텐츠 중심의 미니멀 구조 위에 명확한 위계 구조와 강한 대비로 구분감을 주고 일관성 있는 정렬 및 여백, 그리고 분명한 어포던스를 조합하였습니다.", role: "text" },
    ],
    keys: [],
  },
  notes: [
    { id: "h1", n: 1, side: "L", mod: "hero", anchor: "[data-mod=hero] .ika-hero__card", text: "과도한 버튼이나 텍스트를 줄여 히어로 이미지에 집중되도록 하였고, 이를 통해 사용자의 호기심 자극을 유도하였습니다." },
    { id: "h2", n: 2, side: "R", mod: "tabbar", anchor: ".ika-tabbar", text: "Thumb Zone에 맞춰 닿기 쉬운 영역에 CTA버튼을 배치함과 동시에 필요한 액션을 줄여 인지 부하를 낮추었습니다." },
    { id: "h3", n: 3, side: "L", mod: "new", anchor: "[data-mod=new] .ika-coll__head", text: "게슈탈트(근접성/유사성)에 의거해 유사한 테마를 하나의 콘텐츠 섹션으로 그룹핑하였습니다." },
    { id: "h4", n: 4, side: "L", mod: "new", anchor: "[data-mod=new] .ika-coll__list", text: "상품 정보에 불필요한 정보 및 장식은 제외하여 핵심 정보만 남김으로서, 사용자의 인지 부하를 줄였습니다." },
    { id: "h5", n: 5, side: "L", mod: "news", anchor: "[data-mod=news] .ika-coll__img", text: "게슈탈트(유사성/근접성)에 의거해 히어로 이미지와 비슷한 형태와 배경을 통해 시각적 통일감과 그룹핑을 주었습니다." },
    { id: "h6", n: 6, side: "L", mod: "deck", anchor: "[data-mod=deck] .ika-deck__stage", text: "이케아의 장점인 퀄리티 높은 이미지를 부각하여 사용자의 흥미를 유도하였습니다." },
    { id: "h7", n: 7, side: "R", mod: "deck", anchor: "[data-mod=deck] .ika-deck__stage", text: "카드 모양의 겹친 레이어 효과로 스와이프 기능이 암시되도록 하였고, 이를 통해 사용자의 탐색을 유도하였습니다." },
    { id: "h8", n: 8, side: "R", mod: "ideas", anchor: "[data-mod=ideas] .ika-ideas__viewport", text: "Auto - scroll 효과를 넣어, 사용자의 흥미와 탐색 행동을 유도하였습니다." },
  ],
};

/* Category Page (original 60:111 text group, 60:116 / 60:117 phones, annotations 60:188 / 60:118 / 60:123; text
   verbatim). Targets (measured from the original geometry, 2026-12-18):
   c1 60:188 (left, with the 침대/매트리스 subcategory image 60:180) → callout y = phone 01 + 420 = the 침대/매트리스 pill
      on the product wheel line; the image is its expanded state (design 02).
   c2 60:118 (right) → phone 03 + 335 = the 어린이 IKEA card, one unit of the repeated room-card list.
   c3 60:123 (right) → phone 03 + 493 = the centred 거실 lifestyle photo by geometry; the user set the target to the
      product-tab image instead (2026-12-18): the product photo of the pill on the wheel line. */
export type CatMod = "prod" | "rooms" | "room";
export type CatNote = Omit<Note, "mod" | "anchor"> & { mod: CatMod };
export const CATEGORY = {
  id: "category",
  title: "Category Page",
  quote: "“어디에 있고, 어디로 갈지”",
  intro: {
    // Before (last sentence): "이를 통해 카테고리의 계층의 가시성을 해결해보았습니다."
    lead: "단계적 계층 구조로 카테고리 계층의 가시성을 해결해보았습니다.",
    detail: [
      "상위 카테고리를 버튼형 UI로 단순 나열하여 현재 위치를 명확히 보여주고, 상위 카테고리 내 하위 카테고리를 대형 이미지 카드로 시각화하여 한눈에 구분할 수 있도록 하였습니다.",
      "이러한 단계적 계층 구조는 일관성있는 정렬과 여백, 분명한 어포던스를 통해 사용자가 어디에 있고 어디로 갈지 쉽게 인지하고 자연스럽게 탐색할 수 있도록 돕습니다.",
    ],
  } as Intro,
  // Category: short 3-sentence body whose last sentence sums it up → conclusion first (lead), then the two sentences
  // that explain it; keys = the two UI devices + the phrase that answers the quote 「어디에 있고, 어디로 갈지」
  // Body = the user's Figma edit (2026-12-21, Part Head 100:708 Body): two paragraphs, each with one manual line break,
  // a blank line between them, no ink keys (Key Echo keys dropped by the user). Words unchanged.
  intro2: {
    paras: [
      { t: "단계적 계층 구조로 카테고리 계층의 가시성을 해결해보았습니다.", role: "lead" },
      { t: "상위 카테고리를 버튼형 UI로 단순 나열하여 현재 위치를 명확히 보여주고,\n상위 카테고리 내 하위 카테고리를 대형 이미지 카드로 시각화하여 한눈에 구분할 수 있도록 하였습니다.", role: "text" },
      { t: "이러한 단계적 계층 구조는 일관성있는 정렬과 여백, 분명한 어포던스를 통해\n사용자가 어디에 있고 어디로 갈지 쉽게 인지하고 자연스럽게 탐색할 수 있도록 돕습니다.", role: "text" },
    ],
    keys: [],
  } as Intro2,
  body: "상위 카테고리를 버튼형 UI로 단순 나열하여 현재 위치를 명확히 보여주고, 상위 카테고리 내 하위 카테고리를 대형 이미지 카드로 시각화하여 한눈에 구분할 수 있도록 하였습니다. 이러한 단계적 계층 구조는 일관성있는 정렬과 여백, 분명한 어포던스를 통해 사용자가 어디에 있고 어디로 갈지 쉽게 인지하고 자연스럽게 탐색할 수 있도록 돕습니다. 이를 통해 카테고리의 계층의 가시성을 해결해보았습니다.",
  notes: [
    { id: "c1", n: 9, side: "L", mod: "prod", text: "상, 하위 카테고리의 계층을 명확히 구분하고 이미지를 통해 사용자의 인지 부하를 줄여줍니다." },
    // order (user 2026-12-19): the two product-tab notes first, the room-shopping note last. The note keeps its id
    // (c3 = product-tab image, c2 = room card) and its text; only its place and number move (was c2 10 / c3 11).
    { id: "c3", n: 10, side: "R", mod: "prod", text: "IKEA가 강조하는 공간별 라이프스타일을 사진 중심으로 표현하여 브랜드의 톤앤매너를 지켜줍니다." },
    { id: "c2", n: 11, side: "R", mod: "rooms", text: "게슈탈트(유사성)에 의거해 동일한 카드형 레이아웃이 스크롤 형태로 반복됨으로서, 사용자가 자연스럽게 리스트 구조를 인식합니다." },
  ] as CatNote[],
};

/* Product Listing Page (original 60:189 text group, 60:193 phone "Category design 04", annotation images 60:222
   (subcategory strip, shown overflowing the phone) / 60:425 (best-seller cards, overflowing); annotations 60:223 /
   60:426 / 60:436; text verbatim, read 2026-12-18). Targets from the original geometry (phone 420 × 828 figma px):
   p1 60:223 (left) → phone + 211 = the subcategory strip images (the product photo inside each category icon);
   p2 60:426 (left) → phone + 480 = the left card's info column (name → description → size → price);
   p3 60:436 (right) → phone + 544, x beyond the phone = the right end of the best-seller card group (60:425): the
      card as a whole (image → price → details). Only the first card row is fully known (3 cards); the second row
      shows images and names only (the rest sits under the tab bar in the original). */
export type PlpMod = "p-sub" | "p-info" | "p-card";
export type PlpNote = Omit<Note, "mod" | "anchor"> & { mod: PlpMod };
export const PLP = {
  id: "plp",
  title: "Product Listing Page",
  quote: "“무엇을 보고 어떤것을 선택할 지”",
  intro: {
    // Before (last paragraph): "결과적으로 탐색 페이지 내 …" — only the connective 「결과적으로」 is dropped
    lead: "탐색 페이지 내 직관성 부족이라는 기존 문제점을 보완하고 매끄러운 구매 여정을 제공합니다.",
    detail: [
      "상품 탐색에서부터 상세 확인, 그리고 관련 상품 확장까지 이어지는 플로우 전반에 걸쳐, 미니멀한 구조에 명확한 위계 & 강한 대비 & 일관성있는 정렬과 여백 그리고 명확한 어포던스를 적용하였습니다.",
      "이를 통해 사용자가 무엇을 보고., 무엇을 비교하며, 어떻게 구매로 이어질지를 직관적으로 파악할 수 있도록 설계하였습니다.",
    ],
  } as Intro,
  // PLP: a 3-step narrative (what was applied → why → result) → the original order and wording are kept untouched;
  // the result paragraph closes it (ink), keys = the phrase that answers the quote 「무엇을 보고 어떤것을 선택할 지」
  // Title → Sub Title → Body (common hierarchy, user 2026-12-19): the result sentence (was the ink "close") becomes
  // the Sub Title; Before 「결과적으로 탐색 페이지 내 …」 → After 「탐색 페이지 내 …」 (connective dropped, no word added).
  // Body = the user's Figma edit (2026-12-21, Part Head 100:740 Body): paragraph 1 breaks after 「걸쳐,」, a blank line,
  // paragraph 2 one line; no ink keys. Words unchanged.
  intro2: {
    paras: [
      { t: "탐색 페이지 내 직관성 부족이라는 기존 문제점을 보완하고 매끄러운 구매 여정을 제공합니다.", role: "lead" },
      { t: "상품 탐색에서부터 상세 확인, 그리고 관련 상품 확장까지 이어지는 플로우 전반에 걸쳐,\n미니멀한 구조에 명확한 위계 & 강한 대비 & 일관성있는 정렬과 여백 그리고 명확한 어포던스를 적용하였습니다.", role: "text" },
      { t: "이를 통해 사용자가 무엇을 보고., 무엇을 비교하며, 어떻게 구매로 이어질지를 직관적으로 파악할 수 있도록 설계하였습니다.", role: "text" },
    ],
    keys: [],
  } as Intro2,
  // verbatim, including the original "보고.," typo and the line breaks of 60:192
  body: "상품 탐색에서부터 상세 확인, 그리고 관련 상품 확장까지 이어지는 플로우 전반에 걸쳐, 미니멀한 구조에 명확한 위계 & 강한 대비 & 일관성있는 정렬과 여백 그리고 명확한 어포던스를 적용하였습니다.\n이를 통해 사용자가 무엇을 보고., 무엇을 비교하며, 어떻게 구매로 이어질지를 직관적으로 파악할 수 있도록 설계하였습니다.\n결과적으로 탐색 페이지 내 직관성 부족이라는 기존 문제점을 보완하고 매끄러운 구매 여정을 제공합니다.",
  notes: [
    { id: "p1", n: 12, side: "L", mod: "p-sub", text: "카테고리 아이콘 내 실제 상품의 이미지를 사용하여 사용자의 시각적 이해를 도와줍니다." },
    { id: "p2", n: 13, side: "L", mod: "p-info", text: "상품 정보의 시퀀스를 통일하여 사용자의 학습 부담을 최소화하였습니다." },
    { id: "p3", n: 14, side: "R", mod: "p-card", text: "사용자의 목적에 맞춰 상품 이미지 및 가격 정보 그 이후 상세 정보 순서로 보이도록 상품 내 계층 구조를 정립하였습니다." },
  ] as PlpNote[],
};

/* Product Detail Page (original 61:446 text group, phone 61:1343 "Category design 05-portrait 3", full-page capture
   61:1606, annotations 61:1607 / 62:65 / 62:60 / 61:1623 / 62:154; text verbatim, read 2026-12-19).
   NOTE (reported, awaiting the user): the quote 61:448 and body 61:449 are, word for word, the PLP's (60:192), so they
   are shown as they are and not rewritten; the PDP title 「IDANÄS 이다네스」 sits on SLATTUM data (image, bullets, price
   ₩139,900, description 「SLATTUM 슬라툼 침대프레임은 …」 = the PLP's SLATTUM card), so the PLP → PDP tap uses SLATTUM.
   Numbering 15–19 follows the original's top-to-bottom order (18 left and 19 right sit on the same row: left first).
   Targets from the original geometry (callout end → capture y = 679 + (figma y − 6738) / 0.8923; phone: app y =
   (figma y − 6096 − 36.1) / 0.8946):
   d1 61:1607 (left)  → y 572 = the main info block (name · bullets · price), at the bullets;
   d2 62:65  (right) → y 815 = the divider between 사이즈 옵션 and 제품 설명: the gap between groups;
   d3 62:60  (right) → y 1099 = the 3 photo reviews;
   d4 61:1623 (left) → y 1607, the card's left edge = the accessory card as a group;
   d5 62:154 (right) → y 1606, the card's right end = the related (accessory) products in it. */
export type PdpMod = "d-top" | "d-gap" | "d-rv" | "d-acc";
export type PdpNote = Omit<Note, "mod" | "anchor"> & { mod: PdpMod };
export const PDP = {
  id: "pdp",
  title: "Product Detail Page",
  quote: "“무엇을 보고 어떤것을 선택할 지”",
  // verbatim 61:449, including the "보고.," typo (identical to the PLP body)
  body: "상품 탐색에서부터 상세 확인, 그리고 관련 상품 확장까지 이어지는 플로우 전반에 걸쳐, 미니멀한 구조에 명확한 위계 & 강한 대비 & 일관성있는 정렬과 여백 그리고 명확한 어포던스를 적용하였습니다.\n이를 통해 사용자가 무엇을 보고., 무엇을 비교하며, 어떻게 구매로 이어질지를 직관적으로 파악할 수 있도록 설계하였습니다.\n결과적으로 탐색 페이지 내 직관성 부족이라는 기존 문제점을 보완하고 매끄러운 구매 여정을 제공합니다.",
  notes: [
    { id: "d1", n: 15, side: "L", mod: "d-top", text: "제품 주요정보, 제품설명, 상품평, 관련상품 순으로 흐름을 설계하여 정보 위계를 명확히 구성하였습니다." },
    { id: "d2", n: 16, side: "R", mod: "d-gap", text: "정보 간의 충분한 간격 및 균등한 여백으로 사용자의 정보 과부하를 방지하였습니다." },
    { id: "d3", n: 17, side: "R", mod: "d-rv", text: "실제 상품의 사용 모습을 확인하기 어렵다는 사용자 의견을 반영하여, 구매 전 상품을 보다 구체적으로 판단할 수 있도록 사진 후기 기능을 추가했습니다." },
    { id: "d4", n: 18, side: "L", mod: "d-acc", text: "카드형 UI를 통한 그룹화로 기존 상품과의 구분감을 전달하였습니다." },
    { id: "d5", n: 19, side: "R", mod: "d-acc", text: "연관 상품을 노출시켜 사용자의 행동을 유도합니다." },
  ] as PdpNote[],
};

/* PDP quote + body — NEW wording (user decision 2026-12-19: the Figma 61:448 / 61:449 text repeats the PLP word for
   word, so PDP gets its own). Built only from what annotations 15–19 state (order of the information groups, even
   gaps, photo reviews added from user feedback, the accessory card group, related products) — no effect that was not
   researched or measured is claimed: every sentence says what the design does / is meant to let the user do.
   Quote form follows the earlier parts (Category 「어디에 있고, 어디로 갈지」 → PLP 「무엇을 보고 어떤것을 선택할 지」).
   Body = the adopted Key Echo grammar (PartBody ph="key"): lead / text / close + keys (the phrases that answer the
   quote, ink 600). a = recommended (applied by default), b / c = comparison (?pq=b|c), orig = the Figma text. */
export type PdpCopyKey = "a" | "b" | "c";
export const PDP_COPY: Record<PdpCopyKey, { name: string; angle: string; quote: string; intro2: Intro2 }> = {
  a: {
    name: "A · 판단의 순서",
    angle: "구매 판단 과정: 확인 → 판단 → 다음 탐색 (여정 연속성)",
    quote: "“무엇을 확인하고, 어떻게 판단할지”",
    intro2: {
      paras: [
        // Body = the user's Figma edit (2026-12-21, Part Head 100:764 Body): line breaks after 「구성하고,」 and
        // 「있게 하고,」, a blank line between the paragraphs, no ink keys. Words unchanged.
        { t: "구매에 필요한 정보를 순서대로 확인하며 스스로 판단할 수 있도록 상세 페이지의 흐름을 설계하였습니다.", role: "lead" },
        { t: "제품 주요 정보, 제품 설명, 상품평, 관련 상품 순으로 정보의 위계를 구성하고,\n정보 그룹 사이에 충분하고 균등한 여백을 두어 각 정보를 구분해 읽을 수 있도록 하였습니다.", role: "text" },
        { t: "실제 사용 모습을 확인하기 어렵다는 사용자 의견을 반영한 사진 후기로 구매 전 상품을 구체적으로 살펴볼 수 있게 하고,\n카드형 UI로 묶은 액세서리와 관련 상품으로 탐색이 이어지도록 하였습니다.", role: "text" },
      ],
      keys: [],
    },
  },
  b: {
    name: "B · 사용자 의견에서 출발",
    angle: "문제 → 해결: 사용자 의견(사진 후기)을 앞에 둔 서사",
    quote: "“실제 모습을 보고, 판단할 수 있도록”",
    intro2: {
      paras: [
        { t: "실제 상품의 사용 모습을 확인하기 어렵다는 사용자 의견을 반영하여, 구매 전 상품을 보다 구체적으로 판단할 수 있도록 사진 후기를 상세 정보의 흐름 안에 배치하였습니다.", role: "text" },
        { t: "제품 주요 정보부터 상품평까지 정보 그룹을 균등한 여백으로 나누어, 필요한 정보를 차례로 확인하며 판단할 수 있도록 하였습니다.", role: "text" },
        { t: "판단을 마친 뒤에는 카드형 UI로 묶은 액세서리와 관련 상품이 이어져, 다음 탐색으로 연결되도록 하였습니다.", role: "close" },
      ],
      keys: ["사진 후기", "차례로 확인하며 판단"],
    },
  },
  c: {
    name: "C · 정보의 구조",
    angle: "정보 구조: 위계(순서)와 경계(묶음)",
    quote: "“무엇이 먼저이고, 어디까지가 한 묶음인지”",
    intro2: {
      paras: [
        { t: "많은 정보가 한 화면에 이어지는 상세 페이지에서, 정보의 순서와 경계를 쉽게 파악할 수 있도록 구조를 설계하였습니다.", role: "lead" },
        { t: "제품 주요 정보, 제품 설명, 상품평, 관련 상품 순으로 위계를 정하고, 정보 그룹 사이에는 충분하고 균등한 여백을 두었습니다. 상품평에는 사진 후기를 더해 구매 전 상품을 구체적으로 확인할 수 있도록 하였습니다.", role: "text" },
        { t: "어울리는 액세서리 제품은 카드형 UI로 묶어 기존 상품과 구분하고, 관련 상품으로 탐색을 이어갈 수 있도록 하였습니다.", role: "text" },
      ],
      keys: ["제품 주요 정보, 제품 설명, 상품평, 관련 상품 순", "충분하고 균등한 여백", "카드형 UI로 묶어"],
    },
  },
};

/* Payment Page (Figma section 7 "06 Preview" 54:933; text verbatim). Text group 62:70. SOURCE (corrected by the user
   2026-12-19) = frame 69:744 "Payment design(preview)" (390 × 1169, live layers): the full checkout page. 69:556
   "Payment design" (390 × 844, = the phone 62:79) is the same page clipped at the screen, with everything below 734
   hidden under the fixed bottom; it is no longer used. Section 7 shows 69:744 under the phone as the crop 69:865 (lower
   65.1 %, page y 408–1169, scale 0.8923): page y = 408 + (callout y − 18263) / 0.8923.
   The screen has NO tab bar: the checkout's fixed bottom (IKEA Family row + 총 결제금액) replaces it → no BNB.
   Annotations (callout → page y): e1 20 62:86 (right) → 456 = 수령인 field; e2 21 62:81 (left) → 515 = the form at
   연락처; e3 22 62:128 (left) → 679 = 상세 주소; e4 23 62:133 (right) → 978 = 주문 요약 amounts (부가세 row);
   e5 24 69:866 (left) → 1082 = the blue IKEA Family row of the fixed bottom.
   FINAL (user 2026-12-19): Five-stage + Guide, 23 = 주문 요약 amounts, 24 = IKEA Family row; integrated in /proto/preview. */
export type PayMod = "m-top";
export type PayNote = Omit<Note, "mod" | "anchor"> & { mod: PayMod };
export const PAY = {
  id: "pay",
  title: "Payment Page",
  quote: "“어떤 것을 입력하고, 어떤 것을 확인할 지”",
  // verbatim 62:73 (3 rows in the original: the first sentence breaks after 「…입력해야 하는지,」)
  body: "일관성있는 입력 필드와 명확한 위계 구조, 강한 대비를 통해 사용자에게 분명한 어포던스를 전달하여 무엇을 결제하는지, 어떤 정보를 입력해야 하는지, 최종적으로 어디를 눌러 결제해야 하는지를 직관적으로 이해할 수 있도록 설계하였습니다.\n이를 통해 결제 과정 내 복잡함을 줄이고 결제 과정의 단순화와 직관성을 개선하였습니다.",
  // Key Echo (adopted): a 2-sentence body = what was designed → result; original order and words, the result closes
  // in ink; keys = the three things the quote asks (what is paid, what to enter, where to press)
  // Title → Sub Title → Body (common hierarchy, user 2026-12-19): Before 「이를 통해 결제 과정 내 …」 (close) →
  // After 「결제 과정 내 …」 as the Sub Title (connective dropped, no word added)
  intro2: {
    paras: [
      { t: "결제 과정 내 복잡함을 줄이고 결제 과정의 단순화와 직관성을 개선하였습니다.", role: "lead" },
      // Body = the user's Figma edit (2026-12-21, Part Head 100:804 Body): one break after 「결제하는지,」, no ink keys
      { t: "일관성있는 입력 필드와 명확한 위계 구조, 강한 대비를 통해 사용자에게 분명한 어포던스를 전달하여 무엇을 결제하는지,\n어떤 정보를 입력해야 하는지, 최종적으로 어디를 눌러 결제해야 하는지를 직관적으로 이해할 수 있도록 설계하였습니다.", role: "text" },
    ],
    keys: [],
  } as Intro2,
  notes: [
    { id: "e1", n: 20, side: "R", mod: "m-top", text: "입력필드를 음영과 테두리로 구분하여 작성해야 할 곳임을 사용자가 쉽게 인지하도록 설계했습니다." },
    { id: "e2", n: 21, side: "L", mod: "m-top", text: "간결성에 의거하여 불필요한 장식 요소없이 핵심 정보만 배치하여 사용자의 인지 부하를 줄였습니다." },
    { id: "e3", n: 22, side: "L", mod: "m-top", text: "또한 입력 필드, 버튼, 선택 항목 모두 일관성에 의거하여 동일한 스타일로 구성해 사용자의 학습 부담을 최소화하였습니다." },
    { id: "e4", n: 23, side: "R", mod: "m-top", text: "가시성에 의거하여 가격 정보는 대비와 색상 강조를 통해 한눈에 들어오도록 설계 하였습니다." },
    { id: "e5", n: 24, side: "L", mod: "m-top", text: "브랜드 컬러로 할인 정보를 강조하여 혜택 요소를 자연스럽게 인식하도록 하였습니다." },
  ] as PayNote[],
};

export const PV_TOTAL = 24; // annotations in the whole section (Main home 8 · Category 3 · PLP 3 · PDP 5 · Payment 5)

/** notes grouped by the module they explain (one beat = one stage / one highlight) */
export function beats(p: Part): Beat[] {
  const out: Beat[] = [];
  for (const n of p.notes) {
    const last = out[out.length - 1];
    if (last && last.mod === n.mod) last.notes.push(n);
    else out.push({ mod: n.mod, notes: [n] });
  }
  return out;
}
