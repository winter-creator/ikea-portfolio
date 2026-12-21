import "../hybrid/hybrid.css";
import "../user-survey/refinement/user-survey.css";
import "../preview/refinement/preview.css";
import "./closing.css";
import "./r3.css";
import "./r4.css";
import "./r5.css";
import { Suspense } from "react";
import ClosingClient from "./ClosingClient";

export const metadata = { title: "Section 09 · Closing 시안 | IKEA — UX/UI Redesign Portfolio" };

/* Section 09 Closing: design exploration only (2026-12-21). Not linked from "/" or /proto/portfolio.
   ?v=a|b|c|d|e|h|all picks the variant; ?flow=1 puts the confirmed Payment part right before it. */
export default function Page() {
  return (
    <Suspense>
      <ClosingClient />
    </Suspense>
  );
}
