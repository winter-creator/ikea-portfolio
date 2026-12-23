import ProtoLayout from "./proto/layout";
import PortfolioPage from "./proto/portfolio/page";

/* Production root (2026-12-21): `/` renders the final 9-section portfolio directly, no redirect. It reuses the same
   modules as /proto/portfolio: ProtoLayout (Noto Sans KR + Pretendard variables, lang="ko", app.css + proto.css) and the
   portfolio page (section CSS, ShowcaseClient, PreviewClient, OffscreenPause), so markup, font scope and CSS are the
   same on both routes. /proto/portfolio and the section routes stay for development and regression checks. */
export default function Home() {
  return (
    <ProtoLayout>
      <PortfolioPage />
    </ProtoLayout>
  );
}
