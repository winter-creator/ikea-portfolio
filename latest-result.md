# IKEA Portfolio — Production 배포 및 배포 환경 최종 검증 (2026-12-21)

- 이전 보고서 백업: `.qa/preview/pay/shots/latest-result-r10.md`
- 사용자 승인: Git Push, Vercel Production 배포, Vercel 기본 도메인 사용.
- 이번 작업에서 디자인, 인터랙션, Figma는 변경하지 않았다.

## 0. 배포 전 잔여 정리 (커밋 `713315e`)

**/proto Metadata**
- `app/site.ts`를 새로 만들었다. `SITE_TITLE`, `SITE_DESCRIPTION`, `SITE_URL`을 `/`와 `/proto` layout이 함께 쓴다.
- /proto 페이지 title은 `<기존 라벨> | IKEA — UX/UI Redesign Portfolio` 형식이다.
- description은 확정 문구와 같다. noindex는 유지했다.
- `/`의 metadata와 화면은 바뀌지 않았다. 배포 후 QA에서 section DOM 수와 폰트가 이전과 같았다.

**미사용 CSS**
- `globals.css`에서 `--font-sans: var(--font-geist-sans)`와 `--font-mono: var(--font-geist-mono)`를 제거했다.
- 근거:
  - 두 Geist 변수는 어디에도 정의되어 있지 않다.
  - `font-sans`와 `font-mono` class를 쓰는 곳이 없다.
  - body는 자체 font-family를 쓰고, 포트폴리오는 `.proto` wrapper의 폰트를 쓴다.
- Pretendard와 Noto Sans KR 설정은 바꾸지 않았다. 배포 후 checks에서 앱 텍스트가 모두 Pretendard로 나왔다.

**산출물 검토**
- 보고서 백업 `latest-result-r1…r10`은 의사결정 이력이므로 보존한다.
- 추적 중인 QA 측정 json(30개, 1.6 MB)과 스크립트도 개발 이력이므로 보존한다.
- 스크린샷, trace, 로그(txt)는 .gitignore로 제외되어 있다.
- 5 MB를 넘는 추적 파일은 `public/figma/cover-a49b7.png` 하나다(18 MB). `_app/data.ts`에서 참조하는 사용 에셋이라 유지했다.

**검사**: tsc, ESLint, Production Build 모두 통과했다.

## 1. GitHub Repository URL
- https://github.com/winter-creator/ikea-portfolio
  - 사용자가 지정한 IKEA 포트폴리오 전용 저장소이고 공개 상태다(HTTP 200).
  - ai-share 보고용 workspace 저장소와는 다른 저장소다.
- Push 전 원격은 비어 있었다(ref 없음). 그래서 충돌이 없었고 Force Push도 하지 않았다.
- Push 전 점검 결과:
  - `.env` 파일, `.mcp.json`, `.claude/` 없음.
  - Secret 패턴 0건: figd_, sk-, ghp_, github_pat_, AKIA, private key, xox, api key / token / password 할당문.
  - 폰트 라이선스 `app/proto/_app/fonts/NOTICE.md`(Pretendard OFL 1.1)가 포함되어 있다.
- **확인 필요**: 커밋 author email이 사용자의 개인 Gmail이다. 공개 저장소의 커밋 메타데이터에 노출된다.
  - 이력 재작성은 금지 사항이라 하지 않았다.
  - 앞으로의 커밋은 GitHub noreply 주소로 바꿀 수 있다.

## 2. 최종 Branch 및 Commit Hash
- Branch: `main`. Upstream은 `origin/main`.
- 커밋 순서(추가된 것만): `713315e` 정리 → `f0827c1` Production metadata → 문서 커밋.
  - 문서 커밋 해시는 하단 「커밋 기록」에 적었다.
- 기존 커밋 `086d1f0`, `a99c664`, `613dde6`, `d6a140a`는 그대로 두었다. Force Push, Reset, 이력 삭제는 하지 않았다.

## 3. 최종 Production URL
- **https://ikea-portfolio.vercel.app**
  - Vercel 기본 도메인이다. 배포마다 바뀌는 임시 deployment URL이 아니다.

## 4. Vercel 배포 상태

**연결 방식**
- Vercel Dashboard에서 GitHub 저장소를 Import했다. 사용자가 직접 진행했고 CLI는 설치하지 않았다.
- Framework Next.js, `npm run build`, 환경변수 없음.

**배포 상태 확인**
- 접속 결과:
  - `https://` 200.
  - `http://`는 308로 `https://`에 리다이렉트된다.
  - `Strict-Transport-Security` 헤더가 있다(max-age 2년, preload).
  - `Server: Vercel`, CDN HIT를 확인했다.
- 배포된 커밋 확인(내용 기준):
  - `713315e`의 /proto title 변경이 반영돼 있다.
  - `f0827c1`의 canonical은 Push 후 약 40초 뒤에 응답에 나타났다.
- 한계: Vercel은 외부에 커밋 SHA를 노출하지 않는다.
  - 문서만 바꾼 커밋은 화면이 달라지지 않아 외부에서 구분할 수 없다.
  - Vercel Dashboard → Deployments에서 Production이 최신 `main` 커밋인지 확인해야 한다.

## 5. Metadata 및 공유 이미지 검증 (Production)

| 항목 | 값 |
|---|---|
| title | IKEA — UX/UI Redesign Portfolio, `lang="ko"` |
| description · og · twitter | 「… UX/UI 리디자인 포트폴리오입니다. 개인 포트폴리오 프로젝트이며 IKEA의 공식 서비스가 아닙니다.」 |
| canonical | https://ikea-portfolio.vercel.app/ |
| og:url | https://ikea-portfolio.vercel.app |
| og:image · twitter:image | https://ikea-portfolio.vercel.app/opengraph-image.png (1600×840, 179,680 B, 200, Chrome decode 정상) |
| twitter:card | summary_large_image |
| robots | `/` index, follow · `/proto/*` noindex, nofollow |
| favicon.ico | 200, 1,474 B, 48×48 decode. 16px 렌더 픽셀이 확정 디자인과 같음 |
| icon.svg · apple-icon | 200 · 200 (180×180) |
| localhost 잔존 | 0건 (빌드 HTML과 Production DOM) |

- OG 이미지와 favicon 디자인은 바꾸지 않았다.
- `/robots.txt`는 404다. 요청 범위가 아니어서 만들지 않았다. 각 페이지 robots meta로 색인 정책은 적용되고 있다.

## 6. 전체 8개 Section QA (Production `/`, final-qa2)

**Walk**: 1920×1080, 1440×900, 1536×730

| 항목 | 결과 |
|---|---|
| Section 경로 | cover → showcase → overview → desk → ur → us → insight → pv-main/cat/plp/pdp/pay |
| Drive | 각 68회 |
| Drive 소요 | hook 1159–1285 ms (1920), 1170–1209 (1440), 1164–1210 (1536), p50 1201 ms |
| 설정 duration | 1200 ms |
| 누락 | `missing: []` |
| 오류 | 0 |

- 로컬 Production 결과(68 drives, p50 1202 ms, 같은 duration 집합)와 같다.

**루트 직접 렌더링**
- `/`와 `/proto/portfolio`의 section DOM 수가 같다: cover 427 · showcase 23 · overview 24 · desk 181 · ur 71 · us 157 · insight 71 · preview 1716.
- CSS 7개도 같다.
- 6개 viewport에서 overflowX 0.

**Scroll-linked, Focus, 그래프**
- walk의 section별 drive와 stage가 로컬과 같은 순서와 수로 진행됐다.
- checks, heads, rmall, rmint, use, 820 walk 결과를 로컬과 줄 단위로 비교했다. 차이는 JS chunk 경로(Vercel `static/immutable/`)와 시간 측정값뿐이다.

## 7. Preview 5개 Part · 24개 Annotation QA

| 항목 | 결과 |
|---|---|
| Annotation | 01–24 모두 도달(walk 3 viewport). Reduced Motion과 820에서도 notes 24 |
| Live Device 폰트 | 앱 텍스트가 모두 Pretendard (nonPretendard 0) |
| BNB | icon-only (visibleLabels 0), 활성 rgb(0,136,255). Payment는 BNB 없음 (`bnb:false`, 820 `noBNB`) |
| Guide · 직접 조작 | PLP 13 / PDP 16 / Payment 21 Guide 해제 후 3.3–4.0 s에 복원. PDP 18·19 직접 조작 후 1134로 복귀 |
| Part 헤드 | 5 Part × 4 viewport overflow false, 정렬 desktop right / 820 center (로컬과 같음) |
| 배송 방법 (실제 click·key 입력) | 메뉴 열림, ArrowDown 순환, Enter로 「희망일 배송」 「일반 배송」 선택, 메뉴 닫힘. 데모 선택지 표기 「시연용 선택지 · 실제 배송 옵션과 무관해요」 |
| 수량 (실제 click) | 1 → 2 → 3 → 2. 총 금액 ₩139,900 → 279,800 → 419,700 → 279,800, 총 주문금액 ₩193,810 → 333,710 → 473,610 → 333,710. 수량 1에서 − 비활성. **클릭 중 새 네트워크 요청 0** |
| 결제 외부 요청 | Payment 코드에 fetch, XHR, form action 없음. 시연용 구조 유지 |
| Reduced Motion | rmall same 32/32, 애니메이션 0. Payment RM (3 viewport) demo 없음, pushed 정상 |
| ≤900 정적 | 820: parts flat, stageHooks 0, 애니메이션 0, overflow 없음. int walk 80 step 오류 0 |
| Offscreen Pause | Payment idle 시 running 0, offscreen 0. Cover 상단에서는 Cover 애니메이션 5개만 실행 (로컬과 같음) |

## 8. 실제 배포 환경 성능 (Production `/`, 1920×1080, cold 2회)

| 지표 | r1 | r2 |
|---|---|---|
| TTFB | 54 ms | 49 ms |
| FCP | 1,100 ms | 960 ms |
| LCP (요소) | 1,100 ms (IMG) | 960 ms (IMG) |
| CLS 로드 · walk | 0 · 0.0321 | 0 · 0.0312 |
| Frame p50 / p95 / p99 | 3.3 / 6.7 / 10.0 ms | 3.3 / 6.6 / 6.8 ms |
| 50 ms 초과 · 100 ms 초과 프레임 | 14 · 8 | 13 · 5 |
| LoAF blocking | 0 ms | 0 ms |
| JS heap start → end → back | 7.1 → 20.2 → 16.3 MB | 6.9 → 15.4 → 13.8 MB |
| 요청 | 99 (font 22 / 3,493 KB, img 36 / 1,066 KB, js 10 / 217 KB, css 7 / 56 KB, other 24 / 161 KB) | 같음 |
| 실패 요청 · 깨진 이미지 · 콘솔 오류 | 0 · 0 · 0 | 0 · 0 · 0 |

**Overview** (`ovwarm.sh`, 새 프로필 2회)
- 최초 진입: long frame [274, 90] ms, [277, 97] ms.
- 재진입: 50 ms 넘는 프레임 0, 0.
- Cover 최초 구간에도 53–127 ms 프레임이 4–5개 있다. 첫 그리기 비용으로 추정한다.
- 해결을 위한 변경이나 실험은 하지 않았다(Known Limitation 유지).

## 9. 이전 로컬 Production QA와 비교

| 지표 | 로컬 `next start` | 배포 (Vercel) |
|---|---|---|
| FCP / LCP | 832–948 ms | 960–1,100 ms |
| CLS walk | 0.030–0.034 | 0.031–0.032 |
| p95 | 3.5–6.6 ms | 6.6–6.7 ms |
| > 50 ms 프레임 | 11–13 | 13–14 |
| Overview 최초 진입 | 233–247 ms | 274–277 ms |
| Overview 재진입 | 0 | 0 |
| CSS 전송 | 132 KB | 56 KB (CDN 압축) |
| 요청 수 | 99 | 99 |

- 측정 환경 차이:
  - 로컬은 같은 PC의 서버(TTFB 9 ms)이고, 배포는 인터넷과 Vercel CDN(TTFB ~50 ms)이다.
  - CDN 캐시 상태가 다르다(HIT 확인).
  - 측정 중 PC CPU 부하가 바뀌었다.
  - GPU는 같은 PC의 같은 GPU(D3D11)다.
- FCP 차이(+100–250 ms)는 네트워크 왕복과 폰트·이미지 전송 시간 때문으로 추정한다.
- Overview 최초 진입 차이(+30–40 ms)는 같은 shader 컴파일이고, PC 부하 차이로 추정한다. 재진입은 양쪽 모두 0이다.
- 이 수치는 측정 PC 1대의 개별 결과다. 실제 사용자 전체의 성능으로 일반화하지 않는다.

## 10. QA 리소스 관리 결과
- `.qa/run.sh`로 9회를 하나씩 순서대로 실행했다. 병렬 실행은 없었다.
  - icons 1, final-qa2 1, shipkey 1, qty 1, perf 2, ovwarm 2.
- 테스트 브라우저는 동시에 최대 1개였다. 매 실행 전후 `status.sh`가 instances 0, lock none이었다.
- 사용자 Chrome과 dev 서버(:3000)는 건드리지 않았다.
- 새 스크립트:
  - `.qa/portfolio/qty.sh`: 수량을 실제 click으로 바꾸고 네트워크 요청을 확인한다.
  - `.qa/portfolio/walksum.cjs`: walk 로그를 요약한다.
- 로그(txt)는 .gitignore로 커밋하지 않았다.

## 11. 잔여 Known Limitation
- Overview(와 Cover) 최초 진입 시 GPU shader 컴파일 때문에 274–277 ms 프레임 지연이 1회 생긴다. 새 프로필에서만 발생하고 재진입은 0이다.
- BNB 아이콘 SVG 4개가 `<img>`와 CSS mask에서 이중으로 요청된다. 두 번째 요청은 300 B 재검증이다.
- User Research와 User Survey의 비활성 30% 투명도는 WCAG AA를 통과하지 못한다(사용자 승인 사항).
- `/robots.txt`, `sitemap.xml`이 없다(선택 사항).

## 12. 사용자가 직접 확인해야 할 항목
1. 일반 브라우저 탭에서 favicon이 보이는지 확인한다(headless에는 탭 UI가 없다).
2. SNS 공유 미리보기를 확인한다(카카오톡, Slack, X 등). OG 태그와 이미지 응답은 검증했지만 각 플랫폼 캐시와 렌더링은 직접 봐야 한다.
3. Vercel Dashboard에서 Production deployment가 최신 `main` 커밋(하단 「커밋 기록」의 마지막 해시)인지 확인한다.
4. 커밋 author email(개인 Gmail)의 공개 노출이 괜찮은지 판단한다.
5. 실제 기기(모바일, 다른 GPU)에서 체감을 확인한다.

## 커밋 기록
- `713315e` chore: /proto metadata 통일, Geist 참조 제거
- `f0827c1` feat: Production metadata (metadataBase, canonical, og:url)
- `334739e` docs: 배포 기록 (README URL·성능, SPEC P18, latest-result), qty QA 스크립트
- 이 해시를 기록한 마지막 docs 커밋은 `git log -1`로 확인한다. Production은 Push 시 자동 배포된다.

## 13. 배포 후 수정: PDP 장바구니 버튼 배경 (커밋 `8c6acbd`)

**대상**: Preview → PDP Live Device. Annotation 15의 순서 칩 1(제품 주요정보) 영역에 있는 구매하기 버튼 왼쪽 Cart 아이콘 버튼.

**원인**: 원본 Figma(PDP To-Be 28:717, `Tab Bar Buttons` 54:890)와 비교해 두 가지를 찾았다.
1. 아이콘 PNG(`ic-cartlike.png`, 72×72)에 투명 영역이 없었다. 글리프 뒤에 불투명 #F0F0F0 사각형이 있어서, 원형 버튼 안에 회색 사각형이 보였다.
2. 버튼 값이 원본과 달랐다.

| 항목 | 이전 웹 | 원본 Figma |
|---|---|---|
| 배경 | 흰색 85% | #fff 65% + #ddd color-burn + #f7f7f7 darken. 흰 화면 위에서는 #f7f7f7 |
| 효과 | backdrop blur 16 / saturate 1.6 | Glass 효과 |
| 그림자 | 0 8 24 .14 | 0 8 40 rgba(0,0,0,.12) |
| radius | 22 | 296 |

- Guide 스타일은 원인이 아니다. Annotation 15가 활성(`data-g=o4`)이든 비활성(16, `gaps`)이든 버튼의 계산된 스타일이 같고, Guide 규칙은 이 버튼을 다루지 않는다.

**수정**: `pdp.css .ikd-buy__like`, `PdpApp.tsx`
- 배경 #f7f7f7, radius 296, shadow 0 8 40 rgba(0,0,0,.12). blur는 제거했다.
  - GNB와 PLP capsule이 같은 Figma glass 값을 변환한 방식(`.ika-gnb__actions`, `.ikp-caps`)을 그대로 따랐다.
- 아이콘은 Figma 원본 vector로 바꿨다(`ic-cartlike.svg`, 28 frame, 검정 2px 선, 투명 배경). 기존 PNG는 삭제했다(배포에서 404 확인).
- 아이콘 형태와 위치는 바뀌지 않았다. 글리프 범위가 이전 12.3–31.7 × 12.7–32.3, 이후 13–31 × 12–32로, 차이가 1 px 이내다.
- 구매하기 버튼, 순서 칩 1–4, 연결선, Guide, Stage 전환과 timing은 변경하지 않았다. 공통 스타일과 다른 Part도 건드리지 않았다.
- Figma의 Glass 굴절 효과는 CSS로 재현하지 않았다. 기존 GNB와 PLP 버튼도 같은 방식이다.

**검증**
- tsc, ESLint, Production Build 통과.
- 같은 화면을 3개 환경에서 비교했다: 수정 전(배포 버전), 수정 후(로컬 prod), 재배포 후(Production).
  - 상태: 1920×1080, Annotation 15 Guide 활성(o4)과 16(Guide 비활성).
  - 스크린샷: `.qa/portfolio/crop-{before,after,deploy}-a15/a16.png` (커밋 제외)
- 회색 사각형이 사라졌다. Figma 원본 bar 스크린샷과 비교해 형태가 일치한다.
- Production 재배포 확인:
  - Push 후 약 40초에 새 SVG가 200으로 응답했다.
  - 계산된 스타일: bg rgb(247,247,247), shadow 0 8 40 .12, radius 296px, img 28 at (8,8).
  - 콘솔 오류 0.
- 이번 변경 범위가 버튼 하나여서 전체 QA는 다시 실행하지 않았다.
- QA 리소스:
  - run.sh로 순차 3회 실행했고, 종료 후 테스트 브라우저 0이었다.
  - 직접 띄운 로컬 서버(:3100)는 종료했다. 실수로 `&`로 띄운 1개는 PID로 종료했다.
- 범위 밖: Design Refinement 파일의 Preview 동기화 페이지(95:646)에는 이전 웹 값과 회색 이미지가 남아 있다. Figma는 수정하지 않았다.

## 14. Figma 동기화: PDP Cart 버튼 (사용자 확정, 2026-12-21)

**대상**: Design Refinement `1cyTMbTVQECCp5zbINgGSu`, 최종 동기화 페이지 95:646, Part · Product Detail Page.

**변경 node**

| 상태 | Button | 제거한 PNG frame | 새 Icon frame / Vector |
|---|---|---|---|
| 15 · 순서 칩 1 — 제품 주요정보 (100:770) | 102:2800 | 102:2801 | 130:774 / 130:775 |
| 15 · 순서 칩 3 — 상품평 (100:774) | 102:3330 | 102:3331 | 130:776 / 130:777 |
| 15 · 순서 칩 4 — 관련상품 (100:778) | 102:3863 | 102:3864 | 130:778 / 130:779 |

**적용 값**: 확정된 웹 구현과 같다.

| 항목 | 이전 | 이후 |
|---|---|---|
| Button | 44×44, radius 22 | 44×44, radius 296 |
| 배경 | 흰색 85% | #F7F7F7 |
| 효과 | background blur 32 + shadow 0 8 24 14% | Drop Shadow X 0 / Y 8 / Blur 40 / Spread 0 / 검정 12% |
| Icon | 24px PNG(불투명 사각형 배경 포함) | 원본 To-Be 54:893의 vector(편집 가능). 28×28 frame을 (8,8)에 중앙 정렬(GRID CENTER). 검정 2px stroke, round cap/join, 배경 없음 |

- 이전 blur 32는 원본 효과가 아니라 예전 웹 값을 동기화한 것이어서 제거했다.
- Glass 굴절 효과는 웹에도 없어서 추가하지 않았다.
- 원본 To-Be 파일은 수정하지 않았다.

**검증**
- 3개 버튼 모두 44×44, 위치 (0,0), Icon (8,8) 28×28, Vector 17×18 at (6,5). 원본 54:893 및 웹과 같다.
- 바(356×44 at 18,719)와 구매하기 CTA(56,0, 300×44)는 변경되지 않았다.
- 수정 전후 바 스크린샷을 비교했다. 회색 사각형이 사라졌고, 수정 후 모습이 Production 웹(`crop-deploy-a15.png`)과 같다.
- 작업 중 오류 1건: 아이콘을 넣을 때 GRID에 행이 하나 추가되어 버튼이 44×88이 됐다. 아이콘을 0행으로 옮기고, 1행(44)으로 되돌린 뒤 크기를 다시 맞춰 해결했다. 최종 값은 위 검증 결과와 같다.
- 범위 밖이라 변경하지 않음: Payment Part 안에 opacity 0으로 숨어 있는 PDP 레이어의 버튼 102:4169. 아이콘이 없고 화면에 보이지 않는다.
- 웹 코드 변경, 웹 QA, 재배포는 하지 않았다. 이 문서 커밋은 로컬에만 있고 Push하지 않았다(Push하면 Vercel이 자동으로 재배포한다).
