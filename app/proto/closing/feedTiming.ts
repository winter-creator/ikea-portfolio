/* Closing R5-D+ print timing (comparison 2026-12-22; B Balanced 2800ms CONFIRMED by the user 2026-12-23 = FINAL,
   used by the portfolio section; A / C / base stay for the comparison page only).
   The feed keeps the confirmed stop-go motion of one paper transform (r5.css r5-feed, stops --k1…--k4 measured at
   runtime). Each timing is written in absolute ms per segment instead of scaling the 4000ms baseline: a thermal
   printer feeds at a near-constant speed and what changes between a fast and a slow slip is mostly the pauses. So the
   feed segments get only slightly faster from C to A, while the reading hold on the values and the beat on the thanks
   carry most of the difference.

     delay  after arrival (the section has landed), before the paper moves
     F1     edge + logo out (first stop)          H1  hold
     F2     value 2 out                           H2  hold
     F3     value 1 out                           H3  the values read on their own
     F4     the thanks feeds out (longest feed)   H4  the thanks holds at the slot
     F5     blank feed + perforation, a hair of overshoot   S  settle → final still

   "base" is the R5 baseline (r5.css: 4000ms animation, 200ms delay), kept for comparison. */
export type Timing = "a" | "b" | "c" | "base";
type Seg = { delay: number; F1: number; H1: number; F2: number; H2: number; F3: number; H3: number; F4: number; H4: number; F5: number; S: number };

export const TIMINGS: { id: Timing; label: string; total: number; seg: Seg | null }[] = [
  { id: "a", label: "A 2200 Compact", total: 2200, seg: { delay: 80, F1: 260, H1: 60, F2: 160, H2: 60, F3: 160, H3: 520, F4: 340, H4: 160, F5: 260, S: 140 } },
  { id: "b", label: "B 2800 Balanced", total: 2800, seg: { delay: 120, F1: 300, H1: 100, F2: 180, H2: 100, F3: 180, H3: 740, F4: 400, H4: 220, F5: 300, S: 160 } },
  { id: "c", label: "C 3400 Deliberate", total: 3400, seg: { delay: 160, F1: 340, H1: 160, F2: 200, H2: 140, F3: 200, H3: 900, F4: 460, H4: 320, F5: 340, S: 180 } },
  { id: "base", label: "4000 기준", total: 4200, seg: null },
];
export const DEFAULT_TIMING: Timing = "b";
/** the confirmed timing (user decision 2026-12-23) */
export const FINAL_TIMING: Timing = "b";

const ORDER = ["F1", "H1", "F2", "H2", "F3", "H3", "F4", "H4", "F5", "S"] as const;
const POS = ["var(--k1)", "var(--k1)", "var(--k2)", "var(--k2)", "var(--k3)", "var(--k3)", "var(--k4)", "var(--k4)", "0.4%", "0"];
const animMs = (s: Seg) => ORDER.reduce((n, k) => n + s[k], 0);

/** keyframes + rule of the given timings (default: every timing except the baseline, which stays in r5.css).
    The final section (ClosingSection.tsx) uses feedCss(["b"]) only. */
export const feedCss = (ids: Timing[] = TIMINGS.filter((t) => t.seg).map((t) => t.id)) =>
  TIMINGS.filter((t) => t.seg && ids.includes(t.id))
  .map(({ id, seg }) => {
    const s = seg!;
    const D = animMs(s);
    let t = 0;
    const frames = ORDER.map((k, i) => {
      t += s[k];
      return `${((t / D) * 100).toFixed(3)}% { transform: translateY(${POS[i]}); }`;
    });
    return (
      `@keyframes r5-feed-${id} { 0% { transform: translateY(-101%); } ${frames.join(" ")} }\n` +
      `.cl[data-in="true"][data-timing="${id}"] .r5__paper { animation: r5-feed-${id} ${D}ms cubic-bezier(0.35, 0, 0.35, 1) ${s.delay}ms both; }`
    );
  })
  .join("\n");
export const FEED_CSS = feedCss();

/** review-state times (animation currentTime, delay included): middle of the values hold / of the thanks hold */
export function phaseOf(t: Timing): { value: number; thanks: number } | null {
  const s = TIMINGS.find((x) => x.id === t)?.seg;
  if (!s) return null;
  const v0 = s.delay + s.F1 + s.H1 + s.F2 + s.H2 + s.F3;
  const t0 = v0 + s.H3 + s.F4;
  return { value: Math.round(v0 + s.H3 / 2), thanks: Math.round(t0 + s.H4 / 2) };
}

/** segment boundaries in ms from arrival (QA reference, report) */
export function timelineOf(t: Timing) {
  const s = TIMINGS.find((x) => x.id === t)?.seg;
  if (!s) return null;
  let n = s.delay;
  const out: Record<string, [number, number]> = { delay: [0, s.delay] };
  for (const k of ORDER) out[k] = [n, (n += s[k])];
  return out;
}
