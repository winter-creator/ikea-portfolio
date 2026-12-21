/* Shared site identity (2026-12-21): used by the root layout (public "/") and the /proto layout (noindex dev and
   regression routes), so both carry the same confirmed title and description. Personal portfolio wording only:
   nothing presents the site as an IKEA service. */
export const SITE_TITLE = "IKEA — UX/UI Redesign Portfolio";
export const SITE_DESCRIPTION =
  "사용자 조사를 바탕으로 IKEA 모바일 앱의 상품 탐색과 구매 경험을 개선한 UX/UI 리디자인 포트폴리오입니다. 개인 포트폴리오 프로젝트이며 IKEA의 공식 서비스가 아닙니다.";
/* Production URL = the Vercel Production domain (user-approved default domain, 2026-12-21). Not a per-deployment URL. */
export const SITE_URL = "https://ikea-portfolio.vercel.app";
