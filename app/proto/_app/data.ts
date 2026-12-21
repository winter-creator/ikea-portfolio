// Content source: Figma node 54:2024 "home design(preview)" (texts, products, prices verbatim).
const F = "/figma";

export type Product = {
  id: string;
  name: string;
  desc: string;
  price: string;
  img: string;
};

export type Collection = {
  id: string;
  kicker: string;
  title: string;
  img: string;
  items: Product[];
};

export const hero = {
  section: "지금 IKEA에서",
  kicker: "오늘의 컬렉션, 내일의 클래식.",
  title: "STOCKHOLM 2025 컬렉션",
  img: `${F}/home-b1839.jpg`,
};

export const newArrivals: Collection[] = [
  {
    id: "new",
    kicker: "기분 좋은 순간, 로딩 중...!",
    title: "새로운 제품과 컬렉션",
    img: `${F}/home-fbf73.jpg`,
    items: [
      { id: "lyckan", name: "LYCKAN 뤼칸", desc: "의자", price: "129,900", img: `${F}/home-3929e.jpg` },
      { id: "ogon-1", name: "ÖGONLOCKSMAL 외곤록스말", desc: "유아용침대침구3종", price: "24,900", img: `${F}/home-9a313.jpg` },
      { id: "ogon-2", name: "ÖGONLOCKSMAL 외곤록스말", desc: "쿠션커버", price: "7,900", img: `${F}/home-caaa5.jpg` },
    ],
  },
  {
    id: "aurtiende",
    kicker: "이케아 코리아 10주년 한정판",
    title: "AURTIENDE 아우르티엔데 컬렉션",
    img: `${F}/home-afc8c.jpg`,
    items: [
      { id: "hood", name: "후드티, L/XL", desc: "AURTIENDE 아우르티엔데", price: "39,900", img: `${F}/home-19c9f.jpg` },
      { id: "umbrella", name: "우산", desc: "AURTIENDE 아우르티엔데", price: "9,900", img: `${F}/home-21305.jpg` },
      { id: "bottle", name: "보온병, 0.5 L", desc: "AURTIENDE 아우르티엔데", price: "16,900", img: `${F}/home-129c0.jpg` },
    ],
  },
];

export const news: Collection[] = [
  {
    id: "kids",
    kicker: "함께 놀아요! 가장 특별한",
    title: "어린이날 선물 15% OFF",
    img: `${F}/home-844ac.png`,
    items: [
      { id: "tent", name: "CIRKUSTÄLT 시르쿠스텔트", desc: "놀이텐트", price: "29,600", img: `${F}/home-12d8d.png` },
      { id: "lamp", name: "AFTONSPARV 아프톤스파르브", desc: "LED 탁상스탠드", price: "25,400", img: `${F}/home-8ac88.jpg` },
      { id: "blocks", name: "UNDERHÅLLA 운데르홀라", desc: "40개 나무쌓기블록세트", price: "14,300", img: `${F}/home-fa1ad.jpg` },
    ],
  },
  {
    id: "cooling",
    kicker: "닿는 순간, 눈처럼 쌓이는 시원함!",
    title: "이케아 쿨링 제품",
    img: `${F}/home-38a54.jpg`,
    items: [
      { id: "pillow-1", name: "HÅRGÄNGEL 호리엥엘", desc: "인체공학적 베개, 라이트블루", price: "49,900", img: `${F}/home-0689f.jpg` },
      { id: "duvet", name: "SLÖJSILJA 슬뢰이실리아", desc: "이불커버+베개커버2, 라이트블루", price: "53,900", img: `${F}/home-fe995.jpg` },
      { id: "pillow-2", name: "KVARNVEN 크바른벤", desc: "인체공학적 베개", price: "54,900", img: `${F}/home-e6231.jpg` },
    ],
  },
];

export type DeckCard = Product & { reviews: string; rating: number };

export const deckTitle = "이 제품은 어떠세요?";
export const deck: DeckCard[] = [
  { id: "dyvlinge", name: "DYVLINGE 뒤블링에", desc: "회전이지체어, 셸링에 그린", price: "249,000", img: `${F}/home-8f866.jpg`, reviews: "(204)", rating: 4.5 },
  { id: "sotenas", name: "SOTENÄS 소테네스", desc: "암체어, 하케보 레드", price: "249,000", img: `${F}/home-1ebc5.jpg`, reviews: "(8)", rating: 5 },
  { id: "piltand", name: "PILTANDVINGE", desc: "이불 커버와 베개 커버 세트, 파란색", price: "170,000", img: `${F}/home-9cd91.jpg`, reviews: "(668)", rating: 4.5 },
  { id: "lovbacken", name: "LÖVBACKEN", desc: "사이드 테이블, 오랜지색", price: "148,000", img: `${F}/home-bf531.jpg`, reviews: "(0)", rating: 5 },
  { id: "koppar", name: "KOPPARBJÖRK 코파르비에르크", desc: "꽃병, 브라이트옐로", price: "19,900", img: `${F}/home-339e9.jpg`, reviews: "(33)", rating: 5 },
  { id: "billy", name: "BILLY", desc: "유리문이 달린 녹색 책장", price: "262,000", img: `${F}/home-f4974.jpg`, reviews: "(11)", rating: 4.5 },
];

export const ideasTitle = "홈퍼니싱 아이디어";
export const ideas = [`${F}/home-b2987.jpg`, `${F}/home-6ba70.jpg`];

export const icons = {
  logo: `${F}/home-37084.png`,
  camera: `${F}/home-c5cb9.svg`,
  cart: `${F}/home-d4710.svg`,
  arrowWhite: `${F}/home-1a8b9.svg`,
  arrowBlack: `${F}/home-ec59a.svg`,
  arrowBig: `${F}/home-0a18c.svg`,
  star: `${F}/home-70596.svg`,
  starHalf: `${F}/home-d896c.svg`,
  tabHome: `${F}/home-bf670.svg`,
  tabCategory: `${F}/home-e1d59.svg`,
  tabLike: `${F}/home-da4dd.svg`,
  tabMy: `${F}/home-3b746.svg`,
  search: `${F}/home-33d06.svg`,
  cell: `${F}/home-6ae2d.svg`,
  wifi: `${F}/home-559fd.svg`,
  battery: `${F}/home-44c10.svg`,
};

export const allProducts: Product[] = [
  ...newArrivals.flatMap((c) => c.items),
  ...news.flatMap((c) => c.items),
  ...deck,
];

// Figma section 17 / section 7 flattened screens (device frame included).
export const screens = [
  { id: "cat01", label: "Category design 01", src: `${F}/screen-c34d0.png` },
  { id: "cat02", label: "Category design 02", src: `${F}/screen-125cb.png` },
  { id: "cat03", label: "Category design 03", src: `${F}/screen-09f4b.png` },
  { id: "home", label: "Main home", src: `${F}/screen-04f33.png` },
  { id: "cat04", label: "Category design 04", src: `${F}/screen-263ff.png` },
  { id: "cat05", label: "Category design 05", src: `${F}/screen-1f17f.png` },
  { id: "pay", label: "Payment design", src: `${F}/screen-54926.png` },
];

// Figma section 7 "Main home" annotations (verbatim).
export const homeNotes = {
  title: "Main home",
  quote: "“무엇을 보고 무엇을 할지”",
  body: "컨텐츠 중심의 미니멀 구조 위에 명확한 위계 구조와 강한 대비로 구분감을 주고 일관성 있는 정렬 및 여백, 그리고 분명한 어포던스를 조합하였습니다. 이를 통해 앞서 파악한 직관성 부족이란 문제를 해결해보았습니다.",
  items: [
    { module: "hero", text: "과도한 버튼이나 텍스트를 줄여 히어로 이미지에 집중되도록 하였고, 이를 통해 사용자의 호기심 자극을 유도하였습니다." },
    { module: "tabbar", text: "Thumb Zone에 맞춰 닿기 쉬운 영역에 CTA버튼을 배치함과 동시에 필요한 액션을 줄여 인지 부하를 낮추었습니다." },
    { module: "new", text: "게슈탈트(근접성/유사성)에 의거해 유사한 테마를 하나의 콘텐츠 섹션으로 그룹핑하였습니다." },
    { module: "new", text: "상품 정보에 불필요한 정보 및 장식은 제외하여 핵심 정보만 남김으로서, 사용자의 인지 부하를 줄였습니다." },
    { module: "news", text: "게슈탈트(유사성/근접성)에 의거해 히어로 이미지와 비슷한 형태와 배경을 통해 시각적 통일감과 그룹핑을 주었습니다." },
    { module: "deck", text: "이케아의 장점인 퀄리티 높은 이미지를 부각하여 사용자의 흥미를 유도하였습니다." },
    { module: "deck", text: "카드 모양의 겹친 레이어 효과로 스와이프 기능이 암시되도록 하였고, 이를 통해 사용자의 탐색을 유도하였습니다." },
    { module: "ideas", text: "Auto - scroll 효과를 넣어, 사용자의 흥미와 탐색 행동을 유도하였습니다." },
  ] as { module: ModuleId; text: string }[],
};

export type ModuleId = "gnb" | "hero" | "new" | "news" | "deck" | "ideas" | "tabbar";

// Figma section 7 sub-part titles (verbatim) used as route stops.
export const routeStops = [
  { id: "home", title: "Main home", quote: "“무엇을 보고 무엇을 할지”", screen: `${F}/screen-04f33.png` },
  { id: "category", title: "Category Page", quote: "“어디에 있고, 어디로 갈지”", screen: `${F}/screen-09f4b.png` },
  { id: "plp", title: "Product Listing Page", quote: "“무엇을 보고 어떤것을 선택할 지”", screen: `${F}/screen-263ff.png` },
  { id: "pdp", title: "Product Detail Page", quote: "“무엇을 보고 어떤것을 선택할 지”", screen: `${F}/screen-1f17f.png` },
  { id: "pay", title: "Payment Page", quote: "“어떤 것을 입력하고, 어떤 것을 확인할 지”", screen: `${F}/screen-54926.png` },
];

// Figma section 01 cover (verbatim).
export const cover = {
  label: "COMMERCE APP RE DESIGN",
  title: "이케아 모바일 커머스 앱 리디자인",
  participation: "Participation : 100%",
  timeline: "Time line : 2025.04 ~ 2025.05 (iOS 18 업데이트 후 Tab bar 수정)",
  logo: `${F}/cover-1805f.svg`,
  photo: `${F}/cover-a49b7.png`,
  tools: [`${F}/cover-e0114.png`, `${F}/cover-c4629.png`],
  store: `${F}/store-b0b59.png`,
};
