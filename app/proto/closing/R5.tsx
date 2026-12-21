"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { cover } from "../_app/data";

/* Closing R5 (2026-12-21): polish of the user-chosen R4-B direction (a receipt printed TOP → BOTTOM; concept and
   direction are fixed). Four art directions on ONE structure so the comparison is about craft, not layout luck:

     device  : the printer, mounted at the top of the stage — the seam right after the Payment page
     feed    : clips the paper at the slot (static)          ← static graphics
     paper   : moves (stop-go feed), carries the printed lines ← interactive content (live text)
     tail    : the paper's leading edge (cut / tear), curls toward the viewer in B and D

   Print order is physical: a top-mounted head pushes each new line down, so the first line printed (the logo) ends
   lowest and the thanks, printed last, stops nearest the slot as the sheet's headline. data-focus marks the zoom
   targets of the review bar (type / edge / slot). No amount, date, order number, project name or period. */

export type R5Kind = "a" | "b" | "c" | "d" | "dp";
const VALUES = ["찾는 길은 짧게", "고르는 시간은 온전히"];

/* torn thermal edge (B, D): an irregular serration, fixed seed so server and client render the same path */
const TEAR = (() => {
  let s = 7;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let d = "M0 0H600V2";
  for (let x = 600; x > 0;) {
    const w = 5 + r() * 6;
    x = Math.max(0, x - w);
    d += `L${(x + w / 2).toFixed(1)} ${(9 + r() * 5).toFixed(1)}L${x.toFixed(1)} ${(2 + r() * 2).toFixed(1)}`;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 16' preserveAspectRatio='none'><path d='${d}Z'/></svg>`)}")`;
})();

const Check = () => (
  <svg className="r5__check" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M4.5 10.4 8.3 14 15.5 6" />
  </svg>
);

/* feed stops from the real layout: a stop shows a line once its top has passed the slot (downward feed: the part of
   the sheet below -T·H is out). Measured with offsetTop, which ignores the running transform. */
function useFeedStops() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    const sheet = root?.querySelector<HTMLElement>(".r5__sheet");
    const paper = root?.querySelector<HTMLElement>(".r5__paper");
    if (!root || !sheet || !paper) return;
    const H = paper.offsetHeight;
    const top = (sel: string, i = 0) => (sheet.querySelectorAll<HTMLElement>(sel)[i]?.offsetTop ?? 0) / H;
    const k = (f: number) => `${(-(f - 0.012) * 100).toFixed(2)}%`;
    root.style.setProperty("--k1", k(top(".r5__foot")));
    root.style.setProperty("--k2", k(top(".r5__values li", 1)));
    root.style.setProperty("--k3", k(top(".r5__values")));
    root.style.setProperty("--k4", k(top(".r5__thanks")));
  }, []);
  return ref;
}

export function R5({ kind }: { kind: R5Kind }) {
  const ref = useFeedStops();
  return (
    <div
      ref={ref}
      className={kind === "dp" ? "r5 r5--d r5--dp" : `r5 r5--${kind}`}
      style={{ "--tear": TEAR } as CSSProperties}
    >
      <div className="r5__device" data-focus="slot" aria-hidden="true">
        <span className="r5__throat" />
      </div>
      <div className="r5__feed">
        <div className="r5__scene">
          <div className="r5__paper">
            <div className="r5__sheet">
              <span className="r5__perf" aria-hidden="true" />
              <h2 className="r5__thanks" data-focus="type">
                <span>Thank you</span> <span>for your time.</span>
              </h2>
              <ul className="r5__values">
                {VALUES.map((t) => (
                  <li key={t}>
                    <Check />
                    <span>{t}</span>
                    <i aria-hidden="true" />
                  </li>
                ))}
              </ul>
              <div className="r5__foot">
                <Image
                  className="r5__logo"
                  src={cover.logo}
                  alt="IKEA"
                  width={268}
                  height={109}
                  unoptimized
                />
              </div>
            </div>
            {/* leading edge: flat cut in A / C; in B / D a two-segment curl toward the viewer ending in a torn edge */}
            <span className="r5__tail" data-focus="edge" aria-hidden="true">
              <span className="r5__tear" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export const R5A = () => <R5 kind="a" />;
export const R5B = () => <R5 kind="b" />;
export const R5C = () => <R5 kind="c" />;
export const R5D = () => <R5 kind="d" />;
/* D+ (2026-12-22): R5-D unchanged except the outlet — R3-5's plain print slot replaces the printer body */
export const R5DP = () => <R5 kind="dp" />;
