import "../hybrid/hybrid.css";
import "../showcase/showcase.css";
import "../preview/refinement/preview.css";
import "./portfolio.css";
import ShowcaseClient from "../showcase/ShowcaseClient";
import PreviewClient from "../preview/PreviewClient";
import OffscreenPause from "./OffscreenPause";
import { SITE_TITLE } from "../../site";

export const metadata = { title: SITE_TITLE };

/* The 8-section portfolio (user-approved integration 2026-12-19): Cover → App UI Showcase → Overview → Desk Research →
   User Research → User Survey → Insight (ShowcaseClient, the confirmed chain with its own section drives) → Preview
   (PreviewClient: 5 parts, 24 annotations; Insight → Preview = useAutoPreview). Each section keeps its approved
   duration, easing and trigger. No comparison or QA UI (ShowcaseClient's QA panel only with ?qa). The single-section
   and comparison routes stay for regression checks. */
export default function Page() {
  return (
    <>
      <ShowcaseClient desk ur us ins />
      <PreviewClient />
      <OffscreenPause />
    </>
  );
}
