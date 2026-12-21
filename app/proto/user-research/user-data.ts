/* Section 03 · User Research — content, verbatim from the original Figma (tt3zkJrmZ0zeGWBJvO41gh, frame 35:186
   "section 04"). Read 2026-12-12 with the Plugin API. Nothing here is rewritten, summarised or added.
   Known issues are kept as in the original and reported, not fixed (unapproved):
   - index title 「User Rearch」 (typo of Research, same pattern as Desk Rearch);
   - VOC 02 title 「앱이 최악이예요」 (body of the same review writes 「최악이에요」);
   - spacing / punctuation inside the reviews are the reviewers' own words (quoted user text);
   - the body sentence ends with two spaces and VOC 02 has a double space after 「내야한다니.」 (whitespace only).
   The original shows no source, rating, date or author for any review: none is added here. */

export const INDEX = { number: "03", title: "User Rearch" } as const;
/** 35:188 */
export const HEADING = "원하는 상품을 찾기 힘들고, 구매하기도 어려워요.";
/** 35:189 (trailing double space dropped: whitespace only) */
export const BODY =
  "IKEA App의 VOC 조사 결과, 물건을 보는 데는 무난하지만 실제 구매로 이어지기에는 탐색의 직관성과 구매 과정의 단순성이 부족하다는 평가가 많았습니다.";

export type Voc = { n: number; row: 1 | 2; title: string; body: string; node: string };

/** The 12 cards in original order: Carousel Row 1 (39:680) left → right, then Row 2 (39:723) left → right.
 *  Row 1 card 6 starts at x 1880 (40px visible) and Row 2 card 6 at x 2040 (off-frame) in the original. */
export const VOC: Voc[] = [
  { n: 1, row: 1, node: "39:681", title: "최악의 UX", body: "끔찍한 온라인과 어플리케이션의 호환성, 반복되는 오류. 회원가입을 하고싶어도 못하게 만드는 사이트가 여기 있었다. 가히 2025년에 존재 할만한 어플인지 의문이 든다. 일반 직원보고 책하나 던져주고 어플을 만들어 보라고 시킨게 아닌지 합리적 의심이 들 정도로 버그와 오류 투성이다. 이 어플하나로 이케아에 대한 이미지가 좋지 않게 변할 정도다. 다신 쓰고싶지 않다." },
  { n: 2, row: 1, node: "39:688", title: "앱이 최악이예요", body: "이케아상품은 좋지만 앱은 최악이에요 결제가 안된줄 알고 똑같은 상품을 2번이나 구매했어요 기분이 너무안좋아요! 환불을 진행하려니 방문을 하거나 추가비용을 내야한다니.  더 좋은 결제시스템 혹은 내가 구매한 내역에 대한 명확한 UI로 개선했으면 좋겠습니다. 어차피 저는 앞으로 사용하지않겠지만요." },
  { n: 3, row: 1, node: "39:731", title: "최악의 어플", body: "대기업 쇼핑몰 앱치고 이렇게 허접하고 불편한 앱은 처음. 오류 엄청 뜨고 결제도 잘 안 됨" },
  { n: 4, row: 1, node: "39:695", title: "업데이트 이후에 사용성이 떨어짐", body: "제품 카테고리별로 상품을 보는게 숨어있고, 이동한 상품페이지에서 갑자기 카테고리 선택 화면으로 몇단계를 이동함. 도저히 사용할 수가 없어 결국 웹페이지로 봄" },
  { n: 5, row: 1, node: "39:709", title: "불필요한 클릭", body: "1번이면 충분한데 3~4번이나 하게 만든다. 구매하기가 힘들다." },
  { n: 6, row: 1, node: "39:716", title: "불편함", body: "원하는 제품군으로 들어가기 너무 어렵고 불편함" },
  { n: 7, row: 2, node: "39:745", title: "불편", body: "제품 클릭하면 갑자기 홈으로 이동함. 이런일이 한두번이 아님. 진짜 누가 만들었는지 불편, 불안정함. 게다가 좋다는 리뷰에만 답변 다는 개발자.." },
  { n: 8, row: 2, node: "39:724", title: "안내가 불친절함", body: "주문 배송 및 픽업이 명확하게 안내되지 않음" },
  { n: 9, row: 2, node: "39:702", title: "결제가 안돼요", body: "이케아 이용은 좋은데, 왜 결제가 안될까요!? 집에서 이용할수 있어서 좋아요. 그런데 결제가 너무 힘듭니다 ㅜㅜ 뭐가 문제인지 결제를 처리하지 못했다는 글을 너무 자주 봐야해요. 너무나 여러번 시도해야해요. 수정좀 부탁드려요." },
  { n: 10, row: 2, node: "39:738", title: "구매가 안되면 액세스가 안되게 하던가", body: "뭐 결국 살 수 있는 것도 별로 없네요." },
  { n: 11, row: 2, node: "39:752", title: "사진리뷰 좀 추가해 주세요.", body: "제발 상품평에 사진리뷰도 보게 만들어주세요. 3D로밖에 볼 수 없으니까 실제로 어떻게 생겼는지 감도안와요. 잘못사서 반품하기도 뭐하고" },
  { n: 12, row: 2, node: "39:759", title: "최악의앱", body: "UI 구리고 느린건 둘째치고 재고현황이 도대체 맞지않아 구매의지를 꺾는 일이 다반사" },
];

/** B · VOC Clustering — ANALYTICAL grouping for design exploration (Claude, 2026-12-12; not research data, unapproved).
 *  Each review sits in ONE group by its main complaint; reviews that mention more than one issue are noted in `also`.
 *  Groups follow the purchase journey (find → judge → buy) + app-wide stability, NOT frequency: 12 app-store reviews
 *  say nothing about how many users share a problem, so no counts or ratios are shown. */
export const GROUPS: { key: string; name: string; note: string; items: number[]; also?: Record<number, string> }[] = [
  { key: "find", name: "상품 탐색", note: "카테고리 진입과 화면 이동", items: [4, 6] },
  { key: "judge", name: "상품 정보·재고", note: "사도 되는지 판단할 정보", items: [10, 11, 12], also: { 12: "느린 속도·UI도 언급" } },
  { key: "buy", name: "구매·결제", note: "결제, 단계 수, 주문 안내", items: [2, 5, 8, 9], also: { 2: "구매 내역 UI·환불도 언급" } },
  { key: "stable", name: "오류·안정성", note: "오류, 비정상 이동, 가입 불가", items: [1, 3, 7], also: { 3: "결제 실패도 언급" } },
];

/** D · Featured Voice — default featured review. Criterion: the most concrete account of one use (action → result →
 *  consequence → the reviewer's own improvement request) and it touches both halves of the heading (purchase +
 *  purchase history). NOT a claim that it is the most common or representative complaint. */
export const FEATURED = 2;

export const voc = (n: number) => VOC[n - 1];
