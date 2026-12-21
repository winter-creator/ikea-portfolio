import localFont from "next/font/local";

/* Live Device app UI face = Pretendard, the font of every Figma To-Be app frame (user decisions 2026-12-19: first the
   Preview app UI only, then every Live Device in the portfolio). Self-hosted, SIL OFL 1.1 (fonts/NOTICE.md).
   WOFF2 converted from the v1.309 OTFs without subsetting: all glyph tables are byte-identical to the OTFs (all 11,172
   Hangul syllables, Latin, symbols), so later Figma copy edits never fall back. Loaded once, by app/proto/layout.tsx.
   preload off: only the weights a page actually renders are fetched; display swap + next/font's metric-adjusted
   fallback keeps the swap shift small. */
export const pretendard = localFont({
  src: [
    { path: "./fonts/Pretendard-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Pretendard-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Pretendard-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Pretendard-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-app",
  display: "swap",
  preload: false,
});
