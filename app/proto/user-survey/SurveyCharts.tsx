"use client";

import type { CSSProperties } from "react";
import { BODY, GROUPS, INDEX, QN, type RankQ, type ScaleQ } from "./survey-data";

/* Section 04 · User Survey — shared parts (moved unchanged from refinement/SurveyRefinementClient.tsx, 2026-12-16) used by
   the comparison page and the FINAL section (UserSurvey.tsx). */

export function Index({ id }: { id: string }) {
  return (
    <h2 className="us-index" id={id}>
      <span>{INDEX.number}</span>
      <span className="us-index__t">{INDEX.title}</span>
    </h2>
  );
}
export function Body({ className = "us-body" }: { className?: string }) {
  return (
    <p className={className}>
      {BODY[0]}
      <br />
      {BODY[1]}
    </p>
  );
}
/** stated values only; other bars are "미표기" (their height is the original geometry, never a number) */
export function SrTable({ q }: { q: ScaleQ | RankQ }) {
  return (
    <table className="us-sr">
      <caption>{q.q}</caption>
      <tbody>
        {q.options.map((o) => (
          <tr key={o.label}>
            <th scope="row">{o.label}</th>
            <td>{o.stated ?? "수치 미표기"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export function QHead({ q, size }: { q: ScaleQ | RankQ; size?: "l" }) {
  return (
    <figcaption className={`us-q${size ? ` us-q--${size}` : ""}`}>
      <span className="us-q__n">{QN[q.id]}</span>
      <span className="us-q__t">{q.q}</span>
    </figcaption>
  );
}
/** vertical distribution (Q1 / Q3): the original axis ticks; bar height = original px / axis px (zero baseline kept) */
export function VBars({ q, size }: { q: ScaleQ; size?: "l" }) {
  return (
    <figure className={`us-v${size ? ` us-v--${size}` : ""}`} style={{ "--n": q.options.length, "--iv": q.ticks.length - 1 } as CSSProperties}>
      <QHead q={q} size={size} />
      <div className="us-v__plot" aria-hidden="true">
        <ol className="us-v__ticks">
          {q.ticks.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        <ol className="us-v__bars">
          {q.options.map((o, i) => (
            <li key={o.label} data-key={i === q.key || undefined} style={{ "--h": o.px / q.axisPx } as CSSProperties}>
              {o.stated && <span className="us-v__val">{o.stated}</span>}
              <span className="us-v__bar" />
            </li>
          ))}
        </ol>
        <ol className="us-v__labels">
          {q.options.map((o) => (
            <li key={o.label}>{o.label}</li>
          ))}
        </ol>
      </div>
      <SrTable q={q} />
    </figure>
  );
}
/** horizontal ranking (Q2 / Q4): bar length = stated % on one 0–50% scale for every chart (equal % = equal length) */
export function HBars({ q, size }: { q: RankQ; size?: "l" }) {
  return (
    <figure className={`us-h${size ? ` us-h--${size}` : ""}`}>
      <QHead q={q} size={size} />
      <ol className="us-h__rows">
        {q.options.map((o, i) => (
          <li key={o.label} data-key={i === 0 || undefined}>
            <span className="us-h__l">{o.label}</span>
            <span className="us-h__v">{o.stated}</span>
            <span className="us-h__bar" style={{ "--w": o.pct / 50 } as CSSProperties} />
          </li>
        ))}
      </ol>
    </figure>
  );
}
export function Chart({ q, size }: { q: ScaleQ | RankQ; size?: "l" }) {
  return q.kind === "scale" ? <VBars q={q} size={size} /> : <HBars q={q} size={size} />;
}
export function GroupLabel({ n, name }: { n: string; name: string }) {
  return (
    <h3 className="us-group">
      <span className="us-group__n">{n}</span>
      {name}
    </h3>
  );
}
export function FocusGroups() {
  return (
    <>
      {GROUPS.map((g) => (
        <section key={g.n} className="usa-row usf-g" data-group aria-label={g.name}>
          <GroupLabel n={g.n} name={g.name} />
          <div className="usa-pair">
            {g.qs.map((q) => (
              <Chart key={q.id} q={q} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
