import type { Metadata, Viewport } from "next";
import "./globals.css";

/* Site metadata (2026-12-21). Personal portfolio wording only: nothing presents the site as an IKEA service.
   No metadataBase / canonical URL yet: the deploy domain is not decided. Until it is, Next resolves the Open Graph
   image against the deployment URL (Vercel) or localhost. Icons and the OG image come from the file conventions
   app/icon.svg, app/apple-icon.png and app/opengraph-image.png. */
const TITLE = "IKEA — UX/UI Redesign Portfolio";
const DESCRIPTION =
  "사용자 조사를 바탕으로 IKEA 모바일 앱의 상품 탐색과 구매 경험을 개선한 UX/UI 리디자인 포트폴리오입니다. 개인 포트폴리오 프로젝트이며 IKEA의 공식 서비스가 아닙니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  applicationName: TITLE,
  openGraph: { type: "website", title: TITLE, description: DESCRIPTION, siteName: TITLE, locale: "ko_KR" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
