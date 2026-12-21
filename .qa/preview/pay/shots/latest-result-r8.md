# IKEA Portfolio — Figma 최종 반영 및 배포 전 QA (2026-12-21)

이전 보고서 백업: `.qa/preview/pay/shots/latest-result-r7.md`. **실제 배포는 진행하지 않음** (사용자 승인 대기).

## 1. Figma 최종 변경사항 확인 (읽기 전용, 재생성·재동기화 없음)

파일 `1cyTMbTVQECCp5zbINgGSu`, Preview 페이지 `95:646` ("Preview Refinement — Final sync 2026-12-19"). 전체 페이지 8개(Refinement 7 + Preview).

| 항목 | Figma 실측 | 결과 |
|---|---|---|
| Live Device 텍스트 | 10개 Device, TEXT 685개 전부 Pretendard(세그먼트 기준) | 사용자 복원 확인 |
| Pretendard SemiBold | 122 세그먼트 | 사용자 복원 확인 |
| 102:289 | 「놀이텐트」, Pretendard Medium | 수정 확인 |
| Device 밖 포트폴리오 텍스트 | 379개 전부 Noto Sans KR | 유지 확인 |
| Part Head 본문 | Noto Sans KR Medium 16 / lh 150% / ls −3% / LEFT. Category·PLP·PDP·Payment 문단 줄바꿈과 빈 줄 | 이전 반영 구조와 동일 |
| Main home 본문 | 수동 줄바꿈 없음, 폭 520 | 변경 없음 |

추가 디자인 변경은 없음 (사용자 확인대로 Preview 본문 문단 구분만).

## 2. 웹 반영 — 이번 작업 vs 기존 구현

| 항목 | 상태 |
|---|---|
| Preview 5개 Part 본문·문단 구분 (`preview-data.ts` intro2) | **기존 구현** — Figma 본문과 글자 단위 일치 확인 |
| PLP 「보고.,」 | **기존 구현** — 원본 카피의 오타. Figma와 웹 모두 그대로 유지 (변경하지 않음) |
| line-height 1.5, 문단 간격 24px | **기존 구현** (`--pv-tx-lh`, `--pv-in-gap`) |
| Live Device Pretendard·노드별 weight | **기존 구현** — 웹 실측: 앱 7개 화면 비-Pretendard 텍스트 0, 400·500·600·700 4종 loaded |
| 「놀이텐트」 | **기존 구현** (`_app/data.ts`) |
| Part Head 웹 우측 정렬 | **기존 유지** (사용자 결정) |
| 이번 단계 신규 반영 | 디자인 변경 없음. 성능 수정 2건만 (4장) |

1920 줄 수 (웹/Figma): Category 2/2·2/2, PLP 2/2·1/1, PDP 2/2·2/2, Payment 2/2, Main 2(Figma 520폭에서도 2줄) → **1920에서 Figma와 다른 Part 없음**.
1440·1536은 자연 줄바꿈 (예: PLP 3·2, Payment 4줄). 문단 순서와 위계는 유지되고 overflow는 없음. 820: 줄 구조가 Figma와 동일하고 가운데 정렬.

## 3. 8개 섹션 최종 QA (production build, `:3100`)

`bash .qa/run.sh .qa/portfolio/final-qa.sh` — 브라우저 1개, 순차 실행. 원본: `.qa/portfolio/final-qa-prod.txt`.

| 검사 | 1920×1080 | 1440×900 | 1536×730 |
|---|---|---|---|
| 정방향+역방향 walk (Cover→Preview→Cover) | 69 drive | 69 | 69 |
| 섹션 Auto Complete 실측 | 1200–1248 ms | 1200–1206 | 1200–1205 |
| 주석 01–24 도달 | 24 | 24 | 24 |
| 콘솔·페이지 오류 | 0 | 0 | 0 |

- **Cover~Insight** (조립, Spotlight·Formation, Pendant Light Reveal, Unit Chart Count-up, Editorial Highlight, Survey, Persona Stage): drive가 모두 확정 1200 ms Sine으로 실행됨. 단축 drive(1159–1198)는 기존 설계상 잔여 거리 보정이며 이전 라운드와 동일.
- **Preview 5 Part**: rail stage 16개를 RM에서 모두 즉시 최종 상태로 표시(16/16), 움직임 0.
- **Payment RM** (3 viewport): 5 step 모두 1.6 s 시점 애니메이션 0, 데모 없음. 배송 메뉴 직접 조작 동작.
- **Guide 해제·복원**: PLP 13, PDP 16, Payment 21 모두 복원됨 (3.3–4.0 s).
- **Reduced Motion 1920**: running animation 최대 0, 주석 24, overflow-x 없음.
- **≤900 정적 Preview (820×1000)**: 4개 Part flat, 주석 24, 애니메이션 0, overflow-x 없음. walk에서 stage drive 없이 native scroll.
- **폰트**: Live Device 7개 화면 비-Pretendard 텍스트 0.
- **BNB/GNB 공통 디자인, 앱 내 직접 조작**: 이번에 시각 비교 스크린샷을 새로 찍지 않음. 이전 라운드 확인분 + 위 walk·RM·guide 자동 검사로 회귀 여부만 확인함.

## 4. 성능 (1920×1080, 같은 프로브 `.qa/portfolio/perf.js`, cold load 1회 + 전체 정·역방향 walk)

### 수정 2건
1. **Geist 폰트를 root layout에서 starter page(`/`)로 이동** — 포트폴리오에서 쓰지 않는 Geist·Geist Mono woff2 3개가 모든 route에서 preload되고 있었음.
2. **화면 밖 무한 루프 일시정지** (`app/proto/portfolio/OffscreenPause.tsx`, `portfolio.css`) — Cover `hy-breathe`×4, Cover 앱 `ika-marquee`, Insight `isf-float`×3가 방문 내내 계속 실행되고 있었음. 섹션이 화면에서 반 뷰포트 이상 벗어나면 `animation-play-state: paused`로 멈춤. 화면 안에서는 애니메이션과 타이밍이 그대로이고, 다시 들어오면 멈춘 지점부터 이어짐. Preview는 기존 `data-off` 방식 유지.

### Production 전/후

| 지표 | 전 | 후 |
|---|---|---|
| TTFB / FCP / LCP | 9 / 972 / 1156 ms | 11 / 920 / 1116 ms (1회 측정, 차이는 오차 범위로 판단) |
| CLS 로드 / walk 전체 | 0 / 0.031 | 0 / 0.030 |
| 폰트 요청 | 24개 3,545 KB | **22개 3,493 KB** (Geist 3개 −52 KB) |
| 전체 리소스 | 101 | 100 |
| 실패 요청 / 깨진 이미지 / 과대 이미지 | 0 / 0 / 0 | 0 / 0 / 0 |
| Payment에 머무를 때 실행 중 애니메이션 | 8 (전부 화면 밖) | **0** |
| 최상단에 머무를 때 화면 밖 실행 | 4 | 1 (Cover 앱 내부 모듈, 같은 섹션이라 의도대로 유지) |
| walk 프레임 p50 / p95 / p99 | 3.3 / 6.7 / 10.0 ms | 3.3 / 6.6 / 6.9 ms |
| >50 ms 프레임 | 11 | 11 |
| Long Animation Frame blocking | 0 ms | 0 ms |
| JS heap 시작 → 끝 도달 → 복귀 | 6.9 → 27.0 → 13.5 MB | 7.2 → 30.9 → 16.0 MB |

- heap은 walk 후 시작값의 약 2배에서 머물지만, 정·역방향을 반복해도 계속 늘어나지 않음(복귀 시 감소). 전/후 차이는 GC 시점 차이로 보며 개선이나 악화로 주장하지 않음. DOM 노드 수는 walk 전후 동일(2,731→2,731).
- p99 개선(10.0→6.9)은 1회 측정이라 효과로 단정하지 않음.

### Dev 비교 (같은 프로브, `:3000`)
TTFB 407, FCP/LCP 1468 ms, JS 20개 1,001 KB(prod 11개 212 KB), heap 19.8→44.3→32.3 MB, p95 10.1 ms. Dev 수치는 배포 성능 판단에 쓰지 않음.

### 측정만 하고 수정하지 않은 것
- **Pretendard 4종 약 3.1 MB** (woff2, 서브셋 없음): 2026-12-19 결정(Figma 카피 수정 시 fallback 방지를 위해 전체 글리프 유지)에 따른 것. 전체 전송량의 최대 항목.
- **>50 ms 프레임 약 11회**: Cover 진입, Overview 첫 진입(최대 270–283 ms), Preview Part 진입 시 1회씩. 첫 진입 시 이미지 디코드·레이어 생성으로 추정(원인 미확정). LoAF blocking 0 ms로, 스크립트 원인은 아님.
- **SVG 4개 중복 요청**: 탭 아이콘을 `<img>`와 CSS mask `url()`로 각각 요청. 아이콘이 작아 영향 미미.
- **walk 중 CLS 0.03**: Desk Count-up 숫자, User Research 텍스트, Preview Category pill. 모두 사용자 입력 후 확정 인터랙션의 이동이며 Good 기준(0.1) 이내.

## 5. Production build 결과
- `npx tsc --noEmit`: 통과.
- `npm run lint` (`eslint`): 통과. `.qa/**`(브라우저 eval·node QA 스크립트, 앱 빌드 대상 아님)를 ignore에 추가. 추가 전에는 `.qa` 스크립트에서 145건이 나왔고 `app/`은 0건.
- `npm run build` (Next 16.5.1 Turbopack): 성공. 18 route 모두 Static. 수정 후 재빌드도 성공.
- 콘솔 오류 0 (prod walk 3회, checks, dev perf).

## 6. 미해결 사항 및 배포 전 주의사항
- **Pretendard 서브셋** 여부는 사용자 결정 사항. 서브셋하면 전송량이 크게 줄지만, 이후 카피를 수정할 때 글리프 누락 위험이 있음.
- `app/layout.tsx`의 metadata가 아직 "Create Next App"임. 포트폴리오 route는 자체 title이 있으나 root `/`는 starter page 그대로임. 배포 전에 `/`를 `/proto/portfolio`로 연결할지 결정 필요.
- 배포 URL에 `/proto/...` 경로가 그대로 노출됨. 경로 정리 여부 결정 필요.
- git: 커밋 이력이 없고 `app/proto/`·`public/*` 등이 untracked 상태. 배포 플랫폼 연결 전 커밋 필요. 루트의 QA 스크린샷 png 3개는 커밋 대상에서 제외 권장.
- BNB/GNB 공통 디자인과 앱 내 직접 조작은 이번 라운드에서 시각 비교를 새로 하지 않음(자동 회귀 검사만).

## 7. 최종 URL (로컬, 배포 전)
- 통합 포트폴리오: `http://localhost:3000/proto/portfolio` (prod 확인: `npx next start -p 3100` → `http://localhost:3100/proto/portfolio`, 측정 후 서버 종료함)
- Preview 단독: `http://localhost:3000/proto/preview`

## 8. 실제 배포를 위한 다음 단계 (사용자 승인 후)
1. root `/` 처리, `/proto` 경로, root metadata 결정.
2. Pretendard 서브셋 여부 결정.
3. 저장소 커밋 → 배포 플랫폼(예: Vercel) 연결. 정적 18 route라 별도 서버 설정 불필요(추정).
4. 배포 URL에서 `.qa/portfolio/final-qa.sh <배포 URL>`로 같은 QA 재실행 (3 viewport walk, checks, RM, ≤900).

### 이번 단계 변경 파일
- `app/layout.tsx` — Geist import 제거 (주석으로 이동 사유 기록).
- `app/page.tsx` — Geist를 starter page로 이동.
- `app/proto/portfolio/OffscreenPause.tsx` (신규), `app/proto/portfolio/portfolio.css` (신규), `app/proto/portfolio/page.tsx` (import 2줄, 컴포넌트 1줄).
- `eslint.config.mjs` — `.qa/**` ignore.
- QA: `.qa/portfolio/perf.js|perf.sh|perf2.js|perf2.sh|final-qa.sh`, 결과 `.qa/portfolio/perf-*.txt`, `final-qa-prod.txt`.
