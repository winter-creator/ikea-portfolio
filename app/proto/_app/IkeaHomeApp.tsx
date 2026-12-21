"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  allProducts,
  deck,
  deckTitle,
  hero,
  icons,
  ideas,
  ideasTitle,
  newArrivals,
  news,
  type Collection,
  type ModuleId,
  type Product,
} from "./data";

type Tab = "home" | "category" | "like" | "my";

const TABS: { id: Tab; label: string; icon: string; w: number; h: number }[] = [
  { id: "home", label: "홈", icon: icons.tabHome, w: 74, h: 28 },
  { id: "category", label: "카테고리", icon: icons.tabCategory, w: 20, h: 18 },
  { id: "like", label: "LIKE", icon: icons.tabLike, w: 18, h: 20 },
  { id: "my", label: "MY", icon: icons.tabMy, w: 20, h: 20 },
];

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ───────────────────────── Shared pieces (also used by exploded layers) ── */

export function StatusBar() {
  return (
    <div className="ika-status" aria-hidden="true">
      <span className="ika-status__time">9:41</span>
      <span className="ika-status__levels">
        <Image src={icons.cell} alt="" width={19} height={12} unoptimized />
        <Image src={icons.wifi} alt="" width={17} height={12} unoptimized />
        <Image src={icons.battery} alt="" width={27} height={13} unoptimized />
      </span>
    </div>
  );
}

export function Gnb({ cartCount = 0, bump = 0, onCart }: { cartCount?: number; bump?: number; onCart?: () => void }) {
  return (
    <div className="ika-gnb">
      <Image src={icons.logo} alt="IKEA" width={80} height={32} className="ika-gnb__logo" unoptimized />
      <div className="ika-gnb__actions">
        <button type="button" className="ika-iconbtn" aria-label="카메라 검색">
          <Image src={icons.camera} alt="" width={32} height={32} unoptimized />
        </button>
        <button type="button" className="ika-iconbtn" aria-label={`장바구니 ${cartCount}개`} onClick={onCart}>
          <Image src={icons.cart} alt="" width={32} height={32} unoptimized />
          {cartCount > 0 && (
            <span key={bump} className="ika-badge">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

export function HeroCard({ imgRef }: { imgRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div className="ika-hero">
      <h2 className="ika-h">{hero.section}</h2>
      <a className="ika-hero__card" href="#" onClick={(e) => e.preventDefault()}>
        <div className="ika-hero__img" ref={imgRef}>
          <Image src={hero.img} alt="STOCKHOLM 2025 컬렉션 거실" fill sizes="358px" priority />
        </div>
        <div className="ika-hero__shade" />
        <div className="ika-hero__info">
          <p>
            <span className="ika-hero__kicker">{hero.kicker}</span>
            <span className="ika-hero__title">{hero.title}</span>
          </p>
          <Image src={icons.arrowWhite} alt="" width={32} height={32} unoptimized />
        </div>
      </a>
    </div>
  );
}

export function CollectionCard({ c, onPick }: { c: Collection; onPick?: (p: Product) => void }) {
  return (
    <article className="ika-coll">
      <p className="ika-coll__head">
        <span>{c.kicker}</span>
        <strong>{c.title}</strong>
      </p>
      <div className="ika-coll__img">
        <Image src={c.img} alt="" fill sizes="350px" />
      </div>
      <ul className="ika-coll__list">
        {c.items.map((p) => (
          <li key={p.id}>
            <button type="button" className="ika-row" onClick={() => onPick?.(p)}>
              <Image src={p.img} alt="" width={60} height={60} />
              <span className="ika-row__text">
                <span>{p.name}</span>
                <span className="ika-row__desc">{p.desc}</span>
              </span>
              <span className="ika-price">
                <small>￦</small>
                {p.price}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Image className="ika-coll__more" src={icons.arrowBlack} alt="" width={32} height={32} unoptimized />
    </article>
  );
}

export function TabBar({ tab, onTab, onSearch }: { tab: Tab; onTab?: (t: Tab) => void; onSearch?: () => void }) {
  const idx = TABS.findIndex((t) => t.id === tab);
  return (
    <nav className="ika-tabbar" aria-label="앱 탭">
      <div className="ika-tabbar__pill">
        <span className="ika-tabbar__sel" style={{ transform: `translateX(${idx * 100}%)` }} aria-hidden="true" />
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className="ika-tab"
            aria-current={t.id === tab ? "page" : undefined}
            onClick={() => onTab?.(t.id)}
          >
            <span className="ika-tab__icon">
              <Image src={t.icon} alt="" width={t.w} height={t.h} unoptimized />
            </span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <button type="button" className="ika-tabbar__search" aria-label="검색" onClick={onSearch}>
        <Image src={icons.search} alt="" width={20} height={20} unoptimized />
      </button>
    </nav>
  );
}

/* ───────────────────────── Carousel with snap + dots ─────────────────── */

function SnapCarousel({ label, children, count }: { label: string; children: ReactNode; count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    setI(Math.round(el.scrollLeft / (358)));
  };
  return (
    <div className="ika-snap">
      <div ref={ref} className="ika-snap__track" onScroll={onScroll} role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <div className="ika-dots" aria-hidden="true">
        {Array.from({ length: count }).map((_, k) => (
          <span key={k} data-on={k === i} />
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Swipe deck ("이 제품은 어떠세요?") ───────────── */

function Stars({ rating }: { rating: number }) {
  return (
    <span className="ika-stars" aria-label={`별점 ${rating}점`}>
      {[0, 1, 2, 3, 4].map((k) => (
        <Image key={k} src={k < Math.floor(rating) ? icons.star : icons.starHalf} alt="" width={16} height={16} unoptimized />
      ))}
    </span>
  );
}

function SwipeDeck({ onPick }: { onPick: (p: Product) => void }) {
  const [top, setTop] = useState(0);
  const [drag, setDrag] = useState(0);
  const [fly, setFly] = useState<0 | 1 | -1>(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; t: number; id: number } | null>(null);
  const moved = useRef(false);
  const n = deck.length;

  const advance = useCallback(
    (dir: 1 | -1) => {
      if (prefersReduced()) {
        setTop((t) => (t + (dir === 1 ? 1 : n - 1)) % n);
        return;
      }
      setFly(dir);
      window.setTimeout(() => {
        setFly(0);
        setDrag(0);
        setTop((t) => (t + 1) % n);
      }, 260);
    },
    [n],
  );

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (start.current || fly) return; // multi-touch guard
    start.current = { x: e.clientX, t: performance.now(), id: e.pointerId };
    moved.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!start.current || e.pointerId !== start.current.id) return;
    const dx = e.clientX - start.current.x;
    if (Math.abs(dx) > 4) moved.current = true;
    setDrag(dx);
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!start.current || e.pointerId !== start.current.id) return;
    const dx = e.clientX - start.current.x;
    const v = Math.abs(dx) / (performance.now() - start.current.t);
    start.current = null;
    setDragging(false);
    if (Math.abs(dx) > 90 || v > 0.5) advance(dx > 0 ? 1 : -1);
    else setDrag(0);
  };

  return (
    <div className="ika-deck">
      <h2 className="ika-h ika-h--pad">{deckTitle}</h2>
      <div
        className="ika-deck__stage"
        role="group"
        aria-roledescription="카드 덱"
        aria-label={`${deck[top].name}, ${n}개 중 ${top + 1}번째. 좌우 방향키로 넘기기`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") advance(1);
          if (e.key === "ArrowLeft") advance(-1);
          if (e.key === "Enter") onPick(deck[top]);
        }}
      >
        {deck.map((c, k) => {
          const depth = (k - top + n) % n; // 0 = top card
          if (depth > 3) return null;
          const isTop = depth === 0;
          const rest = [-3, 3, -2, 2][depth] ?? 0;
          const x = isTop ? (fly ? fly * 420 : drag) : 0;
          const rot = isTop ? rest + x / 18 : rest;
          const style: CSSProperties = {
            zIndex: 10 - depth,
            transform: `translateX(${x}px) translateY(${depth * 4}px) rotate(${rot}deg) scale(${1 - depth * 0.03})`,
            transition: isTop && dragging ? "none" : undefined,
            opacity: isTop && fly ? 0 : 1,
          };
          return (
            <div
              key={c.id}
              className="ika-deck__card"
              data-top={isTop}
              style={style}
              onPointerDown={isTop ? onDown : undefined}
              onPointerMove={isTop ? onMove : undefined}
              onPointerUp={isTop ? onUp : undefined}
              onPointerCancel={isTop ? onUp : undefined}
              onClick={() => isTop && !moved.current && onPick(c)}
              aria-hidden={!isTop}
            >
              <p className="ika-deck__head">
                <span>{c.desc}</span>
                <strong>{c.name}</strong>
              </p>
              <div className="ika-deck__img">
                <Image src={c.img} alt="" width={220} height={220} draggable={false} />
              </div>
              <div className="ika-deck__meta">
                <span className="ika-deck__rev">
                  <Stars rating={c.rating} />
                  {c.reviews}
                </span>
                <span className="ika-price ika-price--sm">
                  <small>￦</small>
                  {c.price}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="ika-thumbs" role="tablist" aria-label="추천 제품">
        {deck.map((c, k) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={k === top}
            aria-label={c.name}
            className="ika-thumb"
            onClick={() => setTop(k)}
          >
            <Image src={c.img} alt="" width={48} height={48} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Auto-scroll ideas strip ───────────────────── */

function IdeasStrip() {
  const imgs = [...ideas, ...ideas, ...ideas, ...ideas];
  return (
    <div className="ika-ideas">
      <h2 className="ika-h ika-h--pad">{ideasTitle}</h2>
      <div className="ika-ideas__viewport" tabIndex={0} aria-label="홈퍼니싱 아이디어 자동 스크롤, 마우스를 올리면 멈춤">
        <div className="ika-ideas__track">
          {imgs.map((src, k) => (
            <div className="ika-ideas__item" key={k} aria-hidden={k >= ideas.length}>
              <Image src={src} alt={k < ideas.length ? "홈퍼니싱 아이디어 공간 사진" : ""} fill sizes="282px" />
            </div>
          ))}
        </div>
      </div>
      <Image className="ika-ideas__more" src={icons.arrowBig} alt="" width={40} height={40} unoptimized />
    </div>
  );
}

/* ───────────────────────── Bottom sheet ──────────────────────────────── */

function Sheet({
  product,
  liked,
  onClose,
  onLike,
  onAdd,
}: {
  product: Product | null;
  liked: boolean;
  onClose: () => void;
  onLike: () => void;
  onAdd: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState<Product | null>(product);
  if (product && product !== shown) setShown(product);
  useEffect(() => {
    if (product) btnRef.current?.focus({ preventScroll: true });
  }, [product]);
  const open = !!product;
  return (
    <div className="ika-sheet" data-open={open} aria-hidden={!open} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <button type="button" className="ika-sheet__scrim" tabIndex={-1} aria-label="닫기" onClick={onClose} />
      <div className="ika-sheet__panel" role="dialog" aria-modal="true" aria-label={shown?.name ?? "제품"}>
        <span className="ika-sheet__grab" aria-hidden="true" />
        {shown && (
          <>
            <div className="ika-sheet__img">
              <Image src={shown.img} alt="" width={180} height={180} />
            </div>
            <p className="ika-sheet__name">{shown.name}</p>
            <p className="ika-sheet__desc">{shown.desc}</p>
            <p className="ika-price ika-price--lg">
              <small>￦</small>
              {shown.price}
            </p>
            <div className="ika-sheet__actions">
              <button type="button" className="ika-btn ika-btn--ghost" aria-pressed={liked} onClick={onLike} tabIndex={open ? 0 : -1}>
                {liked ? "LIKE 해제" : "LIKE"}
              </button>
              <button ref={btnRef} type="button" className="ika-btn" onClick={onAdd} tabIndex={open ? 0 : -1}>
                장바구니 담기
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── The app ───────────────────────────────────── */

export type IkeaHomeAppProps = {
  activeModule?: ModuleId | null;
  className?: string;
  style?: CSSProperties;
  label?: string;
  /** scroll the requested module into view inside the device (default true; Preview drives the scroll itself) */
  follow?: boolean;
};

export default function IkeaHomeApp({ activeModule = null, className = "", style, label = "리디자인한 IKEA 앱 Home 화면 (직접 조작 가능)", follow = true }: IkeaHomeAppProps) {
  const [tab, setTab] = useState<Tab>("home");
  const [cart, setCart] = useState<string[]>([]);
  const [bump, setBump] = useState(0);
  const [liked, setLiked] = useState<string[]>([]);
  const [sheet, setSheet] = useState<Product | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const heroImg = useRef<HTMLDivElement>(null);

  const say = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 2200);
  }, []);

  // Scrollytelling hook-in: bring the requested module into view inside the device.
  useEffect(() => {
    if (!follow || !activeModule || tab !== "home") return;
    const sc = scroller.current;
    const el = sc?.querySelector<HTMLElement>(`[data-mod="${activeModule}"]`);
    if (!el || !sc || activeModule === "tabbar" || activeModule === "gnb") return;
    sc.scrollTo({ top: Math.max(0, el.offsetTop - 104), behavior: prefersReduced() ? "auto" : "smooth" });
  }, [activeModule, tab, follow]);

  // Hero parallax inside the app scroller (transform only, no React state).
  const onScroll = () => {
    const sc = scroller.current;
    if (!sc || !heroImg.current || prefersReduced()) return;
    const y = Math.min(sc.scrollTop, 600);
    heroImg.current.style.transform = `translate3d(0, ${y * 0.18}px, 0) scale(1.08)`;
  };

  const add = (p: Product) => {
    setCart((c) => [...c, p.id]);
    setBump((b) => b + 1);
    setSheet(null);
    say("장바구니에 담았어요");
  };
  const toggleLike = (p: Product) => {
    setLiked((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]));
  };
  const spot = (id: ModuleId) => (activeModule === id ? "is-spot" : "");

  return (
    <div className={`ika ${className}`} style={style} role="region" aria-label={label}>
      <div className="ika-device">
        <div className="ika-screen">
          <div className={`ika-top ${spot("gnb")}`} data-mod="gnb">
            <StatusBar />
            <Gnb cartCount={cart.length} bump={bump} onCart={() => setTab("my")} />
          </div>

          <div className="ika-scroll" ref={scroller} onScroll={onScroll} hidden={tab !== "home"}>
            <section data-mod="hero" className={`ika-mod ${spot("hero")}`}>
              <HeroCard imgRef={heroImg} />
            </section>
            <section data-mod="new" className={`ika-mod ${spot("new")}`}>
              <SnapCarousel label="새로운 제품과 컬렉션" count={newArrivals.length}>
                {newArrivals.map((c) => (
                  <CollectionCard key={c.id} c={c} onPick={setSheet} />
                ))}
              </SnapCarousel>
            </section>
            <section data-mod="news" className={`ika-mod ${spot("news")}`}>
              <h2 className="ika-h ika-h--pad">새로운 소식</h2>
              <SnapCarousel label="새로운 소식" count={news.length}>
                {news.map((c) => (
                  <CollectionCard key={c.id} c={c} onPick={setSheet} />
                ))}
              </SnapCarousel>
            </section>
            <section data-mod="deck" className={`ika-mod ${spot("deck")}`}>
              <SwipeDeck onPick={setSheet} />
            </section>
            <section data-mod="ideas" className={`ika-mod ${spot("ideas")}`}>
              <IdeasStrip />
            </section>
          </div>

          {tab !== "home" && (
            <div className="ika-scroll ika-pane">
              {tab === "like" && (
                <>
                  <h2 className="ika-h ika-h--pad">LIKE</h2>
                  {liked.length === 0 ? (
                    <p className="ika-empty">마음에 드는 제품을 열고 LIKE를 눌러 보세요.</p>
                  ) : (
                    <ul className="ika-coll__list ika-pane__list">
                      {allProducts
                        .filter((p) => liked.includes(p.id))
                        .map((p) => (
                          <li key={p.id}>
                            <button type="button" className="ika-row" onClick={() => setSheet(p)}>
                              <Image src={p.img} alt="" width={60} height={60} />
                              <span className="ika-row__text">
                                <span>{p.name}</span>
                                <span className="ika-row__desc">{p.desc}</span>
                              </span>
                              <span className="ika-price">
                                <small>￦</small>
                                {p.price}
                              </span>
                            </button>
                          </li>
                        ))}
                    </ul>
                  )}
                </>
              )}
              {tab === "my" && (
                <>
                  <h2 className="ika-h ika-h--pad">MY</h2>
                  <p className="ika-empty">
                    {cart.length === 0 ? "장바구니가 비어 있어요. 홈에서 제품을 담아 보세요." : `장바구니에 ${cart.length}개 제품이 있어요.`}
                  </p>
                </>
              )}
              {tab === "category" && (
                <>
                  <h2 className="ika-h ika-h--pad">카테고리</h2>
                  <p className="ika-empty">카테고리 화면은 이번 프로토타입 범위 밖이에요. 홈 탭으로 돌아가 탐색해 보세요.</p>
                </>
              )}
            </div>
          )}

          <div className={`ika-bottom ${spot("tabbar")}`} data-mod="tabbar">
            <TabBar
              tab={tab}
              onTab={(t) => {
                setTab(t);
                if (t === "home") scroller.current?.scrollTo({ top: 0 });
              }}
              onSearch={() => say("검색은 이번 프로토타입 범위 밖이에요")}
            />
          </div>

          <Sheet
            product={sheet}
            liked={!!sheet && liked.includes(sheet.id)}
            onClose={() => setSheet(null)}
            onLike={() => sheet && toggleLike(sheet)}
            onAdd={() => sheet && add(sheet)}
          />

          <div className="ika-toast-wrap" aria-live="polite">
            {toast && (
              <p key={toast.id} className="ika-toast">
                {toast.text}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
