"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useMedia, useReducedMotion } from "../_app/hooks";
import { FocusGroups, Index, Body } from "./SurveyCharts";
import { HEADING_FIX } from "./survey-data";
import { useAutoSurvey } from "./useAutoSurvey";
import { useStageFocus } from "./useStageFocus";
import { useSurveyGraphs } from "./useSurveyGraphs";
import "./user-survey.css";

/* Section 04 · User Survey — FINAL (A+R2 Content Peek, user-approved 2026-12-16; static layout = the user's own Figma
   edit, Design Refinement page 79:646, read 2026-12-16).
   - Static (Figma): footnote removed; Stage 01 = group 01 label on the left Index line (S01: label 413.7 vs Index 412.4);
     Stage 02 = group 02 label 15.9px above the Index top (S04: 396.5). Left head unchanged (Index 412.4 / Heading 496).
     Expressed as offsets from the measured Index top (US_FINAL.anchor) so every viewport keeps the same relation.
   - Interaction (unchanged spec): Content Peek 96px (group 02 top at vh − 96 on Stage 01, gap measured), independent
     gesture 1200ms Sine, focus switch at 25% of the move, opacity 360ms, 100% / 30%, short reading scroll on low
     viewports, Reduced Motion / ≤ 900px: no drive, no focus.
   - Bottom space is exact: the section ends at the Stage 02 point (no tail scroll), so User Survey → next section
     starts right there. User Research → User Survey = useAutoSurvey (common 1200ms Sine rule). */
export const US_FINAL = { peek: 96, dim: 0.3, ft: 0.25, duration: 1200, anchor: [1.3, -15.9] as const };

export default function UserSurveySection() {
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 900px)");
  const still = reduced || narrow;
  const ref = useRef<HTMLDivElement>(null);
  useStageFocus(ref, { still, duration: US_FINAL.duration, mix: 0, ft: US_FINAL.ft, peek: US_FINAL.peek, anchor: US_FINAL.anchor });
  useAutoSurvey(".us--final", still ? null : 1200);
  useSurveyGraphs(ref, still); // per-graph interactions on stage arrival (2026-12-19)
  // direct access ?at=us (Stage 01) / ?at=us2 (Stage 02), after the earlier sections settle (same delay as ?at=ur)
  useEffect(() => {
    const at = new URLSearchParams(window.location.search).get("at");
    if (at !== "us" && at !== "us2") return;
    const t = window.setTimeout(() => {
      const st = ref.current?.getAttribute("data-stage-y");
      const g = st ? (JSON.parse(st) as { from: number; to: number }) : null;
      const sec = ref.current?.closest<HTMLElement>("[data-usr]");
      const top = at === "us2" && g ? g.to : sec ? sec.getBoundingClientRect().top + window.scrollY : 0;
      window.scrollTo({ top, behavior: "instant" });
    }, 900);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="hy" data-uss>
      <section className="us us--final" aria-labelledby="us-h-final" data-usr>
        <div className="usapr2" ref={ref} style={{ "--dim": US_FINAL.dim } as CSSProperties}>
          <div className="usapr-l">
            <header className="us-head">
              <Index id="us-h-final" />
              <h3 className="us-heading">{HEADING_FIX}</h3>
            </header>
          </div>
          <div className="usapr-r">
            <Body />
            <FocusGroups />
          </div>
        </div>
      </section>
    </div>
  );
}
