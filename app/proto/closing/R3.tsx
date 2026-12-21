"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { cover } from "../_app/data";

/* Closing R3 (2026-12-21, user feedback round 3): five independent graphic concepts on WHITE. The final message of
   every variant is "Thank you for your time." (user-confirmed). No project name / period credit. Brand colours only as
   accents. Timings are first-pass values (to be tuned after the design is chosen); each variant plays once on arrival
   and stops on a still frame where the thanks is the clearest element. Base styles = final frame (Reduced Motion /
   ≤ 900px show it as is). */

type P = { narrow?: boolean; on?: boolean; still?: boolean };
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Thanks({ at, className = "" }: { at: number; className?: string }) {
  return (
    <h2 className={`r3__thanks cl-rise ${className}`} style={d(at)}>
      Thank you for your time.
    </h2>
  );
}

/* R3-1 · Flatpack: the journey opened a flat-pack box at the Cover; here the box is closed and taped.
   Graphic → thanks: the box closes first (flaps, then the blue tape), the thanks lands under the sealed box. Thanks only. */
export function Flatpack() {
  return (
    <div className="r3 r3f">
      <div className="r3f__scene" aria-hidden="true">
        <div className="r3f__box">
          <span className="r3f__face r3f__face--front" />
          <span className="r3f__face r3f__face--side" />
          <span className="r3f__face r3f__face--left" />
          <span className="r3f__face r3f__face--back" />
          <span className="r3f__flap r3f__flap--back" />
          <span className="r3f__flap r3f__flap--front" />
          <span className="r3f__tape" />
        </div>
      </div>
      <Thanks at={2000} />
    </div>
  );
}

/* R3-2 · Lights Out: the Overview pendant. While it is lit, the core value sits in its light; the lamp switches off,
   the value goes with the light and only the thanks remains on the white page. Sequence: value → thanks. */
export function LightsOut({ narrow }: P) {
  return (
    <div className="r3 r3l">
      <div className="r3l__lamp" aria-hidden="true">
        <span className="r3l__cord" />
        <span className="r3l__glow" />
        <Image className="r3l__img" src="/overview/pendant-photo-off.png" alt="" width={408} height={258} loading="eager" unoptimized />
        {/* original PNGs (white 254–255 ground): the optimiser's lossy re-encode left a visible box around the shade */}
        <Image className="r3l__img r3l__on" src="/overview/pendant-photo.png" alt="" width={408} height={258} loading="eager" unoptimized />
      </div>
      <div className="r3l__stage">
        <p className="r3l__value">
          찾는 길은 짧게,
          {narrow ? " " : <br />}
          고르는 시간은 온전히.
        </p>
        <Thanks at={2100} className="r3l__thanks" />
      </div>
    </div>
  );
}

/* R3-3 · Final Stop: the route, reduced to one line, comes down from the top of the page (the reading direction) and
   stops at its terminus; nothing continues below it except the thanks. No stops, no part names. Thanks only. */
export function FinalStop() {
  return (
    <div className="r3 r3s">
      <span className="r3s__line" aria-hidden="true" />
      <span className="r3s__stop" aria-hidden="true" />
      <Thanks at={1500} />
    </div>
  );
}

/* R3-4 · Assembly Complete: one manual gesture, not a manual page. A hex key turns the last screw two quarter turns;
   a blue ring closes around the tightened screw; the thanks follows. Thanks only. */
export function Assembly() {
  return (
    <div className="r3 r3k">
      <svg className="r3k__art" viewBox="-120 -120 240 240" aria-hidden="true">
        <circle className="r3k__done" r="70" pathLength={1} />
        <circle className="r3k__head" r="44" />
        <path className="r3k__socket" d="M0 -17 L14.7 -8.5 L14.7 8.5 L0 17 L-14.7 8.5 L-14.7 -8.5 Z" />
        <g className="r3k__key">
          {/* invisible 236px disc centred on the screw: makes the group's fill-box centre = the rotation axis */}
          <circle r="118" fill="none" />
          <path d="M0 0 H104 Q114 0 114 -10 V-30" />
        </g>
      </svg>
      <Thanks at={2300} />
    </div>
  );
}

/* R3-5 · Receipt (new concept): a commerce journey ends with a receipt, and a receipt ends with a thank-you. It prints
   out of a slot line by line (top first): two lines of what the redesign set out to do, then the thanks as the receipt's closing line, the
   largest type on the slip; a torn edge marks the end. Hierarchy: value (small, muted) → thanks (primary). */
export function Receipt() {
  return (
    <div className="r3 r3r">
      <span className="r3r__slot" aria-hidden="true" />
      <div className="r3r__paper">
        <div className="r3r__slip">
          <Image className="r3r__logo" src={cover.logo} alt="IKEA" width={268} height={109} unoptimized />
          <hr />
          <ul className="r3r__items">
            <li>찾는 길은 짧게</li>
            <li>고르는 시간은 온전히</li>
          </ul>
          <hr />
          <h2 className="r3__thanks r3r__thanks">Thank you for your time.</h2>
          <svg className="r3r__code" viewBox="0 0 120 24" preserveAspectRatio="none" aria-hidden="true">
            {[0, 3, 5, 9, 12, 14, 18, 23, 25, 28, 33, 35, 38, 42, 45, 49, 51, 55, 58, 63, 65, 68, 72, 75, 79, 82, 86, 88, 92, 96, 99, 103, 105, 109, 112, 116].map((x, i) => (
              <rect key={x} x={x} width={i % 3 ? 1.4 : 2.6} height="24" />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
