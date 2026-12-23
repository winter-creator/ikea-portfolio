import "../hybrid/hybrid.css";
import "../showcase/showcase.css";
import "../preview/refinement/preview.css";
import "../closing/closing-final.css";
import "./portfolio.css";
import ShowcaseClient from "../showcase/ShowcaseClient";
import PreviewClient from "../preview/PreviewClient";
import ClosingSection from "../closing/ClosingSection";
import OffscreenPause from "./OffscreenPause";
import { SITE_TITLE } from "../../site";

export const metadata = { title: SITE_TITLE };

/* The 9-section portfolio (8-section integration user-approved 2026-12-19; Closing added 2026-12-23): Cover → App UI Showcase → Overview → Desk Research →
   User Research → User Survey → Insight (ShowcaseClient, the confirmed chain with its own section drives) → Preview
   (PreviewClient: 5 parts, 24 annotations; Insight → Preview = useAutoPreview) → Closing (ClosingSection: R5-D+ receipt,
   timing B 2800ms; Payment 24 → Closing = useAutoClosing). Each section keeps its approved
   duration, easing and trigger. No comparison or QA UI (ShowcaseClient's QA panel only with ?qa). The single-section
   and comparison routes stay for regression checks. */
export default function Page() {
  return (
    <>
      <ShowcaseClient desk ur us ins />
      <PreviewClient />
      <ClosingSection />
      <OffscreenPause />
    </>
  );
}
