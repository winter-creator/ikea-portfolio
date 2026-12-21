import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_DESCRIPTION as DESCRIPTION, SITE_TITLE as TITLE, SITE_URL } from "./site";

/* Site metadata (2026-12-21). Personal portfolio wording only: nothing presents the site as an IKEA service.
   metadataBase = the Vercel Production domain (2026-12-21), so canonical, og:url and the OG / Twitter image URLs are
   absolute and never localhost. The public canonical is the root "/"; /proto/* stays noindex. Icons and the OG image
   come from the file conventions app/icon.svg, app/apple-icon.png and app/opengraph-image.png. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: TITLE,
  description: DESCRIPTION,
  applicationName: TITLE,
  openGraph: { type: "website", url: "/", title: TITLE, description: DESCRIPTION, siteName: TITLE, locale: "ko_KR" },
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
