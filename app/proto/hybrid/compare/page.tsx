import "../hybrid.css";
import "./compare.css";
import CompareClient from "./CompareClient";

export const metadata = { title: "Prototype 2 · Cover 비교 (임시) | IKEA — UX/UI Redesign Portfolio" };

/* Temporary design-comparison page. Renders the real Prototype 02 page and toggles
   candidate Cover changes through scoped CSS overrides (compare.css). Delete this folder
   once the changes are decided. */
export default function Page() {
  return <CompareClient />;
}
