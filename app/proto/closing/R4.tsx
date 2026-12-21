"use client";

import Image from "next/image";
import { cover } from "../_app/data";

/* Closing R4 (2026-12-21): detail refinement of the user-chosen R3-5 Receipt concept (R3-5 stays as the baseline).
   Fixed: "Thank you for your time." last and clearest, white page, core value → thanks in print order, no project name
   or period, no invented amount / date / order number. Every variant prints by moving the PAPER (the slot clips it),
   never by growing a box or fading text: what is printed first leaves the slot first. Timings are first-pass values. */

const VALUES = ["찾는 길은 짧게", "고르는 시간은 온전히"]; // the confirmed core value, split into its two clauses

/* Review states (ms from arrival) for the bar's "출력 전 / 가치 / 감사 / 정지" buttons and QA: value = both value
   lines out, thanks not yet; thanks = the thanks out, the end of the receipt still inside. */
export const PHASE_MS: Record<string, { value: number; thanks: number }> = {
  r3r: { value: 1300, thanks: 2050 },
  r4a: { value: 2050, thanks: 3200 },
  r4b: { value: 2050, thanks: 3200 },
  r4c: { value: 2050, thanks: 3200 },
  r5a: { value: 2050, thanks: 3200 },
  r5b: { value: 2050, thanks: 3200 },
  r5c: { value: 2050, thanks: 3200 },
  r5d: { value: 2050, thanks: 3200 },
  r5dp: { value: 2050, thanks: 3200 },
};

function Thanks({ className }: { className: string }) {
  return (
    <h2 className={`r4__thanks ${className}`}>
      <span>Thank you</span> <span>for your time.</span>
    </h2>
  );
}

const Check = () => (
  <svg className="r4__check" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3.5 8.4 6.6 11.4 12.5 4.8" />
  </svg>
);

/* R4-A · Photorealistic: the page itself is the printer. Thermal paper (fine grain, a cross-curl on the long edges, a
   leading edge that lifts a little) feeds UP out of a recessed slot in stop-go steps, one printed line at a time.
   Print is monochrome like a real thermal head (the logo too); a tear-off perforation with edge notches is the last
   thing to leave the slot. Reading order top → bottom = print order. */
export function R4A() {
  return (
    <div className="r4 r4a">
      <span className="r4a__slot" aria-hidden="true" />
      <div className="r4a__feed">
        <div className="r4a__paper">
          <Image className="r4a__logo" src={cover.logo} alt="IKEA" width={268} height={109} unoptimized />
          <hr />
          <ul className="r4a__items">
            {VALUES.map((t) => (
              <li key={t}>
                <span>{t}</span>
                <i aria-hidden="true" />
                <Check />
              </li>
            ))}
          </ul>
          <hr />
          <Thanks className="r4a__thanks" />
          <span className="r4a__perf" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

/* R4-B · Editorial: the receipt arrives from above, continuing the Payment page's downward read. A top-mounted printer
   pushes each new line DOWN, so the first line printed ends lowest: the logo signs off at the bottom, the core value
   sits above it, and the thanks, printed last, stops right under the slot as the headline of the sheet. Flat white
   sheet, hairline rules, large left-aligned type; the perforation at the slot marks the end. */
export function R4B() {
  return (
    <div className="r4 r4b">
      <div className="r4b__feed">
        <div className="r4b__paper">
          <span className="r4b__perf" aria-hidden="true" />
          <Thanks className="r4b__thanks" />
          <ul className="r4b__items">
            {VALUES.map((t) => (
              <li key={t}>
                <Check />
                {t}
              </li>
            ))}
          </ul>
          <Image className="r4b__logo" src={cover.logo} alt="IKEA" width={268} height={109} unoptimized />
        </div>
      </div>
      <span className="r4b__slot" aria-hidden="true" />
    </div>
  );
}

/* R4-C · Sculptural: a white printer block on the floor, modelled only by light (no outlines, no texture). The paper
   rises out of the slot on its top face and its leading edge rolls back as it grows (a real 3D curl, two segments);
   a soft contact shadow grounds the block. Same print order as A, quieter type, colour logo, blue ticks. */
export function R4C() {
  return (
    <div className="r4 r4c">
      <div className="r4c__block" aria-hidden="true">
        <span className="r4c__top">
          <span className="r4c__slot" />
        </span>
        <span className="r4c__front" />
      </div>
      <div className="r4c__feed">
        <div className="r4c__scene">
          <div className="r4c__paper">
            <span className="r4c__curl" aria-hidden="true">
              <span className="r4c__curl2" />
            </span>
            <Image className="r4c__logo" src={cover.logo} alt="IKEA" width={268} height={109} unoptimized />
            <ul className="r4c__items">
              {VALUES.map((t) => (
                <li key={t}>
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
            <span className="r4c__rule" aria-hidden="true" />
            <Thanks className="r4c__thanks" />
            <span className="r4c__perf" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
