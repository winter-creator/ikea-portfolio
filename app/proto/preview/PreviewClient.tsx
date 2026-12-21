"use client";

import { useEffect } from "react";
import { useMedia, useReducedMotion } from "../_app/hooks";
import { useAutoPreview } from "./useAutoPreview";
import { StaticPreview } from "./refinement/PreviewVariants";
import { VariantAPlus } from "./refinement/VariantAPlus";
import { VariantCategory } from "./category/VariantCategory";
import { VariantPLP } from "./plp/VariantPLP";
import { VariantPDP } from "./pdp/VariantPDP";
import { VariantPAY } from "./pay/VariantPAY";

/* Section 06 · Preview — the integrated section (user-approved 2026-12-19): the five confirmed parts in the app's own
   order, 24 annotations, one continuous stage track. Each part keeps its confirmed configuration; nothing here is a
   comparison switch, and no review UI is rendered (the comparison page /proto/preview/refinement stays for design and
   regression checks).
   - Main home 01–08: A+ Live Demo + Sticky Context (P0).
   - Category 09–11: in-app tab + slide + intro stage.
   - PLP 12–14: device only + guide demo + tap & push.
   - PDP 15–19: five stages + guide demo, copy A, product info as in the original.
   - Payment 20–24: five stages + guide demo, no BNB, 23 = 주문 요약 amounts, 24 = IKEA Family row.
   Part to part: the previous part's last stage hands over on one 1200 ms drive (P6); going back restores it.
   Reduced Motion / ≤ 900 px: Main home = StaticPreview; ≤ 900 px: every other part = one static column too
   (usePreviewStill, user decision 2026-12-19).
   In the 8-section portfolio (/proto/portfolio) this is the last section: Insight's end → Preview top is one Auto
   Complete drive (useAutoPreview, 1200ms Sine; it does nothing where no Insight section precedes, e.g. /proto/preview).
   ?at=pv jumps here (QA / direct access). */
export default function PreviewClient() {
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  useAutoPreview("[data-pvh]", still ? null : 1200);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("at") !== "pv") return;
    const t = window.setTimeout(() => {
      const h = document.querySelector<HTMLElement>("[data-pvh]");
      if (h) window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    }, 1100);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="hy pv-final" data-pvr data-pvh key={`final-${still}`}>
      {still ? <StaticPreview /> : <VariantAPlus fx="demo" ly="rail" />}
      <VariantCategory ly="tab" tr="slide" entry="intro" ph="key" />
      <VariantPLP ly="rail" dm="guide" pin="push" ph="key" />
      <VariantPDP grp="five" dm="guide" pq="a" />
      <VariantPAY grp="five" dm="guide" />
    </div>
  );
}
