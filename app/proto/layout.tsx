import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./_app/app.css";
import "./proto.css";
import { pretendard } from "./_app/fonts";

// Noto IKEA (ikea.com's face) is proprietary; its declared fallback family is Noto Sans.
const noto = Noto_Sans_KR({
  variable: "--font-kr",
  weight: ["400", "500", "700", "900"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "IKEA App Re-design — Design prototypes",
  description: "Two design directions for the IKEA mobile commerce app re-design portfolio.",
  // development / regression routes: the public portfolio is served at "/" (2026-12-21)
  robots: { index: false, follow: false },
};

export default function ProtoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="ko" className={`proto ${noto.variable} ${pretendard.variable}`}>
      {children}
    </div>
  );
}
