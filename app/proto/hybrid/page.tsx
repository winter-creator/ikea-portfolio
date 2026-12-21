import "./hybrid.css";
import HybridClient from "./HybridClient";

export const metadata = { title: "Prototype 2 · Flatpack Route | IKEA — UX/UI Redesign Portfolio" };

export default function Page() {
  // Cover assembly: sticky + scroll-linked + auto-complete (1200ms) — approved via /proto/hybrid/compare
  return <HybridClient coverAuto={1200} />;
}
