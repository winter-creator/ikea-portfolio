import "../../hybrid/hybrid.css";
import "../../showcase/showcase.css";
import "../user-research.css"; // shared C+ rules first: original rule order kept
import "./user-refinement.css";
import UserRefinementClient from "./UserRefinementClient";

export const metadata = { title: "Section 03 · User Research — 디자인 비교 (임시) | IKEA — UX/UI Redesign Portfolio" };

export default function Page() {
  return <UserRefinementClient />;
}
