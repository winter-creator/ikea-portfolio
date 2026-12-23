# IKEA Portfolio: Closing 최종 확정 및 Production 재배포 (2026-12-23)

- 이전 보고서(Closing 통합, 배포 전 검증) 백업: `.qa/preview/pay/shots/latest-result-r13.md`
- 상태: 배포를 마쳤고, 배포 URL에서 최종 QA까지 끝냈다.

## 1. 9개 Section 완료 상태

| # | Section | 상태 |
|---|---|---|
| 1 | Cover | 확정 유지 |
| 2 | App UI Showcase | 확정 유지 |
| 3 | Overview | 확정 유지. 첫 진입 지연은 Known Limitation |
| 4 | Desk Research | 확정 유지 |
| 5 | User Research | 확정 유지 |
| 6 | User Survey | 확정 유지 |
| 7 | Insight | 확정 유지 |
| 8 | Preview | 확정 유지. BNB, Live Device, Pretendard, Guide 회귀 통과 |
| 9 | **Closing** | 최종 확정. R5-D+ Premium Hybrid, B Balanced 2800ms(Delay 120ms), Payment → Closing 1200ms Sine. 첫 진입 지연은 Known Limitation |

- 이번 작업에서 Section 01~08의 디자인과 인터랙션 코드는 바꾸지 않았다. 바꾼 것은 문서뿐이다.

## 2. Figma 동기화 상태

- 파일 `1cyTMbTVQECCp5zbINgGSu`, 페이지 `95:646`.
- Integration overview(`101:844`):
  - 프레임 이름을 `Integration overview · 9 sections`로 바꿨다.
  - 제목을 `Integrated portfolio — 9 sections (/ · /proto/portfolio)`로 바꿨다.
  - Preview 카드를 복제해 `Spec · 08 Closing` 카드를 추가했다(`135:914`, 문구 `이 페이지 · 132:774`).
- 순서는 Cover → Showcase → Overview → Desk Research → User Research → User Survey → Insight → Preview → Closing이다. 스크린샷으로 확인했다.
- 그 밖의 노드, 레이어, Typography, 컴포넌트는 바꾸지 않았다.
- Closing 노드(이전 작업 그대로):

| 노드 | ID |
|---|---|
| Closing 전체 | `132:774` |
| 대표 최종 화면 | `133:828` |
| 상태 4개 | `133:862` / `133:896` / `133:930` / `133:964` |
| 명세 | `133:998` |
| Slot / Receipt 컴포넌트 | `132:779` / `133:774` |

## 3. Git

- 병합 전 점검:
  - 병합 범위는 `origin/main`(`51a49e1`) 다음의 `explore/closing` 커밋 11개였다.
  - 포함된 파일:
    - 소스: `app/proto/closing/*`, `app/proto/portfolio/page.tsx`, `app/page.tsx`
    - 문서
    - QA 스크립트
  - QA 로그, 스크린샷, 측정 결과는 포함하지 않았다(git-ignore). 추적하지 않는 `.qa/closing/r5t.log`도 커밋하지 않았다.
  - diff에서 API Key, Token, 비밀번호, 로컬 경로, 이메일을 검색했다. 결과는 0건이다.
- 검증: `tsc --noEmit` 통과, ESLint 전체 통과, `next build` 성공(22개 route).
- 병합: `main` fast-forward 병합 후 Push(`51a49e1..8a71365`). Force Push는 하지 않았다.
- 배포 커밋: **`8a71365`** (docs: Closing confirmed, Known Limitation, SPEC P20).
- 배포 후 커밋은 문서만 바꿨다. 앱 코드는 같다.
  - `f872b94`: README 성능 표, SPEC P20 배포 QA
  - 이 보고서 커밋: `main` 최신 커밋
- `bbcf126`과 Closing 탐색 기록(`0926783` … `f909aef`)은 main 히스토리에 그대로 남아 있다.

## 4. Production 배포

- URL: https://ikea-portfolio.vercel.app
- 기존 Vercel 프로젝트가 자동 배포했다. GitHub 커밋 상태는 `Vercel: success — Deployment has completed`다.
- 배포 HTML에 Closing이 들어 있다(`cl-final`, `r5-feed-b`, `Thank you for your time.`).
- 새 Repository나 Vercel 프로젝트는 만들지 않았다.

## 5. Production 최종 QA (배포 URL, 테스트 브라우저 1개, 순차 실행)

### final-qa2 (`.qa/portfolio/final-qa3-deploy.txt`)

| 항목 | 결과 |
|---|---|
| 9개 Section 렌더(6개 해상도) | `/`와 `/proto/portfolio`가 같다. cover:427 … preview:1716 closing:26 |
| Section·Stage drive | 1920, 1440×900, 1536×730에서 각각 69회. duration은 1200(User Survey는 1159), 실측 1121–1272ms |
| 실측 최대 1272ms | Overview 첫 진입 1회. 이전 배포에서도 1285ms였다(Known Limitation) |
| Payment → Closing(walk) | dy 1638, hook 1203ms |
| Preview Annotation | 정방향 24까지, 역방향 24 → 01까지 정상. note 요소 24개 |
| BNB | icon-only, 라벨 0개, 현재 탭 표시가 이전과 같다 |
| Live Device 폰트 | Pretendard, nonPretendard 0개 |
| Guide | PLP 13, PDP 16, Pay 21이 해제 후 3.3–4.0초 뒤 복원된다 |
| Reduced Motion 1920 | 실행 중인 애니메이션 0개, stage hook 0개, overflow 없음 |
| 820·390 정적 | Preview는 flat 레이아웃이고 애니메이션 0개. Closing은 정지 화면이고 하단 여백 0 |
| Metadata | title, `lang="ko"`, description, robots `index, follow`, theme `#ffffff` |
| Open Graph | og:title, og:description, og:image 1600×840과 alt, twitter `summary_large_image` |
| Favicon | `/favicon.ico` 48×48, `/icon.svg`, `apple-icon.png` 180×180 |
| 콘솔 오류 · 실패 요청 · 깨진 이미지 · 가로 overflow | 0 · 0 · 0 · 0 (6개 해상도) |

### closing.sh (`.qa/portfolio/closing-deploy.txt`)

| 항목 | 1920 | 1440×900 | 1536×730 |
|---|---|---|---|
| drive | 38045 → 39683, 1203ms | 32156 → 33522, 1202ms | 26531 → 27637, 1202ms |
| 출력 시작 / 가치 / 감사 / 정지 (도착 기준 ms) | 137 / 920 / 2037 / 2733 | 141 / 927 / 2041 / 2734 | 137 / 920 / 2037 / 2723 |
| 하단 여백 · overflow | 0 · 0 | 0 · 0 | 0 · 0 |

- 제스처와 관성:
  - 휠 1회와 관성: drive가 1회만 일어났다.
  - Payment 23 → 24 이후의 관성: Annotation 24(y 38045)에 멈췄고, Closing은 `run:null`이었다. 새 제스처로 Closing에 도착했다.
- 역방향과 재진입: 위로 스크롤하면 Annotation 24(`e5`)로 돌아간다. 재진입해도 영수증은 `finished@2800` 상태이며 다시 재생하지 않는다.
- 위 방향 취소: drive 도중 y 39437에서 취소됐다. 영수증 출력은 시작하지 않았다(`in:false`).
- 키보드: ArrowDown, PageDown, Space가 각각 1203 / 1202 / 1201ms.
- 화면 밖 일시정지: `paused@1130`에서 멈췄고, 돌아오면 이어서 재생해 `finished@2800`.
- 직접 도착(`?at=cl`): 139 / 922 / 2039 / 2736ms.
- 기타 해상도와 설정:
  - 1280×600: 출력이 완료됐다.
  - Reduced Motion, 820, 390: 정지 화면이며 drive가 없다.
- 오류 0건.

### 성능 (`perf-deploy-r3/r4.txt`, `clperf-deploy.txt`, 새 브라우저 프로필, 1920×1080)

| 지표 | 이번 배포 (2회) | 이전 배포 2026-12-21 (2회) |
|---|---|---|
| FCP | 960 / 960 ms | 1100 / 960 ms |
| LCP | 960 / 1072 ms | 1100 / 960 ms |
| CLS 로드 / 전체 스크롤 | 0 / 0.035 · 0.034 | 0 / 0.032 · 0.031 |
| 프레임 p50 / p95 | 3.3 / 6.7 ms | 3.3 / 6.7 · 6.6 ms |
| 최대 프레임 | 290 / 293 ms (Overview 첫 진입) | 313 / 287 ms |
| 50ms 초과 / 100ms 초과 | 14 · 15 / 7 · 8 | 14 · 13 / 8 · 5 |
| LoAF blocking | 0 ms | 0 ms |
| JS Heap 시작 / 스크롤 끝 | 7.2 / 16.6 · 19.7 MB | 7.1 · 6.9 / 20.2 · 15.4 MB |
| 요청 / 전송 | 102개, JS 224 KB, CSS 59 KB, 이미지 1.07 MB, 폰트 3.5 MB | 99개, JS 217 KB, CSS 56 KB |
| 실패 요청 · 깨진 이미지 | 0 · 0 | 0 · 0 |

- Closing 추가에 따른 증가(CDN 전송 기준): JS +7 KB, CSS +3 KB, 요청 +3개.
- 50ms 초과 프레임이 1개 늘었다. 늘어난 것은 Closing 첫 출력 프레임이다.
- Closing 첫 진입(clperf): 새 브라우저에서 영수증 출력이 시작될 때 233ms 프레임이 1회 생긴다. 로컬에서는 227ms였다. 재진입이나 같은 브라우저에서 다시 로드할 때는 50ms를 넘는 프레임이 0개다.
- 측정 PC 1대에서 Headless Chrome으로 잰 결과다. 실제 사용자 전체의 성능을 뜻하지 않는다.

### 자동화로 검증하지 못한 항목(사용자 확인)

- 실제 트랙패드 관성: 합성 감쇠 휠로만 검증했다.
- 터치 스크롤과 실제 모바일 기기.
- 메신저와 SNS의 OG 미리보기: 메타 태그와 이미지 URL만 확인했다.

## 6. Known Limitation

1. Overview 첫 진입 지연: 새 브라우저 프로필에서 1회 생긴다. 배포 기준 290 / 293ms. 원인은 GPU Shader 최초 컴파일이다.
2. Closing 첫 진입 지연: 새 브라우저 프로필에서 영수증 출력이 시작될 때 1회 생긴다. 배포 기준 233ms. 원인은 종이 질감 필터, 그림자, 3D 말림의 최초 렌더링으로 추정한다. 현재 렌더링 방식을 유지한다(사용자 결정 2026-12-23).
3. Figma와 웹의 차이(Closing):
   - 가치 문구 굵기: 웹 600, Figma Bold
   - 종이 결: Figma는 Noise로 근사
   - 말림과 찢긴 끝: Figma는 투영한 모양을 벡터로 그림
   - 헤드라인 폭: Figma가 약 1.7% 좁음
4. 공개 번들에 비교용 타이밍 표 데이터(A, C 값)가 1 KB 미만 포함돼 있다. 화면에는 노출되지 않는다.

## 7. 테스트 프로세스 정리

- 모든 QA는 `.qa/run.sh`로 순차 실행했다. 테스트 브라우저와 Worker는 각각 1개만 썼다.
- 종료 후 상태: `test chrome: instances 0 / processes 0 / 0 MB`, `qa lock: none`.
- 사용자 Chrome(인스턴스 1개)은 건드리지 않았다.
- 이 작업에서 띄운 로컬 서버(:3100)는 빌드 전에 종료했다.

## 8. 링크

- Production: https://ikea-portfolio.vercel.app
- Closing 바로 가기: https://ikea-portfolio.vercel.app/?at=cl
- Figma Integration overview: https://www.figma.com/design/1cyTMbTVQECCp5zbINgGSu/?node-id=101-844
- Figma Closing: https://www.figma.com/design/1cyTMbTVQECCp5zbINgGSu/?node-id=132-774
