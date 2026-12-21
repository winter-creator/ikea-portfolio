import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_DESCRIPTION as DESCRIPTION, SITE_TITLE as TITLE } from "./site";

/* Site metadata (2026-12-21). Personal portfolio wording only: nothing presents the site as an IKEA service.
   No metadataBase / canonical URL yet: the deploy domain is not decided. Until it is, Next resolves the Open Graph
   image against the deployment URL (Vercel) or localhost. Icons and the OG image come from the file conventions
   app/icon.svg, app/apple-icon.png and app/opengraph-image.png. */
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
